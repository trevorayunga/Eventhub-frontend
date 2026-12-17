// Landing page: a short welcome, a link to all events, and a few events to explore.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../api/events";
import EventCard from "../components/EventCard";

export default function Home() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    // limit: 3 asks the backend for only three events
    getEvents({ limit: 3 })
      .then((page) => setEvents(page.items))
      .catch(() => setError(true));
  }, []);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <section className="flex flex-col items-start gap-3">
        <h1 className="text-4xl font-bold">Event Hub</h1>
        <p className="text-lg text-gray-600">Find events near you and join them.</p>
        <Link to="/events" className="rounded bg-blue-600 px-4 py-2 text-white">
          Browse all events
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Featured events</h2>
        {error && <p className="text-red-600">Could not load events.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>
    </main>
  );
}
