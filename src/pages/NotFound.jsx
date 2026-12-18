import { Link } from "react-router-dom";

// shown when the address match no page
function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-3 p-6">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p>We could not find the page you looked for.</p>
      <Link to="/" className="text-blue-600 underline">
        Go home
      </Link>
    </main>
  );
}

export default NotFound;