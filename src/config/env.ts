import Constants from "expo-constants";

const FALLBACK_LAN_HOST = "192.168.1.102";
const BACKEND_PORT = 8080;

function resolveApiBaseUrl(): string {
  // Khi chạy Expo Go cùng Wi-Fi, hostUri có dạng "192.168.1.102:8081"
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    // Chỉ nhận dạng IPv4 nội bộ để không bị lỗi nếu sau này bạn chạy chế độ --tunnel
    if (host && /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return `http://${host}:${BACKEND_PORT}`;
    }
  }
  return `http://${FALLBACK_LAN_HOST}:${BACKEND_PORT}`;
}

export const API_BASE_URL = resolveApiBaseUrl();
