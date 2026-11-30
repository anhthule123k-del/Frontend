
export const API_BASE_URL = "http://192.168.1.70:3000/api";

// Tạm dùng user ID = 1 để demo
export const THONG_TIN_ID = 1;

export async function api(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {});
  const body = options.body;

  // Nếu gửi FormData (ảnh), để React Native tự xử lý Content-Type
  if (body instanceof FormData) {
    headers.delete("Content-Type");
  } else if (body !== undefined && body !== null) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return data;
}
