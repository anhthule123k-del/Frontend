import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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

const PHONE_REGEX = /^0[35789]\d{8}$/;
const SERIF = Platform.select({ ios: "Georgia", default: "serif" });

export default function LoginScreen() {
  const router = useRouter();
  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOtp = async () => {
    if (loading) return;
    const digits = phone.replace(/\D/g, "");

    if (!PHONE_REGEX.test(digits)) {
      setError("Số điện thoại gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.");
      return;
    }

    Keyboard.dismiss();
    setError("");
    setLoading(true);
    try {
      const res = await api("/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ soDienThoai: digits }),
      });
      router.push({
        pathname: "/verify-otp",
        params: {
          phone: digits,
          devOtp: res?.data?.devOtp ?? "",
          resendAfter: String(res?.data?.resendAfter ?? 60),
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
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
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={styles.content}>
              <View style={styles.brand}>
                <HappyCareLogo size={150} />
                <Text style={styles.title}>HAPPYCARE</Text>
                <Text style={styles.tagline}>NƠI CHĂM SÓC TỐT NHẤT HỆ MẶT TRỜI</Text>
              </View>

              <View style={styles.bottom}>
                {!showPhone ? (
                  <>
                    <Text style={styles.hint}>Hãy đăng nhập để trải nghiệm ứng dụng !</Text>
                    <Pressable
                      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
                      onPress={() => setShowPhone(true)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.pillText}>ĐĂNG NHẬP BẰNG SỐ ĐIỆN THOẠI</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Text style={styles.hint}>
                      Nhập số điện thoại, chúng tôi sẽ gửi mã xác thực qua tin nhắn.
                    </Text>

                    <View style={[styles.pill, styles.inputRow, !!error && styles.inputError]}>
                      <Ionicons name="call-outline" size={22} color="#1B1B24" />
                      <TextInput
                        style={styles.input}
                        value={phone}
                        onChangeText={(t) => {
                          setPhone(t.replace(/\D/g, ""));
                          if (error) setError("");
                        }}
                        placeholder="Số điện thoại"
                        placeholderTextColor="#8A8A96"
                        keyboardType="number-pad"
                        maxLength={10}
                        autoFocus
                        textContentType="telephoneNumber"
                        autoComplete="tel"
                        returnKeyType="done"
                        onSubmitEditing={sendOtp}
                      />
                    </View>

                    {!!error && <Text style={styles.error}>{error}</Text>}

                    <Pressable
                      style={({ pressed }) => [
                        styles.pill,
                        styles.sendButton,
                        pressed && styles.pressed,
                        loading && styles.disabled,
                      ]}
                      onPress={sendOtp}
                      disabled={loading}
                      accessibilityRole="button"
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={[styles.pillText, styles.sendText]}>GỬI MÃ OTP</Text>
                      )}
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        setShowPhone(false);
                        setError("");
                      }}
                      hitSlop={12}
                    >
                      <Text style={styles.back}>Quay lại</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  brand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 24,
  },
  title: {
    marginTop: 28,
    fontSize: 46,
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
  hint: {
    color: "#FFFFFF",
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  pill: {
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pillText: {
    fontSize: 17,
    color: "#1B1B24",
    fontFamily: SERIF,
    letterSpacing: 0.3,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.7 },
  inputRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    gap: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputError: { borderColor: "#FF6B6B" },
  input: {
    flex: 1,
    fontSize: 18,
    letterSpacing: 1,
    color: "#1B1B24",
    height: "100%",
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
  sendButton: { backgroundColor: "#1B1B24" },
  sendText: { color: "#FFFFFF" },
  back: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 14,
    paddingVertical: 4,
  },
});
