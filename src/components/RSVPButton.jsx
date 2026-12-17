import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useCurrentUser from "../hooks/useCurrentUser";
import { cancelRsvp, getRsvpStatus, joinEvent } from "../api/rsvps";

function RSVPButton({ eventId }) {
  const { user } = useCurrentUser();
  const [info, setInfo] = useState(null); // { seats_left, my_status }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // when this number change, the effect below ask the server again
  const [reloadCount, setReloadCount] = useState(0);

  // ask the server what to show, when the page open
  useEffect(() => {
    async function loadInfo() {
      try {
        const data = await getRsvpStatus(eventId);
        setInfo(data);
      } catch {
        setError("Could not load RSVP info");
      }
    }
    if (user) {
      loadInfo();
    }
  }, [eventId, user, reloadCount]);

  async function handleClick() {
    setBusy(true);
    setError("");
    try {
      if (info.my_status) {
        await cancelRsvp(eventId);
      } else {
        await joinEvent(eventId);
      }
      setReloadCount(reloadCount + 1);
    } catch (err) {
      let message = "Something went wrong";
      if (err.response && err.response.data && err.response.data.detail) {
        message = err.response.data.detail;
      }
      setError(message);
    }
    setBusy(false);
  }

  // not logged in
  if (!user) {
    return (
      <Link to="/login" className="inline-block rounded bg-teal-700 px-4 py-2 text-white">
        Log in to RSVP
      </Link>
    );
  }

  // still waiting for the server
  if (info === null) {
    if (error) {
      return <p>{error}</p>;
    }
    return <p>Loading...</p>;
  }

  let label = "RSVP";
  if (info.my_status === "going") {
    label = "Cancel RSVP";
  } else if (info.my_status === "waitlist") {
    label = "Leave waitlist";
  } else if (info.seats_left === 0) {
    label = "Join waitlist";
  }

  let buttonText = label;
  if (busy) {
    buttonText = "Please wait...";
  }

  let seatsText = info.seats_left + " seats left";
  if (info.seats_left === 0) {
    seatsText = "Event is full";
  }

  let errorMessage = null;
  if (error) {
    errorMessage = <p className="text-sm text-red-600">{error}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleClick}
        disabled={busy}
      className="rounded-full bg-plum px-6 py-2.5 font-semibold text-white hover:bg-plum-soft disabled:opacity-50"
      >
        {buttonText}
      </button>
      <p className="text-sm text-gray-600">{seatsText}</p>
      {errorMessage}
    </div>
  );
}

export default RSVPButton;