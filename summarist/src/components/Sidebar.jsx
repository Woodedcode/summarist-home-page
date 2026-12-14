import { NavLink } from "react-router";

function Sidebar({ subscriptionStatus }) {
  const isPremium = subscriptionStatus === "premium";

  return (
    <aside className="sidebar">
      <nav className="sidebar__nav">
        <NavLink to="/for-you" className="sidebar__link">
          For You
        </NavLink>

        <NavLink to="/search" className="sidebar__link">
          Search
        </NavLink>

        <NavLink to="/settings" className="sidebar__link">
          Settings
        </NavLink>

        <NavLink
          to={isPremium ? "/settings" : "/choose-plan"}
          className="sidebar__link"
        >
          {isPremium ? "My Subscription" : "Upgrade to Premium"}
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;