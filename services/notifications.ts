
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

// =====================================================
// 1. CẤU HÌNH HIỂN THỊ THÔNG BÁO
// =====================================================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// =====================================================
// 2. TẠO KÊNH THÔNG BÁO ANDROID
// =====================================================

export async function taoKenhThongBao() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("nhac-thuoc", {
      name: "Nhắc uống thuốc",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: "default",
      enableVibrate: true,
    });
  }
}

// =====================================================
// 3. XIN QUYỀN THÔNG BÁO
// =====================================================

export async function xinQuyenThongBao(): Promise<boolean> {
  try {
    await taoKenhThongBao();

    if (!Device.isDevice) {
      console.log("Thông báo cần thiết bị thật để kiểm tra.");
    }

    const settings =
      await Notifications.getPermissionsAsync();

    let status = settings.status;

    if (status !== "granted") {
      const result =
        await Notifications.requestPermissionsAsync();

      status = result.status;
    }

    if (status !== "granted") {
      console.log("Người dùng chưa cấp quyền thông báo.");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Lỗi xin quyền thông báo:", error);
    return false;
  }
}

// =====================================================
// 4. TẠO LỊCH NHẮC UỐNG THUỐC HẰNG NGÀY
// =====================================================

interface DuLieuNhacThuoc {
  tenThuoc: string;
  soLuong: string | number;
  gio: string;
  thongTin?: string;
}

export async function datLichNhacThuoc({
  tenThuoc,
  soLuong,
  gio,
  thongTin,
}: DuLieuNhacThuoc) {
  try {
    const duocCapQuyen = await xinQuyenThongBao();

    if (!duocCapQuyen) {
      throw new Error("Chưa được cấp quyền thông báo.");
    }

    // Kiểm tra định dạng giờ HH:mm
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timeRegex.test(gio)) {
      throw new Error("Giờ nhắc thuốc không hợp lệ.");
    }

    const [hour, minute] = gio.split(":").map(Number);

    const notificationId =
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Đến giờ uống ${tenThuoc}`,
          body: `Liều dùng: ${soLuong}${
            thongTin ? `\n${thongTin}` : ""
          }`,
          sound: "default",
          data: {
            tenThuoc,
            gio,
            soLuong,
            happyCareNhacThuoc: true,
          },
        },

        // DAILY: nhắc thuốc hằng ngày
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: "nhac-thuoc",
        },
      });

    console.log(
      `Đã tạo lịch nhắc ${tenThuoc} lúc ${gio}`,
      notificationId
    );

    return notificationId;
  } catch (error) {
    console.error("Lỗi tạo lịch nhắc thuốc:", error);
    throw error;
  }
}

// =====================================================
// 5. HỦY MỘT LỊCH NHẮC THEO ID
// =====================================================

export async function huyLichNhacThuoc(
  notificationId: string
) {
  try {
    await Notifications.cancelScheduledNotificationAsync(
      notificationId
    );

    console.log("Đã hủy lịch nhắc:", notificationId);

    return true;
  } catch (error) {
    console.error("Lỗi hủy lịch nhắc:", error);
    return false;
  }
}

// =====================================================
// 6. HỦY TẤT CẢ LỊCH NHẮC THUỐC
// =====================================================

export async function huyTatCaLichNhacThuoc() {
  try {
    const danhSach =
      await Notifications.getAllScheduledNotificationsAsync();

    const danhSachHappyCare = danhSach.filter(
      (item) =>
        item.content.data?.happyCareNhacThuoc === true
    );

    for (const item of danhSachHappyCare) {
      await Notifications.cancelScheduledNotificationAsync(
        item.identifier
      );
    }

    console.log(
      `Đã hủy ${danhSachHappyCare.length} lịch HappyCare.`
    );

    return danhSachHappyCare.length;
  } catch (error) {
    console.error("Lỗi hủy tất cả lịch nhắc:", error);
    return 0;
  }
}

// =====================================================
// 7. LẤY DANH SÁCH LỊCH NHẮC THUỐC
// =====================================================

export async function layDanhSachLichNhac() {
  try {
    const danhSach =
      await Notifications.getAllScheduledNotificationsAsync();

    return danhSach.filter(
      (item) =>
        item.content.data?.happyCareNhacThuoc === true
    );
  } catch (error) {
    console.error("Lỗi lấy danh sách lịch nhắc:", error);
    return [];
  }
}

// =====================================================
// 8. HỦY LỊCH THEO TÊN THUỐC VÀ GIỜ
// =====================================================

export async function huyLichTheoTenVaGio(
  tenThuoc: string,
  gio: string
) {
  try {
    const danhSach =
      await Notifications.getAllScheduledNotificationsAsync();

    const danhSachCanHuy = danhSach.filter((item) => {
      const data = item.content.data;

      return (
        data?.happyCareNhacThuoc === true &&
        data?.tenThuoc === tenThuoc &&
        data?.gio === gio
      );
    });

    for (const item of danhSachCanHuy) {
      await Notifications.cancelScheduledNotificationAsync(
        item.identifier
      );
    }

    console.log(
      `Đã hủy ${danhSachCanHuy.length} lịch ${tenThuoc} lúc ${gio}`
    );

    return danhSachCanHuy.length;
  } catch (error) {
    console.error("Lỗi hủy lịch theo tên và giờ:", error);
    return 0;
  }
}
