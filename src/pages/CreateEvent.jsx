// One form for BOTH creating (/events/new) and editing (/events/:id/edit) an event.
// If the URL has an :id we are in edit mode: load the event and fill the form.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCategories } from "../api/categories";
import { createEvent, getEvent, updateEvent } from "../api/events";
import useCurrentUser from "../hooks/useCurrentUser";

const EMPTY_FORM = {
  title: "",
  description: "",
  venue: "",
  start_time: "",
  end_time: "",
  capacity: "",
  category_id: "",
};

const inputClass = "w-full rounded border px-3 py-2";

const pad = (n) => String(n).padStart(2, "0");

// The API gives a date string; <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm"
// in the user's LOCAL time. Going through a Date object does that conversion.
function toInputValue(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// The backend sends errors as {"detail": "text"} (400, 403) or, for validation
// problems (422), {"detail": [{"msg": "..."}, ...]}. Turn both into one sentence.
function errorMessage(err) {
  if (err.response?.status === 403) {
    return "You are not allowed to do this. Only the owner or an admin can change an event.";
  }
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(". ");
  return "Could not save the event.";
}

export default function CreateEvent() {
  const { id } = useParams(); // undefined on /events/new
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, loading: userLoading } = useCurrentUser();

  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [loadingEvent, setLoadingEvent] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Categories for the dropdown
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Edit mode: load the event and put its values into the form
  useEffect(() => {
    if (!isEdit) return;
    let ignore = false;
    getEvent(id)
      .then((event) => {
        if (ignore) return;
        setForm({
          title: event.title,
          description: event.description ?? "", // description can be null
          venue: event.venue,
          start_time: toInputValue(event.start_time),
          end_time: toInputValue(event.end_time),
          capacity: String(event.capacity),
          category_id: event.category_id == null ? "" : String(event.category_id),
        });
      })
      .catch((err) => {
        if (!ignore) {
          setLoadError(err.response?.status === 404 ? "Event not found." : "Could not load the event.");
        }
      })
      .finally(() => {
        if (!ignore) setLoadingEvent(false);
      });
    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

  // One handler for every input: the input's "name" says which field changed.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // do not reload the page
    setError("");

    if (!form.start_time || !form.end_time) {
      setError("Choose a start and an end time.");
      return;
    }
    // Quick check before asking the server (the server checks this too)
    if (new Date(form.end_time) <= new Date(form.start_time)) {
      setError("End time must be after the start time.");
      return;
    }

    // Build exactly what the backend expects (EventCreate / EventUpdate).
    // toISOString() sends the time in UTC, which the backend stores.
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      venue: form.venue.trim(),
      start_time: new Date(form.start_time).toISOString(),
      end_time: new Date(form.end_time).toISOString(),
      capacity: Number(form.capacity),
      category_id: form.category_id ? Number(form.category_id) : null,
    };

    setSaving(true);
    try {
      const saved = isEdit ? await updateEvent(id, payload) : await createEvent(payload);
      navigate(`/events/${saved.id}`); // show the saved event
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (userLoading || loadingEvent) return <p className="p-6">Loading...</p>;

  if (!user) return <p className="p-6">Please log in to create or edit events.</p>;

  // Same rule as the backend: only organizers and admins
  if (user.role !== "organizer" && user.role !== "admin") {
    return <p className="p-6">Only organizers and admins can create or edit events.</p>;
  }

  if (loadError) return <p className="p-6 text-red-600">{loadError}</p>;

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-3xl font-bold">{isEdit ? "Edit event" : "Create event"}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange}
            required maxLength={200} className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" value={form.description}
            onChange={handleChange} rows={4} className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="venue">Venue</label>
          <input id="venue" name="venue" value={form.venue} onChange={handleChange}
            required className={inputClass} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="start_time">Starts</label>
            <input id="start_time" name="start_time" type="datetime-local"
              value={form.start_time} onChange={handleChange} required className={inputClass} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="end_time">Ends</label>
            <input id="end_time" name="end_time" type="datetime-local"
              value={form.end_time} onChange={handleChange} required className={inputClass} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="capacity">Capacity</label>
            <input id="capacity" name="capacity" type="number" min="1"
              value={form.capacity} onChange={handleChange} required className={inputClass} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="category_id">Category</label>
            <select id="category_id" name="category_id" value={form.category_id}
              onChange={handleChange} className={inputClass}>
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-red-600">{error}</p>}

        <button type="submit" disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
          {isEdit ? "Save changes" : "Create event"}
        </button>
      </form>
    </main>
  );
}
