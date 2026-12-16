import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelRsvp, getMyRsvps } from "../api/rsvps";

// going is green, waitlist is orange
function getColor(status) {
  if (status === "going") {
    return "text-teal-700";
  }
  return "text-orange-600";
}

function MyEvents() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // when this number change, the list is loaded again
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const result = await getMyRsvps();
        setData(result);
      } catch {
        setError("Could not load your events");
      }
    }
    load();
  }, [reloadCount]);

  async function handleCancel(eventId) {
    try {
      await cancelRsvp(eventId);
      setReloadCount(reloadCount + 1);
    } catch {
      setError("Could not cancel, please try again");
    }
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }
  if (data === null) {
    return <p>Loading...</p>;
  }

  let emptyMessage = null;
  if (data.items.length === 0) {
    emptyMessage = <p>You have not RSVP'd to any event yet.</p>;
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">My Events</h1>
      {emptyMessage}
      <ul className="flex flex-col gap-3">
        {data.items.map(function (item) {
          return (
            <li
              key={item.event_id}
              className="flex flex-wrap items-center justify-between gap-2 rounded border p-3"
            >
              <div>
                <Link to={"/events/" + item.event_id} className="font-semibold text-teal-700">
                  {item.event_title}
                </Link>
                <p className="text-sm text-gray-600">
                  {new Date(item.start_time).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={getColor(item.status)}>{item.status}</span>
                <button
                  onClick={() => handleCancel(item.event_id)}
                  className="rounded border px-3 py-1"
                >
                  Cancel
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default MyEvents;
