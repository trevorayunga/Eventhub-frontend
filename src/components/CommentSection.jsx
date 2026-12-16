import { useEffect, useState } from "react";
import { deleteComment } from "../api/admin";
import client from "../api/client";
import { createComment, getComments } from "../api/comments";
import { auth } from "../firebase";

export default function CommentSection({ eventId }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // only admins get the Delete button
  useEffect(() => {
    Promise.resolve(auth.authStateReady?.())
      .then(() => client.get("/auth/me"))
      .then(({ data }) => setIsAdmin(data.role === "admin"))
      .catch(() => setIsAdmin(false));
  }, []);

  useEffect(() => {
    getComments(eventId)
      .then(setComments)
      .catch(() => setError("Could not load comments."));
  }, [eventId]);

  async function handleDelete(id) {
    setError("");
    try {
      await deleteComment(id);
      setComments((current) => current.filter((c) => c.id !== id));
    } catch {
      setError("Could not delete the comment.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError("");
    try {
      const comment = await createComment(eventId, body.trim());
      setComments((current) => [...current, comment]);
      setBody("");
    } catch (err) {
      setError(
        err.response?.status === 401 || err.response?.status === 403
          ? "Log in to post a comment."
          : "Could not post your comment."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold">Comments ({comments.length})</h3>
      <ul className="flex flex-col gap-2">
        {comments.map((comment) => (
          <li key={comment.id} className="rounded border p-2">
            <p>{comment.body}</p>
            <p className="text-xs text-gray-500">
              User #{comment.user_id} · {new Date(comment.created_at).toLocaleString()}
            </p>
            {isAdmin && (
              <button onClick={() => handleDelete(comment.id)} className="text-sm text-red-600">
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          aria-label="Comment"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write a comment"
          className="flex-1 rounded border px-3 py-2"
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Post
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>
  );
}
