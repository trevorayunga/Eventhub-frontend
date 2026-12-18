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
    <main className="mx-auto flex max-w-5xl flex-col gap-10 p-6">
      <section className="flex flex-col items-start gap-4 rounded-3xl bg-plum p-8 text-white sm:p-12">
        <h1 className="text-4xl font-bold sm:text-5xl">Event Hub</h1>
        <p className="text-lg text-lavender-alt">Find events near you and join them.</p>
        {/* three seats and one empty seat, like the first slide */}
        <div className="flex gap-3" aria-hidden="true">
          <span className="h-5 w-5 rounded-full bg-coral"></span>
          <span className="h-5 w-5 rounded-full bg-coral"></span>
          <span className="h-5 w-5 rounded-full bg-coral"></span>
          <span className="h-5 w-5 rounded-full border-2 border-coral"></span>
        </div>
        <Link
          to="/events"
          className="rounded-full bg-coral px-6 py-2.5 font-semibold text-plum hover:bg-white"
        >
          Browse all events
        </Link>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Featured events</h2>
        {error && <p className="text-red-600">Could not load events.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>
    </main>
  );
}