import { NavLink } from "react-router";

function Sidebar() {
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

        <NavLink to="/choose-plan" className="sidebar__link">
          Upgrade to Premium
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
