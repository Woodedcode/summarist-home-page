import Stripe from "stripe";

export default async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return res.status(500).json({
      error: "Stripe webhook is not configured",
    });
  }

  const signature = req.headers["stripe-signature"];

  if (typeof signature !== "string") {
    return res.status(400).json({
      error: "Missing Stripe signature",
    });
  }

  try {
    const stripe = new Stripe(secretKey);

    // Stripe requires the original, unmodified request body
    const chunks = [];

    for await (const chunk of req) {
      chunks.push(chunk);
    }

    const rawBody = Buffer.concat(chunks);

    // Verify that the message actually came from Stripe
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );

    console.log("Verified Stripe event:", event.type);

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error("Webhook verification failed:", error.message);

    return res.status(400).json({
      error: "Webhook verification failed",
    });
  }
}
