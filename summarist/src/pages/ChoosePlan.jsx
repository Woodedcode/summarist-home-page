import { useState } from "react";

function ChoosePlan({ subscriptionStatus }) {
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [continuedPlan, setContinuedPlan] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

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
          onClick={() => setContinuedPlan(selectedPlan)}
        >
          Continue with {selectedPlan === "monthly" ? "Monthly" : "Annual"}
        </button>

        {continuedPlan && (
          <p role="status">
            You selected the{" "}
            {continuedPlan === "monthly" ? "Monthly" : "Annual"} plan. Checkout
            is not connected yet.
          </p>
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
