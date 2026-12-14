import Stripe from "stripe";
import {
  initializeApp,
  getApps,
  applicationDefault,
  cert
} from "firebase-admin/app";
import {
  getFirestore,
  FieldValue,
} from "firebase-admin/firestore";

if (getApps().length === 0) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  initializeApp({
    credential: serviceAccount
      ? cert(JSON.parse(serviceAccount))
      : applicationDefault(),
  });
}

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const secretKey = process.env.SUMMARIST_STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  console.log("Stripe environment check:", {
  secretKeyPresent: Boolean(secretKey),
  webhookSecretPresent: Boolean(webhookSecret),
});

  if (!secretKey || !webhookSecret) {
    return res.status(500).json({
      error: "Webhook configuration is missing",
    });
  }

  const signature = req.headers["stripe-signature"];

  if (typeof signature !== "string") {
    return res.status(400).json({
      error: "Missing Stripe signature",
    });
  }

  const stripe = new Stripe(secretKey);
  let event;

  try {
    const chunks = [];

    for await (const chunk of req) {
      chunks.push(chunk);
    }

    const rawBody = Buffer.concat(chunks);

    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Invalid webhook signature:", error.message);

    return res.status(400).json({
      error: "Webhook verification failed",
    });
  }

  try {
    let subscriptionId;
    let checkoutUid = null;

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (
        session.mode !== "subscription" ||
        session.status !== "complete"
      ) {
        return res.status(200).json({ received: true });
      }

      checkoutUid = session.client_reference_id;

      subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;
    } else if (
      [
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted",
      ].includes(event.type)
    ) {
      subscriptionId = event.data.object.id;
    } else {
      return res.status(200).json({ received: true });
    }

    if (!subscriptionId) {
      console.warn("No subscription ID in event:", event.type);
      return res.status(200).json({ received: true });
    }

    const subscription =
      await stripe.subscriptions.retrieve(subscriptionId);

    const uid = subscription.metadata?.firebaseUid;

    if (!uid || (checkoutUid && checkoutUid !== uid)) {
      console.warn("Subscription user verification failed");
      return res.status(200).json({ received: true });
    }

    const allowedPrices = [
      process.env.STRIPE_MONTHLY_PRICE_ID,
      process.env.STRIPE_YEARLY_PRICE_ID,
    ].filter(Boolean);

    if (allowedPrices.length !== 2) {
      throw new Error("Stripe subscription prices not configured");
    }

    const validPrice = subscription.items.data.some((item) =>
      allowedPrices.includes(item.price.id)
    );

    if (!validPrice) {
      console.warn("Subscription price not recognized");
      return res.status(200).json({ received: true });
    }

    const hasAccess = ["active", "trialing"].includes(
      subscription.status
    );

    const userRef = getFirestore().collection("users").doc(uid);

    let updated = false;

    await getFirestore().runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists) {
        throw new Error("Firebase user document does not exist");
      }

      const previousId = userDoc.get("stripeSubscriptionId");
      const previousCreated = userDoc.get(
        "stripeSubscriptionCreated"
      );

      if (previousId && previousId !== subscription.id) {
        if (
          !hasAccess ||
          (typeof previousCreated === "number" &&
            subscription.created <= previousCreated)
        ) {
          console.log("Skipped older subscription event");
          return;
        }
      }

      transaction.set(
        userRef,
        {
          subscriptionStatus: hasAccess ? "premium" : "free",
          stripeSubscriptionId: subscription.id,
          stripeSubscriptionCreated: subscription.created,
          stripeStatus: subscription.status,
          stripeCancelAtPeriodEnd: Boolean(
            subscription.cancel_at_period_end
          ),
          subscriptionSyncedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      updated = true;
    });

    if (updated) {
      console.log(
        "Firebase subscription synced:",
        subscription.status
      );
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Webhook processing failed:", error.message);

    return res.status(500).json({
      error: "Webhook processing failed",
    });
  }
}
