import { create } from "zustand";
import { setAuthFailureHandler } from "../lib/api";
import { StoredUser, tokenStorage } from "../lib/tokenStorage";
import { authService } from "../services/authService";

interface AuthState {
  user: StoredUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearLocalAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const clearLocalAuth = () => {
    set({ user: null, isAuthenticated: false });
  };

  setAuthFailureHandler(clearLocalAuth);

  return {
    user: null,
    isAuthenticated: false,
    isHydrated: false,

    hydrate: async () => {
      try {
        const [accessToken, refreshToken, user] = await Promise.all([
          tokenStorage.getAccessToken(),
          tokenStorage.getRefreshToken(),
          tokenStorage.getUser(),
        ]);

        if (accessToken && refreshToken && user) {
          set({ user, isAuthenticated: true, isHydrated: true });
        } else {
          await tokenStorage.clearSession();
          set({ user: null, isAuthenticated: false, isHydrated: true });
        }
      } catch {
        set({ user: null, isAuthenticated: false, isHydrated: true });
      }
    },

    login: async (email: string, password: string) => {
      const data = await authService.login(email, password);
      const user: StoredUser = {
        id: data.id,
        email: data.email,
        username: data.username,
      };
      await tokenStorage.saveSession(data.token, data.refreshToken, user);
      set({ user, isAuthenticated: true });
    },

    logout: async () => {
      try {
        await authService.logout();
      } catch {
        // Không chặn người dùng đăng xuất nếu server lỗi hoặc rớt mạng
      } finally {
        await tokenStorage.clearSession();
        clearLocalAuth();
      }
    },

    clearLocalAuth,
  };
});
