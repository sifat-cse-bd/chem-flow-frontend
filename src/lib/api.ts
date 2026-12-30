import axios from "axios";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Sends HttpOnly access_token cookie automatically
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function errorMessages(e: unknown): string[] {
  if (axios.isAxiosError(e)) {
    const m = e.response?.data?.message;
    if (m) return Array.isArray(m) ? m : [String(m)];
    return [e.message];
  }
  return ["Something went wrong"];
}

export default api;