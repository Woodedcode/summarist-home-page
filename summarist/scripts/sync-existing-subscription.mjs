
import Stripe from "stripe";
import {
  applicationDefault,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const eventId = process.argv[2];

if (!eventId?.startsWith("evt_")) {
  throw new Error("A Stripe event ID is required.");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

if (!getApps().length) {
  initializeApp({ credential: applicationDefault() });
}

const event = await stripe.events.retrieve(eventId);
const session = event.data.object;

if (
  event.type !== "checkout.session.completed" ||
  session.mode !== "subscription" ||
  session.status !== "complete"
) {
  throw new Error("This is not a completed subscription checkout.");
}

const uid = session.client_reference_id;
const subscriptionId =
  typeof session.subscription === "string"
    ? session.subscription
    : session.subscription?.id;

if (!uid || !subscriptionId) {
  throw new Error("Checkout is missing subscription or user details.");
}

const subscription = await stripe.subscriptions.retrieve(subscriptionId);

if (subscription.metadata?.firebaseUid !== uid) {
  throw new Error("Stripe subscription owner does not match.");
}

if (!["active", "trialing"].includes(subscription.status)) {
  throw new Error("Subscription is not active or trialing.");
}

const allowedPrices = [
  process.env.STRIPE_MONTHLY_PRICE_ID,
  process.env.STRIPE_YEARLY_PRICE_ID,
].filter(Boolean);

if (
  !subscription.items.data.some((item) =>
    allowedPrices.includes(item.price.id)
  )
) {
  throw new Error("Subscription does not use a Summarist price.");
}

const db = getFirestore();
const userRef = db.collection("users").doc(uid);
const userDoc = await userRef.get();

if (!userDoc.exists) {
  throw new Error("Firebase user document was not found.");
}

await userRef.set(
  {
    subscriptionStatus: "premium",
    stripeSubscriptionId: subscription.id,
    stripeStatus: subscription.status,
  },
  { merge: true }
);

console.log("SUCCESS! Premium synced to Firebase.");
console.log("Stripe subscription status:", subscription.status);
