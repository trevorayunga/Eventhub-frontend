import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelRsvp, getMyRsvps } from "../api/rsvps";
import Pagination from "../components/Pagination";

const LIMIT = 10;

// going is plum, waitlist is coral
function getBadgeClass(status) {
  if (status === "going") {
    return "bg-plum text-white";
  }
  return "bg-coral text-plum";
}

function getStatusText(status) {
  if (status === "going") {
    return "Going";
  }
  return "On waitlist";
}

// the button text is the same as on the event page
function getButtonText(status) {
  if (status === "going") {
    return "Cancel RSVP";
  }
  return "Leave waitlist";
}

function MyEvents() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);

  // two different errors: loading fail (no list at all) and cancel fail (list stays)
  const [loadError, setLoadError] = useState("");
  const [cancelError, setCancelError] = useState("");

  // id of the event we are cancelling now, so we can disable that button
  const [cancellingId, setCancellingId] = useState(null);

  // when this number change, the list is loaded again
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const result = await getMyRsvps(page, LIMIT);
        // after a cancel the last page can be empty, so go one page back
        if (result.items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setData(result);
        setLoadError("");
      } catch {
        setLoadError("Could not load your events");
      }
    }
    load();
  }, [page, reloadCount]);

  async function handleCancel(eventId) {
    setCancelError("");
    setCancellingId(eventId);
    try {
      await cancelRsvp(eventId);
      setReloadCount(reloadCount + 1);
    } catch {
      setCancelError("Could not cancel, please try again");
    }
    setCancellingId(null);
  }

  if (loadError) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-start gap-3 p-6">
        <p className="text-red-600">{loadError}</p>
        <button
          onClick={() => setReloadCount(reloadCount + 1)}
          className="rounded-full border border-plum/30 bg-white px-4 py-1.5 hover:bg-lavender-alt"
        >
          Try again
        </button>
      </main>
    );
  }
  if (data === null) {
    return <p className="p-6 text-center text-muted">Loading...</p>;
  }

  let emptyMessage = null;
  if (data.items.length === 0) {
    emptyMessage = (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-plum/10 bg-white p-6">
        <p>You have not RSVP'd to any event yet.</p>
        <Link
          to="/events"
          className="rounded-full bg-coral px-5 py-2 font-semibold text-plum hover:bg-plum hover:text-white"
        >
          Browse events
        </Link>
      </div>
    );
  }

  let cancelMessage = null;
  if (cancelError) {
    cancelMessage = <p className="text-red-600">{cancelError}</p>;
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-3xl font-bold">My Events</h1>
      {emptyMessage}
      {cancelMessage}
      <ul className="flex flex-col gap-3">
        {data.items.map(function (item) {
          return (
            <li
              key={item.event_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-plum/10 bg-white p-4 shadow-sm"
            >
              <div>
                <Link
                  to={"/events/" + item.event_id}
                  className="text-lg font-semibold text-plum hover:underline"
                >
                  {item.event_title}
                </Link>
                <p className="text-sm font-semibold text-coral-ink">
                  {new Date(item.start_time).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={"rounded-full px-3 py-1 text-sm font-semibold " + getBadgeClass(item.status)}
                >
                  {getStatusText(item.status)}
                </span>
                <button
                  onClick={() => handleCancel(item.event_id)}
                  disabled={cancellingId === item.event_id}
                  className="rounded-full border border-plum/30 px-4 py-1.5 hover:bg-lavender-alt disabled:opacity-50"
                >
                  {getButtonText(item.status)}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <Pagination page={page} limit={LIMIT} total={data.total} onPageChange={setPage} />
    </main>
  );
}

export default MyEvents;