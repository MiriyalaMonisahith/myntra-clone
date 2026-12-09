import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const USER_NAME_KEY = "userName";
const USER_EMAIL_KEY = "userEmail";
const AUTH_TOKEN_KEY = "authToken";

export const saveuserdata = async (name: string, email: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(USER_NAME_KEY, name);
      window.localStorage.setItem(USER_EMAIL_KEY, email);
    } catch {
      // ignore storage errors
    }
    return;
  }

  await SecureStore.setItemAsync(USER_NAME_KEY, name);
  await SecureStore.setItemAsync(USER_EMAIL_KEY, email);
};

export const getuserdata = async () => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      const name = window.localStorage.getItem(USER_NAME_KEY);
      const email = window.localStorage.getItem(USER_EMAIL_KEY);
      return { name, email };
    } catch {
      return { name: null, email: null };
    }
  }

  const name = await SecureStore.getItemAsync(USER_NAME_KEY);
  const email = await SecureStore.getItemAsync(USER_EMAIL_KEY);
  return { name, email };
};

export const saveAuthToken = async (token: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch {
      // ignore storage errors
    }
    return;
  }
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
};

export const clearuserdata = async () => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(USER_NAME_KEY);
      window.localStorage.removeItem(USER_EMAIL_KEY);
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    return;
  }

  await SecureStore.deleteItemAsync(USER_NAME_KEY);
  await SecureStore.deleteItemAsync(USER_EMAIL_KEY);
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
};
