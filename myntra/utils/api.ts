import Constants from "expo-constants";
import { Platform } from "react-native";
import { getAuthToken } from "./storage";

const extraApiUrl = Constants.expoConfig?.extra?.apiUrl as string | undefined;

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  extraApiUrl ||
  (Platform.OS === "web"
    ? "http://localhost:5000"
    : "http://192.168.31.202:5000")
).replace(/\/+$/, "");

export async function apiFetch(
  path: string,
  options: RequestInit = {},
  timeoutMs = 15000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }
    return await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}
