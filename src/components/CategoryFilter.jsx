import { useEffect, useState } from "react";
import { getCategories } from "../api/categories";

export default function CategoryFilter({ selected, onSelect }) {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-red-600">Could not load categories.</p>;
  }

  const names = ["All", ...categories.map((category) => category.name)];

  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name) => (
        <button
          key={name}
          onClick={() => onSelect(name)}
          className={`rounded-full px-4 py-1 text-sm ${
            selected === name
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-800"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}