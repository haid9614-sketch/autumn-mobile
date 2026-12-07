import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "autumn_access_token";
const REFRESH_TOKEN_KEY = "autumn_refresh_token";
const USER_INFO_KEY = "autumn_user_info";

export interface StoredUser {
  id: number;
  email: string;
  username: string;
}

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  async getUser(): Promise<StoredUser | null> {
    const raw = await SecureStore.getItemAsync(USER_INFO_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  },

  async saveSession(
    accessToken: string,
    refreshToken: string,
    user: StoredUser,
  ): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
      SecureStore.setItemAsync(USER_INFO_KEY, JSON.stringify(user)),
    ]);
  },

  async clearSession(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_INFO_KEY),
    ]);
  },
};
