import {
  registerUserCredentials,
  setUserAuthenticated,
  verifyUserCredentials,
} from "@/constants/auth";
import {
  clearStoreOnLogout,
  hydrateStoreFromBackend,
} from "@/constants/store";
import {
  hydrateProfileFromBackend,
  resetProfile,
  syncProfileFromAuth,
} from "@/services/profileService";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import { API_BASE_URL, apiFetch } from "../utils/api";
import {
  clearuserdata,
  getuserdata,
  saveAuthToken,
  saveuserdata,
} from "../utils/storage";

type AuthUser = {
  name: string;
  email: string;
};

type AuthContextType = {
  isAuthenticated: boolean;
  user: AuthUser | null;
  profilePromptDismissed: boolean;
  dismissProfilePrompt: () => void;
  signin: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

function isDeployedWeb(): boolean {
  if (Platform.OS !== "web" || typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

function isDeployedWebWithoutApiUrl(): boolean {
  return isDeployedWeb() && API_BASE_URL.includes("localhost");
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profilePromptDismissed, setProfilePromptDismissed] = useState(false);

  const dismissProfilePrompt = () => setProfilePromptDismissed(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored = await getuserdata();
        if (mounted && stored.name && stored.email) {
          setUser({ name: stored.name, email: stored.email });
          setIsAuthenticated(true);
          setUserAuthenticated(true);
          syncProfileFromAuth({ email: stored.email, fullname: stored.name });
          hydrateProfileFromBackend().catch(() => {});
          hydrateStoreFromBackend().catch(() => {});
        }
      } catch {
        // ignore storage read errors on boot
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const signin = async (fullName: string, email: string, password: string) => {
    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (isDeployedWebWithoutApiUrl()) {
      throw new Error(
        "Backend URL not configured. Set EXPO_PUBLIC_API_URL in Vercel and redeploy.",
      );
    }

    try {
      const res = await apiFetch("/user/signup", {
        method: "POST",
        body: JSON.stringify({
          fullname: trimmedName,
          fullName: trimmedName,
          email: normalizedEmail,
          password,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const resolvedName =
          data.fullName || data.user?.fullname || trimmedName;
        const resolvedEmail = data.email || data.user?.email || normalizedEmail;
        if (data.token) {
          await saveAuthToken(data.token);
        }
        setUser({ name: resolvedName, email: resolvedEmail });
        setIsAuthenticated(true);
        setProfilePromptDismissed(false);
        setUserAuthenticated(true);
        clearStoreOnLogout();
        resetProfile();
        syncProfileFromAuth({ email: resolvedEmail, fullname: resolvedName });
        saveuserdata(resolvedName, resolvedEmail).catch(() => {});
        hydrateStoreFromBackend().catch(() => {});
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 404 && !errData.message) {
          throw new Error(
            "Backend signup route not found (404). Redeploy the backend on Vercel.",
          );
        }
        if (res.status >= 400 && res.status < 500) {
          throw new Error(errData.message || "Signup failed");
        }
        if (isDeployedWeb()) {
          throw new Error(
            errData.message || `Server error (${res.status}). Check backend database.`,
          );
        }
      }
    } catch (err) {
      if (isDeployedWeb()) {
        throw err instanceof Error
          ? err
          : new Error("Unable to reach backend server.");
      }
      if (
        err instanceof Error &&
        (err.message.includes("already exists") ||
          err.message.includes("required") ||
          err.message.includes("at least"))
      ) {
        throw err;
      }
    }

    registerUserCredentials({
      email: normalizedEmail,
      password,
      fullname: trimmedName,
    });
    setUser({ name: trimmedName, email: normalizedEmail });
    setIsAuthenticated(true);
    setProfilePromptDismissed(false);
    setUserAuthenticated(true);
    syncProfileFromAuth({ email: normalizedEmail, fullname: trimmedName });
    saveuserdata(trimmedName, normalizedEmail).catch(() => {});
  };

  const login = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (isDeployedWebWithoutApiUrl()) {
      throw new Error(
        "Backend URL not configured. Set EXPO_PUBLIC_API_URL in Vercel and redeploy.",
      );
    }

    try {
      const res = await apiFetch("/user/login", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      if (res.ok) {
        const data = await res.json();
        const resolvedName =
          data.fullName || data.user?.fullname || normalizedEmail.split("@")[0];
        const resolvedEmail = data.email || data.user?.email || normalizedEmail;
        if (data.token) {
          await saveAuthToken(data.token);
        }
        setUser({ name: resolvedName, email: resolvedEmail });
        setIsAuthenticated(true);
        setProfilePromptDismissed(false);
        setUserAuthenticated(true);
        clearStoreOnLogout();
        resetProfile();
        syncProfileFromAuth({
          email: resolvedEmail,
          fullname: resolvedName,
          phone: data.user?.phone,
          gender: data.user?.gender,
        });
        saveuserdata(resolvedName, resolvedEmail).catch(() => {});
        hydrateProfileFromBackend().catch(() => {});
        hydrateStoreFromBackend().catch(() => {});
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 404 && !errData.message) {
          throw new Error(
            "Backend login route not found (404). Redeploy the backend on Vercel.",
          );
        }
        if (res.status === 401 || res.status === 404) {
          throw new Error(errData.message || "Invalid email or password");
        }
        if (isDeployedWeb()) {
          throw new Error(
            errData.message || `Server error (${res.status}). Check backend database.`,
          );
        }
      }
    } catch (err) {
      if (isDeployedWeb()) {
        throw err instanceof Error
          ? err
          : new Error("Unable to reach backend server.");
      }
      if (
        err instanceof Error &&
        (err.message.includes("Invalid") ||
          err.message.includes("Incorrect") ||
          err.message.includes("not found"))
      ) {
        throw err;
      }
    }

    const matched = verifyUserCredentials(normalizedEmail, password);
    if (!matched) {
      throw new Error("Invalid email or password");
    }
    const resolvedName = matched.fullname || normalizedEmail.split("@")[0];
    setUser({ name: resolvedName, email: matched.email });
    setIsAuthenticated(true);
    setProfilePromptDismissed(false);
    setUserAuthenticated(true);
    syncProfileFromAuth({
      email: matched.email,
      fullname: matched.fullname,
      phone: matched.phone,
      gender: matched.gender,
    });
    saveuserdata(resolvedName, matched.email).catch(() => {});
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setProfilePromptDismissed(false);
    setUserAuthenticated(false);
    clearStoreOnLogout();
    resetProfile();
    clearuserdata().catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        profilePromptDismissed,
        dismissProfilePrompt,
        signin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
