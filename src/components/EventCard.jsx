// One event as a card in the list. Click the title to open the event page.
import { Link } from "react-router-dom";

export default function EventCard({ event }) {
  return (
    <article className="flex flex-col gap-2 rounded-2xl border border-plum/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {/* Link changes the URL without reloading the page */}
          <Link to={`/events/${event.id}`} className="text-plum hover:underline">
            {event.title}
          </Link>
        </h2>
        {/* Only non-published events (drafts) get a badge */}
        {event.status !== "published" && (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs text-yellow-800">
            {event.status}
          </span>
        )}
      </div>

      <p className="text-sm font-semibold text-coral-ink">
        {event.venue} &middot; {new Date(event.start_time).toLocaleDateString()}
      </p>

      {/* description is optional in the backend; line-clamp-2 cuts it to 2 lines */}
      <p className="line-clamp-2 text-sm text-gray-700">
        {event.description || "No description yet."}
      </p>

      <p className="text-xs text-gray-500">Capacity: {event.capacity}</p>
    </article>
  );
}