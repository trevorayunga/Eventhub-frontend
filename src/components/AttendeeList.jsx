import { useEffect, useState } from "react";
import { getAttendees } from "../api/rsvps";

// going is green, waitlist is orange
function getColor(status) {
  if (status === "going") {
    return "text-teal-700";
  }
  return "text-orange-600";
}

function AttendeeList({ eventId }) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const result = await getAttendees(eventId, page);
        setData(result);
        setError("");
      } catch (err) {
        if (err.response && err.response.status === 403) {
          setError("Only the organizer can see the attendees");
        } else {
          setError("Could not load attendees");
        }
      }
    }
    load();
  }, [eventId, page]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }
  if (data === null) {
    return <p>Loading...</p>;
  }

  let lastPage = Math.ceil(data.total / data.limit);
  if (lastPage < 1) {
    lastPage = 1;
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold">Attendees ({data.total})</h3>
      <ul className="flex flex-col gap-2">
        {data.items.map(function (person) {
          return (
            <li key={person.user_id} className="flex justify-between rounded border p-2">
              <span>{person.name}</span>
              <span className={getColor(person.status)}>{person.status}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} of {lastPage}
        </span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page >= lastPage}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default AttendeeList;
