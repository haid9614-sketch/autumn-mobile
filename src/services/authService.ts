import { api, AuthResponse } from "../lib/api";

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>("/api/auth/login", {
      email: email.trim(),
      password,
    });
    return res.data;
  },

  async logout(): Promise<void> {
    await api.post("/api/auth/logout");
  },

  async getMe(): Promise<Record<string, unknown>> {
    const res = await api.get<Record<string, unknown>>("/api/users/me");
    return res.data;
  },
};
