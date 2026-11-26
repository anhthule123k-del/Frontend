import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../services/auth";

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#0A84FF" />
      </View>
    );
  }

  const loggedIn = !!user;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Chưa đăng nhập: chỉ vào được các màn đăng nhập */}
      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen name="verify-otp" />
      </Stack.Protected>

      {/* Đã đăng nhập: vào màn hình chính của ứng dụng */}
      <Stack.Protected guard={loggedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
