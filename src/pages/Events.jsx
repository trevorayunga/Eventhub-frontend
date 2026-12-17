// The events list: search box + category filter + cards + page buttons.
// Everything the user chooses (page, search, category) is state; whenever one
// changes, the effect below asks the backend for the matching page.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../api/categories";
import { getEvents } from "../api/events";
import CategoryFilter from "../components/CategoryFilter";
import EventCard from "../components/EventCard";
import Pagination from "../components/Pagination";
import useCurrentUser from "../hooks/useCurrentUser";

const LIMIT = 9; // cards per page

export default function Events() {
  const { user } = useCurrentUser(); // who is logged in (null when nobody is)
  // Only organizers and admins may create events, so only they see the link
  const canCreate = user && (user.role === "organizer" || user.role === "admin");
  const [data, setData] = useState({ items: [], total: 0 }); // last page from the API
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState(""); // what is typed in the box
  const [search, setSearch] = useState(""); // what we actually search for
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // CategoryFilter gives us the category NAME, but the API wants the category ID,
  // so we load the categories too and look the id up by name.
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const categoryId =
    categoryName === "All" ? undefined : categories.find((c) => c.name === categoryName)?.id;

  useEffect(() => {
    // A category is chosen but its id is not known yet: wait for the categories
    if (categoryName !== "All" && categoryId === undefined) return;

    let ignore = false; // stops old answers from replacing newer ones
    setLoading(true);
    setError("");

    getEvents({ page, limit: LIMIT, search: search || undefined, categoryId })
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch(() => {
        if (!ignore) setError("Could not load events.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, categoryName, categoryId]);

  function handleSearch(event) {
    event.preventDefault(); // do not reload the page
    setPage(1); // a new search starts on page 1
    setSearch(searchText.trim());
  }

  function handleCategory(name) {
    setCategoryName(name);
    setPage(1);
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Events</h1>
        {canCreate && (
          <Link to="/events/new" className="rounded bg-blue-600 px-4 py-2 text-white">
            New event
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          aria-label="Search events"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search by title or description"
          className="flex-1 rounded border px-3 py-2"
        />
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white">
          Search
        </button>
      </form>

      <CategoryFilter selected={categoryName} onSelect={handleCategory} />

      {error && <p className="text-red-600">{error}</p>}
      {loading && <p>Loading events...</p>}
      {!loading && !error && data.items.length === 0 && <p>No events found.</p>}

      {!loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <Pagination page={page} limit={LIMIT} total={data.total} onPageChange={setPage} />
    </main>
  );
}
