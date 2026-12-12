import { useState } from "react";
import { auth } from "../firebase";

function ChoosePlan({ subscriptionStatus }) {
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  async function handleCheckout() {
    const user = auth.currentUser;

    if (!user) {
      setCheckoutError("Please log in before subscribing.");
      return;
    }

    if (user.isAnonymous) {
      setCheckoutError("Please create an account before subscribing.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError("");

    try {
      const token = await user.getIdToken();

      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          plan: selectedPlan,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Checkout failed");
      }

      if (!data.url) {
        throw new Error("Checkout URL was not returned");
      }

      window.location.assign(data.url);
    } catch (error) {
      console.error("Checkout error:", error);
      setCheckoutError(error.message);
      setCheckoutLoading(false);
    }
  }

  return (
    <>
      <main className="choose-plan">
        <h1>Choose Your Plan</h1>
        <p>Account status: {subscriptionStatus}</p>
        <p>Unlock unlimited access to books and audio summaries.</p>

        <div className="choose-plan__options">
          <button
            type="button"
            className={`choose-plan__option ${selectedPlan === "monthly" ? "is-selected" : ""}`}
            onClick={() => setSelectedPlan("monthly")}
          >
            <h2>Monthly Plan</h2>
            <p>Pay monthly. Cancel anytime.</p>
          </button>

          <button
            type="button"
            className={`choose-plan__option ${selectedPlan === "yearly" ? "is-selected" : ""}`}
            onClick={() => setSelectedPlan("yearly")}
          >
            <h2>Annual Plan</h2>
            <p>Start with a 7-day free trial.</p>
          </button>
        </div>
        <button
          type="button"
          className="choose-plan__continue"
          onClick={handleCheckout}
          disabled={checkoutLoading}
        >
          Continue with {selectedPlan === "monthly" ? "Monthly" : "Annual"}
        </button>

        {checkoutError && (
  <p role="alert">{checkoutError}</p>
)}

        <section className="choose-plan__faq">
          <h2>Frequently Asked Questions</h2>

          <div className="choose-plan__faq-item">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === 1 ? null : 1)}
            >
              What is Summarist Premium?
              <span>{openFaq === 1 ? "−" : "+"}</span>
            </button>

            {openFaq === 1 && (
              <p>
                Premium gives you access to additional book summaries and audio
                content.
              </p>
            )}
          </div>

          <div className="choose-plan__faq-item">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === 2 ? null : 2)}
            >
              Can I use Summarist for free?
              <span>{openFaq === 2 ? "−" : "+"}</span>
            </button>

            {openFaq === 2 && (
              <p>Yes! You can explore free books without purchasing Premium.</p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default ChoosePlan;
