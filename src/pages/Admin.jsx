import { useEffect, useState } from "react";
import { getUsers, updateUserRole } from "../api/admin";
import { createCategory, deleteCategory, getCategories } from "../api/categories";

const ROLES = ["user", "organizer", "admin"];

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getUsers(), getCategories()])
      .then(([userList, categoryList]) => {
        setUsers(userList);
        setCategories(categoryList);
      })
      .catch((err) => {
        const status = err.response?.status;
        if (status === 401 || status === 403) setDenied(true);
        else setError("Could not load the admin page.");
      })
      .finally(() => setLoading(false));
  }, []);

  // runs one admin action and shows the back end's message if it fails
  async function run(action) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.detail ?? "Something went wrong.");
    }
  }

  function changeRole(userId, role) {
    run(async () => {
      const updated = await updateUserRole(userId, role);
      setUsers((current) => current.map((u) => (u.id === updated.id ? updated : u)));
    });
  }

  function addCategory(event) {
    event.preventDefault();
    if (!name.trim()) return;
    run(async () => {
      const created = await createCategory(name.trim());
      setCategories((current) => [...current, created]);
      setName("");
    });
  }

  function removeCategory(id) {
    run(async () => {
      await deleteCategory(id);
      setCategories((current) => current.filter((c) => c.id !== id));
    });
  }

  if (loading) return <p className="p-4">Loading...</p>;
  if (denied) return <p className="p-4 text-red-600">Admins only.</p>;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-4">
      <h1 className="text-2xl font-bold">Admin</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Users</h2>
        <ul className="flex flex-col gap-2">
          {users.map((user) => (
            <li key={user.id} className="flex flex-wrap justify-between gap-2 rounded border p-2">
              <span>
                {user.name ?? user.email} ({user.email})
              </span>
              <select
                aria-label={`Role for ${user.email}`}
                value={user.role}
                onChange={(event) => changeRole(user.id, event.target.value)}
                className="rounded border px-2"
              >
                {ROLES.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Categories</h2>
        <form onSubmit={addCategory} className="flex gap-2">
          <input
            aria-label="New category"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="New category"
            className="flex-1 rounded border px-3 py-2"
          />
          <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white">
            Add
          </button>
        </form>
        <ul className="flex flex-col gap-2">
          {categories.map((category) => (
            <li key={category.id} className="flex justify-between rounded border p-2">
              <span>{category.name}</span>
              <button onClick={() => removeCategory(category.id)} className="text-red-600">
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
