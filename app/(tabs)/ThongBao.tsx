import React, { useState, useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Button,
  Image,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { api, THONG_TIN_ID } from "../../services/api";

interface BaoCao {
  ID: number;
  THONGTIN_ID: number;
  THUOC_ID: number | null;
  TENTHUOC: string;
  SOLUONG: number;
  MAUTHUOC: string | null;
  GIOUONG: string;
  NGAYUONG: string;
  THOIGIAN_XACNHAN: string | null;
  TRANGTHAI: "CHUA_UONG" | "DA_UONG" | "UONG_TRE" | "BO_LO";
  ANH_XACNHAN_URL?: string | null;
}

export default function ThongBao() {
  const [danhSachBaoCao, setDanhSachBaoCao] = useState<BaoCao[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  // Tải lịch sử uống thuốc
  const loadHistory = async () => {
    try {
      setDangTai(true);

      const result = await api(`/bao-cao?thongTinId=${THONG_TIN_ID}`);

      // Chỉ hiển thị tối đa 100 lịch sử gần nhất
      setDanhSachBaoCao((result.data || []).slice(0, 100));
    } catch (error: any) {
      Alert.alert(
        "Lỗi",
        error?.message || "Không thể tải lịch sử uống thuốc"
      );
    } finally {
      setDangTai(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  // Xác nhận uống thuốc
  const handleConfirm = async (baoCao: BaoCao) => {
    try {
      await api(`/bao-cao/${baoCao.ID}/trang-thai`, {
        method: "PATCH",
        body: JSON.stringify({ trangThai: "DA_UONG" }),
      });

      await loadHistory();
    } catch (error: any) {
      Alert.alert(
        "Lỗi",
        error?.message || "Không thể xác nhận uống thuốc"
      );
    }
  };

  // Lấy trạng thái
  const getTrangThai = (status: BaoCao["TRANGTHAI"]) => {
    switch (status) {
      case "DA_UONG":
        return { text: "ĐÃ UỐNG", style: styles.statusGreen };

      case "UONG_TRE":
        return { text: "UỐNG TRỄ", style: styles.statusYellow };

      case "BO_LO":
        return { text: "BỎ LỠ", style: styles.statusRed };

      case "CHUA_UONG":
      default:
        return { text: "CHƯA UỐNG", style: styles.statusGray };
    }
  };

  // Định dạng giờ
  const formatTime = (time: string | null) => {
    if (!time) return "--";

    if (/^\d{2}:\d{2}(:\d{2})?$/.test(time)) {
      return time.slice(0, 5);
    }

    const date = new Date(time);

    if (Number.isNaN(date.getTime())) return time;

    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Định dạng ngày
  const formatDate = (dateValue: string) => {
    if (!dateValue) return "--";

    // Tránh lỗi lệch ngày khi chuyển đổi múi giờ
    const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (match) {
      return `${match[3]}/${match[2]}/${match[1]}`;
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return dateValue;

    return date.toLocaleDateString("vi-VN");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LỊCH SỬ UỐNG THUỐC</Text>

      {dangTai ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollArea}
          showsVerticalScrollIndicator={true}
        >
          {danhSachBaoCao.length === 0 ? (
            <Text style={styles.emptyText}>
              Chưa có lịch sử uống thuốc.
            </Text>
          ) : (
            danhSachBaoCao.map((item) => {
              const trangThai = getTrangThai(item.TRANGTHAI);

              return (
                <View key={item.ID} style={styles.card}>
                  <Text style={styles.message}>
                    • Tên thuốc:{" "}
                    <Text style={styles.value}>{item.TENTHUOC}</Text>
                  </Text>

                  <Text style={styles.message}>
                    • Số lượng:{" "}
                    <Text style={styles.value}>{item.SOLUONG}</Text>
                  </Text>

                  <Text style={styles.message}>
                    • Màu thuốc:{" "}
                    <Text style={styles.value}>
                      {item.MAUTHUOC || "Không có"}
                    </Text>
                  </Text>

                  <Text style={styles.message}>
                    • Ngày uống:{" "}
                    <Text style={styles.value}>
                      {formatDate(item.NGAYUONG)}
                    </Text>
                  </Text>

                  <Text style={styles.message}>
                    • Giờ dự kiến:{" "}
                    <Text style={styles.value}>
                      {formatTime(item.GIOUONG)}
                    </Text>
                  </Text>

                  <Text style={styles.message}>
                    • Thời gian xác nhận:{" "}
                    <Text style={styles.value}>
                      {item.THOIGIAN_XACNHAN
                        ? formatTime(item.THOIGIAN_XACNHAN)
                        : "--"}
                    </Text>
                  </Text>

                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 10,
                    }}
                  >
                    <Text style={[styles.status, trangThai.style]}>
                      {trangThai.text}
                    </Text>

                    {item.TRANGTHAI === "CHUA_UONG" && (
                      <Button
                        title="Xác nhận"
                        onPress={() => handleConfirm(item)}
                      />
                    )}

                    {(item.TRANGTHAI === "DA_UONG" ||
                      item.TRANGTHAI === "UONG_TRE") &&
                      item.ANH_XACNHAN_URL && (
                        <Button
                          title="Xem ảnh"
                          onPress={() =>
                            setSelectedPhoto(item.ANH_XACNHAN_URL ?? null)
                          }
                        />
                      )}
                  </View>

                  {/* Hiển thị ảnh xác nhận */}
                  {selectedPhoto === item.ANH_XACNHAN_URL &&
                    selectedPhoto !== null && (
                      <Image
                        source={{ uri: selectedPhoto ?? "" }}
                        style={{
                          width: 200,
                          height: 200,
                          marginTop: 10,
                          alignSelf: "center",
                        }}
                        resizeMode="contain"
                      />
                    )}
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 20,
    color: "#333",
  },

  scrollArea: {
    flex: 1,
  },

  card: {
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  message: {
    fontSize: 17,
    color: "#444",
    marginBottom: 6,
  },

  value: {
    fontWeight: "bold",
    color: "#000",
  },

  status: {
    fontSize: 18,
    fontWeight: "bold",
  },

  statusGreen: {
    color: "green",
  },

  statusYellow: {
    color: "orange",
  },

  statusRed: {
    color: "red",
  },

  statusGray: {
    color: "gray",
  },

  detailText: {
    fontSize: 16,
    color: "#444",
    fontStyle: "italic",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "#777",
  },
});