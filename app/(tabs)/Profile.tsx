import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../services/auth";
import { api } from "../../services/api";

type ProfileData = {
  ID: number;
  HOTEN: string | null;
  EMAIL: string | null;
  SODIENTHOAI: string;
  ANHDAIDIEN_URL: string | null;
};

export default function Profile() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const phone = user?.SODIENTHOAI || "Chưa cập nhật";
  const name = profile?.HOTEN?.trim() || "Người dùng HappyCare";

  // Tải thông tin người dùng từ Backend
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProfile = async () => {
        if (!user?.SODIENTHOAI) {
          setProfile(null);
          return;
        }

        setLoadingProfile(true);

        try {
          const result = await api(
            `/thong-tin/${encodeURIComponent(user.SODIENTHOAI)}`
          );

          if (isActive && result?.success && result?.data?.user) {
            setProfile(result.data.user);
          }
        } catch (error: any) {
          console.log("Lỗi tải hồ sơ:", error.message);

          if (isActive) {
            setProfile(null);
          }
        } finally {
          if (isActive) {
            setLoadingProfile(false);
          }
        }
      };

      loadProfile();

      return () => {
        isActive = false;
      };
    }, [user?.SODIENTHOAI])
  );

  const handleDetail = () => {
    router.push("/ThongTinChiTiet" as any);
  };

  const handleEdit = () => {
    router.push("/ChinhSuaThongTin" as any);
  };

  const handleLogout = () => {
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất khỏi HappyCare?",
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Đăng xuất",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut();
              router.replace("/login" as any);
            } catch (error) {
              Alert.alert("Lỗi", "Không thể đăng xuất. Vui lòng thử lại.");
            }
          },
        },
      ]
    );
  };

  // Ảnh đại diện: lấy ảnh từ database nếu có
  const avatarSource = profile?.ANHDAIDIEN_URL
    ? { uri: profile.ANHDAIDIEN_URL }
    : require("../../assets/images/anh-dai-dien-facebook-6.jpg");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={["#168C83", "#42B8A7", "#7DD9C7"]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View style={styles.logoIcon}>
            <Ionicons name="heart" size={22} color="#168C83" />
          </View>

          <Text style={styles.headerBrand}>HAPPYCARE</Text>
        </View>

        <View style={styles.avatarWrapper}>
          <Image source={avatarSource} style={styles.avatar} />

          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={16} color="#FFFFFF" />
          </View>
        </View>

        {loadingProfile ? (
          <ActivityIndicator color="#FFFFFF" style={{ marginTop: 10 }} />
        ) : (
          <Text style={styles.name}>{name}</Text>
        )}

        <View style={styles.memberBadge}>
          <Ionicons name="shield-checkmark" size={15} color="#FFFFFF" />
          <Text style={styles.memberText}>Thành viên HappyCare</Text>
        </View>

        <Text style={styles.headerSubtitle}>
          Chăm sóc sức khỏe mỗi ngày
        </Text>
      </LinearGradient>

      {/* Nội dung */}
      <View style={styles.body}>
        {/* Thông tin tài khoản */}
        <View style={styles.accountCard}>
          <View style={styles.cardHeading}>
            <View style={styles.headingIcon}>
              <Ionicons
                name="person-circle-outline"
                size={24}
                color="#168C83"
              />
            </View>

            <View>
              <Text style={styles.cardTitle}>Tài khoản của bạn</Text>
              <Text style={styles.cardSubtitle}>
                Thông tin đăng nhập HappyCare
              </Text>
            </View>
          </View>

          <View style={styles.phoneRow}>
            <View style={styles.phoneIcon}>
              <Ionicons name="call-outline" size={22} color="#168C83" />
            </View>

            <View style={styles.phoneContent}>
              <Text style={styles.phoneLabel}>Số điện thoại</Text>
              <Text style={styles.phoneValue}>{phone}</Text>
            </View>

            <Ionicons
              name="checkmark-circle"
              size={22}
              color="#168C83"
            />
          </View>
        </View>

        {/* Các chức năng */}
        <Text style={styles.sectionTitle}>Quản lý hồ sơ</Text>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.75}
          onPress={handleDetail}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#E5F5F1" }]}>
            <Ionicons name="person-outline" size={24} color="#168C83" />
          </View>

          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Thông tin chi tiết</Text>
            <Text style={styles.menuSubtitle}>
              Xem hồ sơ cá nhân và sức khỏe
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.75}
          onPress={handleEdit}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#EAF2FF" }]}>
            <Ionicons name="create-outline" size={24} color="#3B82F6" />
          </View>

          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Chỉnh sửa thông tin</Text>
            <Text style={styles.menuSubtitle}>
              Cập nhật thông tin cá nhân
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
        </TouchableOpacity>

        {/* Đăng xuất */}
        <Text style={styles.sectionTitle}>Tài khoản</Text>

        <TouchableOpacity
          style={styles.logoutCard}
          activeOpacity={0.75}
          onPress={handleLogout}
        >
          <View style={styles.logoutIcon}>
            <Ionicons name="log-out-outline" size={24} color="#E5484D" />
          </View>

          <View style={styles.menuContent}>
            <Text style={styles.logoutTitle}>Đăng xuất</Text>
            <Text style={styles.menuSubtitle}>
              Thoát khỏi tài khoản hiện tại
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color="#E5484D" />
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Ionicons name="heart" size={18} color="#168C83" />
          <Text style={styles.footerText}>
            HappyCare - Đồng hành cùng sức khỏe
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F8F7",
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  header: {
    paddingTop: 55,
    paddingBottom: 38,
    paddingHorizontal: 24,
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },

  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  headerBrand: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 2,
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: 15,
  },

  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },

  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 3,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  name: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 3,
  },

  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.20)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },

  memberText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  headerSubtitle: {
    marginTop: 12,
    fontSize: 13,
    color: "#E7FFFA",
  },

  body: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },

  accountCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    marginBottom: 28,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
  },

  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  headingIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#E5F5F1",
    alignItems: "center",
    justifyContent: "center",
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183B56",
  },

  cardSubtitle: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
  },

  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F6FBFA",
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },

  phoneIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E5F5F1",
    alignItems: "center",
    justifyContent: "center",
  },

  phoneContent: {
    flex: 1,
  },

  phoneLabel: {
    fontSize: 12,
    color: "#64748B",
  },

  phoneValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#183B56",
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#183B56",
    marginBottom: 14,
    marginLeft: 4,
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 13,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },

  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  menuContent: {
    flex: 1,
  },

  menuTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#183B56",
  },

  menuSubtitle: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 5,
    lineHeight: 18,
  },

  logoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 15,
  },

  logoutIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFF1F2",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#E5484D",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
  },

  footerText: {
    fontSize: 12,
    color: "#168C83",
    fontWeight: "600",
  },
});