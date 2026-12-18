// Page for ONE event (route: /events/:id).
// Loads the event, shows its details, and shows Edit / Delete buttons to the
// people who are allowed to use them (the owner organizer, or an admin).
// Two marked spots let teammates plug in their parts (issue #4).
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteEvent, getEvent } from "../api/events";
import AttendeeList from "../components/AttendeeList";
import CommentSection from "../components/CommentSection";
import RSVPButton from "../components/RSVPButton";
import useCurrentUser from "../hooks/useCurrentUser";

export default function EventDetail() {
  // useParams reads the ":id" part of the URL, e.g. /events/5 gives id = "5"
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useCurrentUser();

  // The last answer, saved with the id it belongs to
  const [answer, setAnswer] = useState({ id: null, event: null, error: "" });
  const [actionError, setActionError] = useState("");

  // Load the event when the page opens (and again if the id in the URL changes).
  useEffect(() => {
    // "ignore" stops us from updating the page if the user already left it
    let ignore = false;

    getEvent(id)
      .then((data) => {
        if (!ignore) setAnswer({ id, event: data, error: "" });
      })
      .catch((err) => {
        if (ignore) return;
        // The backend answers 404 {"detail": "Event not found"} for unknown ids
        const message = err.response?.status === 404 ? "Event not found." : "Could not load the event.";
        setAnswer({ id, event: null, error: message });
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // Loading = the saved answer is for a different id than the URL
  const loading = answer.id !== id;
  const event = answer.event;
  const error = loading ? "" : answer.error;

  // Same rule as the backend: admins manage any event; an organizer only their own.
  const canManage =
    user &&
    event &&
    (user.role === "admin" || (user.role === "organizer" && user.id === event.organizer_id));

  async function handleDelete() {
    // window.confirm is the simplest "are you sure?" box
    if (!window.confirm("Delete this event? This cannot be undone.")) return;
    setActionError("");
    try {
      await deleteEvent(event.id);
      navigate("/events"); // the event is gone, go back to the list
    } catch {
      setActionError("Could not delete the event.");
    }
  }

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

      {canManage && (
        <div className="flex gap-3">
          <Link to={`/events/${event.id}/edit`} className="rounded border px-4 py-2">
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            Delete
          </button>
        </div>
      )}
      {actionError && <p className="text-red-600">{actionError}</p>}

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

      {/* ===== SPOT 1 (RSVP): button for everyone, attendee list for owner or admin ===== */}
      <section data-testid="rsvp-spot" aria-label="RSVP" className="flex flex-col gap-4">
        <RSVPButton eventId={event.id} />
        {canManage && <AttendeeList eventId={event.id} />}
      </section>

      {/* ===== SPOT 2 (owner: D): comments, already plugged in ===== */}
      <CommentSection eventId={event.id} />
    </main>
  );
}