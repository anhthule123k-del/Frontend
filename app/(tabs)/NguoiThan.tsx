
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { api } from "../../services/api";

type BenhNhan = {
  LIEN_KET_ID: number;
  NGUOI_BENH_ID: number;
  HOTEN_NGUOI_BENH: string | null;
  SODIENTHOAI_NGUOI_BENH: string;
  TEN_NGUOI_THAN: string | null;
  QUANHE: string | null;
  CREATED_AT: string;
};

export default function NguoiThanScreen() {
  // Demo tài khoản người thân ID 3
  const [thongTinId, setThongTinId] = useState("3");
  const [benhNhan, setBenhNhan] = useState<BenhNhan[]>([]);
  const [loading, setLoading] = useState(false);
  const [daTai, setDaTai] = useState(false);

  const taiDanhSach = async () => {
    const id = Number(thongTinId.trim());

    if (!Number.isInteger(id) || id <= 0) {
      Alert.alert("Thông báo", "ID tài khoản không hợp lệ.");
      return;
    }

    try {
      setLoading(true);

      const res = await api(
        `/nguoi-than/benh-nhan-cua/${id}`
      );

      if (res?.success) {
        setBenhNhan(res.data || []);
        setDaTai(true);
      } else {
        Alert.alert(
          "Thông báo",
          res?.message || "Không lấy được danh sách."
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Lỗi",
        error?.message || "Không kết nối được Backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>NGƯỜI THÂN</Text>

      <Text style={styles.description}>
        Xem danh sách người bệnh đã liên kết với tài khoản người thân.
      </Text>

      <View style={styles.inputBox}>
        <Text style={styles.label}>ID tài khoản người thân</Text>

        <TextInput
          style={styles.input}
          value={thongTinId}
          onChangeText={setThongTinId}
          keyboardType="numeric"
          placeholder="Nhập ID tài khoản"
        />

        <Text style={styles.note}>
          Demo hiện tại: tài khoản người thân ID 3.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={taiDanhSach}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            XEM NGƯỜI BỆNH ĐÃ LIÊN KẾT
          </Text>
        )}
      </TouchableOpacity>

      {daTai && (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>
            DANH SÁCH NGƯỜI BỆNH
          </Text>

          {benhNhan.length === 0 ? (
            <Text style={styles.empty}>
              Tài khoản này chưa liên kết với người bệnh nào.
            </Text>
          ) : (
            benhNhan.map((item) => (
              <View
                key={item.LIEN_KET_ID}
                style={styles.card}
              >
                <Text style={styles.name}>
                  {item.HOTEN_NGUOI_BENH || "Chưa có tên"}
                </Text>

                <View style={styles.infoRow}>
                  <Text style={styles.labelInfo}>
                    ID người bệnh:
                  </Text>
                  <Text style={styles.info}>
                    {item.NGUOI_BENH_ID}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.labelInfo}>
                    Số điện thoại:
                  </Text>
                  <Text style={styles.info}>
                    {item.SODIENTHOAI_NGUOI_BENH}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.labelInfo}>
                    Quan hệ:
                  </Text>
                  <Text style={styles.info}>
                    {item.QUANHE || "Chưa xác định"}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.labelInfo}>
                    Người thân:
                  </Text>
                  <Text style={styles.info}>
                    {item.TEN_NGUOI_THAN || "Chưa có tên"}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.labelInfo}>
                    Ngày liên kết:
                  </Text>
                  <Text style={styles.info}>
                    {item.CREATED_AT || ""}
                  </Text>
                </View>

                <Text style={styles.connected}>
                  Đã liên kết thành công
                </Text>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F8FF",
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1565C0",
    textAlign: "center",
    marginBottom: 15,
  },
  description: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 25,
  },
  inputBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#D0DCEB",
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 17,
    backgroundColor: "#FFFFFF",
  },
  note: {
    marginTop: 8,
    fontSize: 13,
    color: "#777",
  },
  button: {
    backgroundColor: "#1976D2",
    borderRadius: 12,
    minHeight: 55,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  result: {
    marginTop: 30,
  },
  resultTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#1565C0",
    marginBottom: 15,
  },
  empty: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    color: "#555",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#DCE8F5",
  },
  name: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#1565C0",
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  labelInfo: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#444",
    marginRight: 5,
  },
  info: {
    fontSize: 15,
    color: "#555",
    flexShrink: 1,
  },
  connected: {
    marginTop: 15,
    color: "#168548",
    fontWeight: "bold",
    fontSize: 15,
  },
});
