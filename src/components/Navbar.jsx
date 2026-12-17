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
        <Link to="/my-events" className="text-lavender-alt hover:text-white">
          My Events
        </Link>
        {/* added: Profile link */}
        <Link to="/profile" className="hover:underline">
          Profile
        </Link>
        {user.role === "admin" && (
          <Link to="/admin" className="text-lavender-alt hover:text-white">
            Admin
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="rounded-full border border-lavender-alt/50 px-4 py-1.5 text-white hover:bg-plum-soft"
        >
          Log out
        </button>
      </>
    );
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-coral bg-plum px-6 py-4 text-white">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold">
        {/* a small coral circle, like the seats on the slides */}
        <span className="inline-block h-4 w-4 rounded-full bg-coral"></span>
        Event Hub
      </Link>
      <div className="flex flex-wrap items-center gap-5">
        <Link to="/events" className="text-lavender-alt hover:text-white">
          Events
        </Link>
        {accountLinks}
      </div>
    </nav>
  );
}

export default Navbar;