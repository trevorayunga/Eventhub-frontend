import client from "./client";

export async function getUsers() {
  const { data } = await client.get("/admin/users");
  return data;
}

export async function updateUserRole(userId, role) {
  const { data } = await client.patch(`/admin/users/${userId}/role`, { role });
  return data;
}

export async function deleteComment(commentId) {
  await client.delete(`/admin/comments/${commentId}`);
}
