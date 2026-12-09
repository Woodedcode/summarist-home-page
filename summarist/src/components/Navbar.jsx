import logo from "../assets/logo.png";
import { Link } from "react-router";

function Navbar({ user, onOpenAuth, onLogout }) {
  return (
    <>
      <nav className="nav">
        <div className="nav__wrapper">
        <Link to="/">
          <figure className="nav__img--mask">
            <img className="nav__img" src={logo} alt="Summarist Logo" />
          </figure>
        </Link>
          <ul className="nav__list--wrapper">
          {user && (
          <li className="nav__list">
            <Link to="/for-you">For You</Link>
          </li>
          )}
          {user && (
            <li className="nav__list">
              <Link to="/settings">Settings</Link>
            </li>
          )}
            <li className="nav__list nav__list--login">
              <button type="button" onClick={user ? onLogout : onOpenAuth}>
                {user ? "Logout" : "Login"}
              </button>
            </li>
            <li className="nav__list nav__list--mobile">About</li>
            <li className="nav__list nav__list--mobile">Contact</li>
            <li className="nav__list nav__list--mobile">Help</li>
          </ul>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
