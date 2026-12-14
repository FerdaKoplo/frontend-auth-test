import type { USER_TYPE } from "../types/auth/user.type";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export interface AuthResponse {
  accessToken: string;
  user: USER_TYPE;
}

const postAuth = async <T>(endpoint: string, body?: unknown): Promise<T> => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => null);
    const message = Array.isArray(err?.message) ? err.message[0] : err?.message;
    throw new Error(message ?? "Authentication failed");
  }

  return await response.json();
};

export const authenticate = (
  endpoint: "/auth/login" | "/auth/register",
  payload: { email: string; password: string },
): Promise<AuthResponse> => {
  return postAuth<AuthResponse>(endpoint, payload);
};

export const refreshSession = (): Promise<AuthResponse> => {
  return postAuth<AuthResponse>("/auth/refresh");
};

export const logoutSession = (): Promise<{ message: string }> => {
  return postAuth<{ message: string }>("/auth/logout");
};
