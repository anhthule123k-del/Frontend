
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThoiGianUong = {
  sang: string;
  trua: string;
  chieu: string;
  toi: string;
};

export const THOI_GIAN_MAC_DINH: ThoiGianUong = {
  sang: "07:00",
  trua: "12:00",
  chieu: "17:30",
  toi: "20:00",
};

const STORAGE_KEY = "HAPPYCARE_THOI_GIAN_UONG";

// Đọc thiết lập giờ uống đã lưu
export async function layThoiGianUong(): Promise<ThoiGianUong> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    if (!data) {
      return THOI_GIAN_MAC_DINH;
    }

    const parsed = JSON.parse(data);

    return {
      sang: parsed.sang || THOI_GIAN_MAC_DINH.sang,
      trua: parsed.trua || THOI_GIAN_MAC_DINH.trua,
      chieu: parsed.chieu || THOI_GIAN_MAC_DINH.chieu,
      toi: parsed.toi || THOI_GIAN_MAC_DINH.toi,
    };
  } catch (error) {
    console.log("Lỗi đọc thiết lập giờ uống:", error);
    return THOI_GIAN_MAC_DINH;
  }
}

// Lưu thiết lập giờ uống
export async function luuThoiGianUong(
  data: ThoiGianUong
): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );
}

// Khôi phục giờ mặc định
export async function khoiPhucThoiGianMacDinh(): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(THOI_GIAN_MAC_DINH)
  );
}
