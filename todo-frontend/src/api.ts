import axios from "axios";
import type { Task } from "./types";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export const api = axios.create({
  baseURL: apiBaseUrl,
});

export async function fetchTasks(): Promise<Task[]> {
  const { data } = await api.get<Task[]>("/tasks");
  return data;
}

export async function createTask(input: Pick<Task, "title" | "description">): Promise<Task> {
  const { data } = await api.post<Task>("/tasks", { ...input, completed: false });
  return data;
}

export async function updateTask(id: number, updates: Partial<Task>): Promise<Task> {
  const { data } = await api.put<Task>(`/tasks/${id}`, updates);
  return data;
}

export async function deleteTask(id: number): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function searchTasks(keyword: string): Promise<Task[]> {
  const { data } = await api.get<Task[]>(`/tasks/search`, { params: { keyword } });
  return data;
}