
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { dangKyPushToken } from "./registerPushNotifications";

export type User = {
  ID?: number;
  HOTEN?: string | null;
  EMAIL?: string | null;
  SODIENTHOAI: string;
  ANHDAIDIEN_URL?: string | null;
  CREATED_AT?: string | null;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (user: User) => Promise<void>;
  signOut: () => Promise<void>;
};

const SESSION_KEY = "happycare.user";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Khôi phục phiên đăng nhập khi mở ứng dụng
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);

        if (raw) {
          const saved = JSON.parse(raw) as User;

          if (
            saved &&
            typeof saved.SODIENTHOAI === "string"
          ) {
            setUser(saved);
          }
        }
      } catch (error) {
        console.error("Lỗi khôi phục phiên đăng nhập:", error);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Đăng ký Push Token khi có tài khoản đăng nhập
  // hoặc khi khôi phục phiên đăng nhập
  useEffect(() => {
    if (loading || !user?.ID) return;

    dangKyPushToken(Number(user.ID));
  }, [user?.ID, loading]);

  // Đăng nhập và lưu tài khoản vào AsyncStorage
  const signIn = useCallback(async (next: User) => {
    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify(next)
    );

    setUser(next);
  }, []);

  // Đăng xuất
  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signOut,
    }),
    [user, loading, signIn, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook lấy thông tin tài khoản
export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth phải nằm trong <AuthProvider>"
    );
  }

  return ctx;
}
