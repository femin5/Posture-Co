
import apiClient from "./apiClient";

export async function registerUser(userData) {
  const response = await apiClient.post("/users", userData);
  return response.data;
}

export async function getUserByEmail(email) {
  const response = await apiClient.get("/users", {
    params: { email },
  });

  return response.data;
}

export async function getUserById(id) {
  const response = await apiClient.get(`/users/${id}`);
  return response.data;
}
