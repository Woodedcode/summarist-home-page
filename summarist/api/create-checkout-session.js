import Stripe from "stripe";
import {
  initializeApp,
  getApps,
  applicationDefault,
  cert,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

if (getApps().length === 0) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  initializeApp({
    credential: serviceAccount
      ? cert(JSON.parse(serviceAccount))
      : applicationDefault(),
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  let decodedToken;

  try {
    const idToken = authHeader.slice(7);
    decodedToken = await getAuth().verifyIdToken(idToken);
  } catch (error) {
    console.error("Firebase verification failed:", error.code);

    return res.status(401).json({
      error: "Invalid authentication token",
    });
  }

  // Guests should create a permanent account before subscribing.
  if (decodedToken.firebase.sign_in_provider === "anonymous") {
    return res.status(403).json({
      error: "Please create an account before subscribing",
    });
  }

  // Only accept our two supported plans.
  const plan = req.body?.plan;

  if (plan !== "monthly" && plan !== "yearly") {
    return res.status(400).json({
      error: "Invalid subscription plan",
    });
  }

  const priceId =
    plan === "monthly"
      ? process.env.STRIPE_MONTHLY_PRICE_ID
      : process.env.STRIPE_YEARLY_PRICE_ID;

  const appUrl = process.env.APP_URL;

  if (!process.env.STRIPE_SECRET_KEY || !priceId || !appUrl) {
    return res.status(500).json({
      error: "Checkout configuration is missing",
    });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      client_reference_id: decodedToken.uid,
      subscription_data: {
        metadata: {
          firebaseUid: decodedToken.uid,
        },
        ...(plan === "yearly"
          ? { trial_period_days: 7 }
          : {}),
      },
      success_url: `${appUrl}/settings?checkout=success`,
      cancel_url: `${appUrl}/choose-plan?checkout=cancelled`,
    });

    return res.status(200).json({
      url: session.url,
    });
  } catch (error) {
    console.error("Stripe Checkout failed:", error.message);

    return res.status(500).json({
      error: "Unable to create checkout session",
    });
  }
}
