// Page for ONE event (route: /events/:id).
// This is the skeleton: it loads the event and shows its details, and it has
// two clearly marked spots so teammates can plug in their parts (issue #4).
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import CommentSection from "../components/CommentSection";

export default function EventDetail() {
  // useParams reads the ":id" part of the URL, e.g. /events/5 gives id = "5"
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load the event when the page opens (and again if the id in the URL changes).
  useEffect(() => {
    // "ignore" stops us from updating the page if the user already left it
    let ignore = false;
    setLoading(true);
    setError("");

    getEvent(id)
      .then((data) => {
        if (!ignore) setEvent(data);
      })
      .catch((err) => {
        if (ignore) return;
        // The backend answers 404 {"detail": "Event not found"} for unknown ids
        setError(err.response?.status === 404 ? "Event not found." : "Could not load the event.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // cleanup runs when the page closes or the id changes
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <p className="p-6">Loading event...</p>;

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-600">{error}</p>
        <Link to="/events" className="text-blue-600 underline">
          Back to events
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <Link to="/events" className="text-sm text-blue-600 underline">
        &larr; All events
      </Link>

      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{event.title}</h1>
        {/* Only drafts (or other non-published events) get a badge */}
        {event.status !== "published" && (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs text-yellow-800">
            {event.status}
          </span>
        )}
      </header>

      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-gray-500">Venue</dt>
          <dd>{event.venue}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Capacity</dt>
          <dd>{event.capacity}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Starts</dt>
          <dd>{new Date(event.start_time).toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Ends</dt>
          <dd>{new Date(event.end_time).toLocaleString()}</dd>
        </div>
      </dl>

      {/* description is optional in the backend, so it can be null */}
      <p>{event.description || "No description yet."}</p>

      {/* ===== SPOT 1 (owner: C): RSVP button. Replace this empty section ===== */}
      <section data-testid="rsvp-spot" aria-label="RSVP"></section>

      {/* ===== SPOT 2 (owner: D): comments, already plugged in ===== */}
      <CommentSection eventId={event.id} />
    </main>
  );
}
