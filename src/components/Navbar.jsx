import { Link } from "react-router-dom";
import { logout } from "../api/firebaseAuth";
import useCurrentUser from "../hooks/useCurrentUser";

// The bar at the top of every page.
// What it show depends on who is logged in (user is null when nobody is).
function Navbar() {
  const { user } = useCurrentUser();

  async function handleLogout() {
    await logout();
    // reload the page so everything forget the old user
    window.location.href = "/";
  }

  let accountLinks;
  if (user === null) {
    accountLinks = (
      <>
        {/* added: Register link */}
        <Link to="/register" className="hover:underline">
          Register
        </Link>
        <Link to="/login" className="rounded bg-blue-600 px-3 py-1 text-white">
          Log in
        </Link>
      </>
    );
  } else {
    accountLinks = (
      <>
        <Link to="/my-events" className="hover:underline">
          My Events
        </Link>
        {/* added: Profile link */}
        <Link to="/profile" className="hover:underline">
          Profile
        </Link>
        {user.role === "admin" && (
          <Link to="/admin" className="hover:underline">
            Admin
          </Link>
        )}
        <button onClick={handleLogout} className="rounded border px-3 py-1">
          Log out
        </button>
      </>
    );
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
      <Link to="/" className="text-xl font-bold">
        Event Hub
      </Link>
      <div className="flex flex-wrap items-center gap-4">
        <Link to="/events" className="hover:underline">
          Events
        </Link>
        {accountLinks}
      </div>
    </nav>
  );
}

export default Navbar;