import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { api } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function dangKyPushToken(thongTinId: number) {
  try {
    if (!Device.isDevice) {
      console.log("Push Notification cần thiết bị thật.");
      return null;
    }

    if (!thongTinId || thongTinId <= 0) {
      console.log("ID tài khoản không hợp lệ.");
      return null;
    }

    // Tạo kênh thông báo trên Android
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("medication-alerts", {
        name: "Cảnh báo uống thuốc",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: "default",
      });
    }

    // Kiểm tra quyền thông báo
    const permission = await Notifications.getPermissionsAsync();
    let finalStatus = permission.status;

    if (finalStatus !== "granted") {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== "granted") {
      console.log("Người dùng chưa cấp quyền thông báo.");
      return null;
    }

    // Lấy Project ID của EAS
    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      console.error("Không tìm thấy EAS projectId.");
      return null;
    }

    // Lấy Expo Push Token
    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const expoPushToken = tokenResponse.data;

    // Lưu Token vào Backend
    await api("/nguoi-than/push-token", {
      method: "POST",
      body: JSON.stringify({
        thongTinId,
        expoPushToken,
        deviceType: Platform.OS,
      }),
    });

    console.log("Đăng ký Push Token thành công.");

    return expoPushToken;
  } catch (error) {
    console.error(
      "Lỗi đăng ký Push Token:",
      error instanceof Error ? error.message : error,
    );

    return null;
  }
}