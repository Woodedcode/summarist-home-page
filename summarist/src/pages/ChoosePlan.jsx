import { useState } from "react";

function ChoosePlan({subscriptionStatus}) {
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [continuedPlan, setContinuedPlan] = useState(null);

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
      </main>
    </>
  );
}

export default ChoosePlan;
