import client from "./client";

export async function getCategories() {
  const { data } = await client.get("/categories/");
  return data;
}

export async function createCategory(name) {
  const { data } = await client.post("/categories/", { name });
  return data;
}

export async function updateCategory(id, name) {
  const { data } = await client.put(`/categories/${id}`, { name });
  return data;
}

export async function deleteCategory(id) {
  await client.delete(`/categories/${id}`);
}
