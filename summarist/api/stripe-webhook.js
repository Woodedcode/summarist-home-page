
import Stripe from "stripe";
import {
  initializeApp,
  getApps,
  applicationDefault,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

if (getApps().length === 0) {
  initializeApp({
    credential: applicationDefault(),
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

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
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const uid = session.client_reference_id;

      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;

      if (
        session.mode === "subscription" &&
        uid &&
        subscriptionId
      ) {
        const subscription =
          await stripe.subscriptions.retrieve(subscriptionId);

        const validUser =
          subscription.metadata?.firebaseUid === uid;

        const validPrice =
          subscription.items.data.some((item) =>
            [
              process.env.STRIPE_MONTHLY_PRICE_ID,
              process.env.STRIPE_YEARLY_PRICE_ID,
            ].includes(item.price.id)
          );

        const hasAccess =
          subscription.status === "active" ||
          subscription.status === "trialing";

        if (validUser && validPrice && hasAccess) {
          await getFirestore()
            .collection("users")
            .doc(uid)
            .set(
              {
                subscriptionStatus: "premium",
                stripeSubscriptionId: subscription.id,
                stripeStatus: subscription.status,
              },
              { merge: true }
            );

          console.log("Premium activated for verified subscription");
        }
      }
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error("Webhook processing failed:", error.message);

    return res.status(500).json({
      error: "Webhook processing failed",
    });
  }
}
