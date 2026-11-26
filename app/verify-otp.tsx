import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HappyCareLogo } from "../components/happycare-logo";
import { api } from "../services/api";
import { useAuth } from "../services/auth";

const SERIF = Platform.select({
  ios: "Georgia",
  default: "serif",
});

export default function VerifyOtpScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    phone?: string;
    devOtp?: string;
    resendAfter?: string;
  }>();

  const phone = String(params.phone || "");
  const devOtp = String(params.devOtp || "");
  const initialResendAfter = Number(params.resendAfter || 60);

  const { signIn } = useAuth();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [countdown, setCountdown] = useState(initialResendAfter);

  // Đếm thời gian gửi lại OTP
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  // Xác thực OTP
  const verifyOtp = async () => {
    if (loading) return;

    const code = otp.trim();

    if (!phone) {
      setError("Không tìm thấy số điện thoại.");
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      setError("Vui lòng nhập mã OTP gồm 6 chữ số.");
      return;
    }

    Keyboard.dismiss();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await api("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({
          soDienThoai: phone,
          otp: code,
        }),
      });

      if (!res?.success || !res?.data?.user) {
        throw new Error(
          res?.message || "Không thể xác thực tài khoản."
        );
      }

      const verifiedUser = res.data.user;

      setSuccess("Xác thực thành công. Đang vào HappyCare...");

      // Lưu tài khoản thông qua AuthProvider
      await signIn(verifiedUser);

      // AuthProvider sẽ xử lý điều hướng vào màn hình chính
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Xác thực thất bại. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  // Gửi lại OTP
  const resendOtp = async () => {
    if (resending || countdown > 0) return;

    setError("");
    setSuccess("");
    setResending(true);

    try {
      const res = await api("/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({
          soDienThoai: phone,
        }),
      });

      setCountdown(Number(res?.data?.resendAfter || 60));
      setOtp("");

      setSuccess("Đã gửi lại mã OTP.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Không thể gửi lại OTP."
      );
    } finally {
      setResending(false);
    }
  };

  // Quay lại màn hình đăng nhập
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <LinearGradient
      colors={["#FFFFFF", "#BBD9FF", "#0A84FF"]}
      locations={[0, 0.45, 1]}
      style={styles.fill}
    >
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <TouchableWithoutFeedback
            onPress={Keyboard.dismiss}
            accessible={false}
          >
            <View style={styles.content}>
              {/* Logo */}
              <View style={styles.brand}>
                <HappyCareLogo size={120} />

                <Text style={styles.title}>HAPPYCARE</Text>

                <Text style={styles.tagline}>
                  NƠI CHĂM SÓC TỐT NHẤT HỆ MẶT TRỜI
                </Text>
              </View>

              {/* Nội dung xác thực */}
              <View style={styles.bottom}>
                <Text style={styles.heading}>
                  XÁC THỰC OTP
                </Text>

                <Text style={styles.hint}>
                  Mã xác thực đã được gửi đến số điện thoại
                </Text>

                <Text style={styles.phone}>
                  {phone}
                </Text>

                {/* Ô nhập OTP */}
                <View
                  style={[
                    styles.pill,
                    styles.inputRow,
                    !!error && styles.inputError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    color="#1B1B24"
                  />

                  <TextInput
                    style={styles.input}
                    value={otp}
                    onChangeText={(value) => {
                      setOtp(value.replace(/\D/g, "").slice(0, 6));
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="Nhập mã OTP 6 số"
                    placeholderTextColor="#8A8A96"
                    keyboardType="number-pad"
                    maxLength={6}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={verifyOtp}
                  />
                </View>

                {/* OTP dev nếu Backend cho phép */}
                {!!devOtp && (
                  <Pressable
                    onPress={() => setOtp(devOtp)}
                    style={styles.devOtpButton}
                  >
                    <Text style={styles.devOtpText}>
                      Mã thử nghiệm: {devOtp}
                    </Text>
                  </Pressable>
                )}

                {/* Lỗi */}
                {!!error && (
                  <Text style={styles.error}>
                    {error}
                  </Text>
                )}

                {/* Thành công */}
                {!!success && (
                  <Text style={styles.success}>
                    {success}
                  </Text>
                )}

                {/* Nút xác nhận */}
                <Pressable
                  style={({ pressed }) => [
                    styles.pill,
                    styles.verifyButton,
                    pressed && styles.pressed,
                    loading && styles.disabled,
                  ]}
                  onPress={verifyOtp}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.verifyText}>
                      XÁC NHẬN
                    </Text>
                  )}
                </Pressable>

                {/* Gửi lại OTP */}
                <Pressable
                  onPress={resendOtp}
                  disabled={countdown > 0 || resending}
                  style={styles.resendButton}
                >
                  {resending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.resendText,
                        countdown > 0 && styles.resendDisabled,
                      ]}
                    >
                      {countdown > 0
                        ? `Gửi lại mã sau ${countdown}s`
                        : "GỬI LẠI MÃ OTP"}
                    </Text>
                  )}
                </Pressable>

                {/* Quay lại */}
                <Pressable
                  onPress={goBack}
                  hitSlop={12}
                  style={styles.backButton}
                >
                  <Ionicons
                    name="arrow-back"
                    size={18}
                    color="#FFFFFF"
                  />

                  <Text style={styles.backText}>
                    Quay lại đăng nhập
                  </Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },

  brand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 20,
  },

  title: {
    marginTop: 20,
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: -1,
    color: "#1B1B24",
  },

  tagline: {
    marginTop: 6,
    fontSize: 10,
    letterSpacing: 0.4,
    color: "#1B1B24",
    fontFamily: SERIF,
  },

  bottom: {
    paddingBottom: 28,
    gap: 12,
    alignItems: "stretch",
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 1,
  },

  hint: {
    color: "#FFFFFF",
    fontSize: 13,
    textAlign: "center",
  },

  phone: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 1,
    marginBottom: 4,
  },

  pill: {
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  inputRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    gap: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },

  inputError: {
    borderColor: "#FF6B6B",
  },

  input: {
    flex: 1,
    fontSize: 20,
    letterSpacing: 3,
    color: "#1B1B24",
    height: "100%",
  },

  verifyButton: {
    backgroundColor: "#1B1B24",
  },

  verifyText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: SERIF,
    letterSpacing: 1,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  disabled: {
    opacity: 0.7,
  },

  error: {
    color: "#FFFFFF",
    backgroundColor: "rgba(200, 40, 40, 0.75)",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    fontSize: 13,
    textAlign: "center",
    overflow: "hidden",
  },

  success: {
    color: "#FFFFFF",
    backgroundColor: "rgba(20, 120, 70, 0.65)",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    fontSize: 13,
    textAlign: "center",
  },

  devOtpButton: {
    alignItems: "center",
    paddingVertical: 4,
  },

  devOtpText: {
    color: "#FFFFFF",
    fontSize: 13,
    textDecorationLine: "underline",
  },

  resendButton: {
    alignItems: "center",
    paddingVertical: 8,
  },

  resendText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 0.5,
  },

  resendDisabled: {
    opacity: 0.65,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 6,
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
});
