import { Link } from "react-router";

function Settings({user, subscriptionStatus, onOpenAuth}) {

    return (
        <>
            <main className="settings">
                <h1>Settings</h1>

                {!user ? (
                    <div>
                        <p>Log in to view your account settings.</p>
                        <button type="button" onClick={onOpenAuth}>
                            Log In
                        </button>
                    </div>
                    ) : (
                        <div>
                            <h2>Your Account</h2>
                            <p>Email: {user.isAnonymous ? "Guest Account" : user.email}</p>

                            <h2>Subscription</h2>
                            <p>
                                Status:{""}
                                {subscriptionStatus === "loading"
                                ? "Checking..."
                                : subscriptionStatus === "error"
                                ? "Unable to load subscription"
                                : subscriptionStatus}
                            </p>
                            {subscriptionStatus === "free" && (
                                <Link to="/choose-plan">
                                    Upgrade to Premium
                                </Link>
                            )}
                        </div>
                    )}
            </main>
        </>
    )
}

export default Settings;