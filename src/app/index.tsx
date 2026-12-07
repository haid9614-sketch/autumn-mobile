import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getApiErrorMessage } from "../lib/api";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/useAuthStore";

export default function HomeScreen() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [profileJson, setProfileJson] = useState<string>("");
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadMe = useCallback(async () => {
    setLoadingProfile(true);
    setError(null);
    try {
      const data = await authService.getMe();
      setProfileJson(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(getApiErrorMessage(err, "Không tải được hồ sơ."));
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadMe();
    }
  }, [isAuthenticated, loadMe]);

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Đã đăng nhập thành công</Text>
        <Text style={styles.meta}>
          @{user?.username} · {user?.email} (ID: {user?.id})
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dữ liệu từ GET /api/users/me</Text>
          {loadingProfile ? (
            <ActivityIndicator color="#111111" style={{ marginVertical: 16 }} />
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <Text style={styles.code}>{profileJson}</Text>
          )}
        </View>

        <Pressable
          style={styles.secondaryButton}
          onPress={loadMe}
          disabled={loadingProfile}
        >
          <Text style={styles.secondaryButtonText}>Gọi lại /api/users/me</Text>
        </Pressable>

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.logoutButtonText}>Đăng xuất</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111111",
  },
  meta: {
    fontSize: 14,
    color: "#6E6E73",
  },
  card: {
    backgroundColor: "#F5F5F7",
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
  },
  code: {
    fontFamily: "Courier",
    fontSize: 12,
    color: "#1C1C1E",
  },
  errorText: {
    color: "#D93025",
    fontSize: 14,
  },
  secondaryButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D1D6",
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "600",
  },
  logoutButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#D93025",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
