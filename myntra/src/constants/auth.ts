import type { GenderOption } from "@/types/profile";
import { Platform } from "react-native";

const AUTH_STORAGE_KEY = "myntra_is_authenticated";
const USERS_STORAGE_KEY = "myntra_registered_users_v1";

export interface RegisteredUser {
  email: string;
  password: string;
  fullname?: string;
  phone?: string;
  gender?: GenderOption;
}

export const DEMO_USER: RegisteredUser = {
  email: "sahith@myntra.com",
  password: "Myntra@123",
  fullname: "Miriyala Moni Sahith",
  phone: "9876543210",
  gender: "Male",
};

declare global {
  var isAuthenticated: boolean | undefined;
  var __myntraRegisteredUsers: RegisteredUser[] | undefined;
}

function loadUsers(): RegisteredUser[] {
  if (globalThis.__myntraRegisteredUsers) {
    return globalThis.__myntraRegisteredUsers;
  }
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RegisteredUser[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          globalThis.__myntraRegisteredUsers = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  globalThis.__myntraRegisteredUsers = [DEMO_USER];
  return globalThis.__myntraRegisteredUsers;
}

function saveUsers(users: RegisteredUser[]) {
  globalThis.__myntraRegisteredUsers = users;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // ignore storage errors
    }
  }
}

export function registerUserCredentials(user: RegisteredUser): void {
  const normalizedEmail = user.email.trim().toLowerCase();
  const current = loadUsers().filter(
    (u) => u.email.trim().toLowerCase() !== normalizedEmail,
  );
  saveUsers([
    ...current,
    {
      email: normalizedEmail,
      password: user.password,
      fullname: user.fullname?.trim(),
      phone: user.phone?.trim(),
      gender: user.gender,
    },
  ]);
}

export function updateRegisteredUserName(
  email: string,
  fullname: string,
): void {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const updated = users.map((u) =>
    u.email.trim().toLowerCase() === normalizedEmail
      ? { ...u, fullname: fullname.trim() }
      : u,
  );
  saveUsers(updated);
}

export function updateRegisteredUserEmail(
  oldEmail: string,
  newEmail: string,
): void {
  const oldNorm = oldEmail.trim().toLowerCase();
  const newNorm = newEmail.trim().toLowerCase();
  if (!newNorm || oldNorm === newNorm) return;
  const users = loadUsers();
  const updated = users.map((u) =>
    u.email.trim().toLowerCase() === oldNorm ? { ...u, email: newNorm } : u,
  );
  saveUsers(updated);
}

export function verifyUserCredentials(
  email: string,
  password: string,
): RegisteredUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const existing = users.find(
    (u) => u.email.trim().toLowerCase() === normalizedEmail,
  );
  if (!existing) {
    // Allow logging in with any new valid email/password for now,
    // and lock in those credentials for future logins.
    const created: RegisteredUser = {
      email: normalizedEmail,
      password,
    };
    saveUsers([...users, created]);
    return created;
  }
  return existing.password === password ? existing : null;
}

export function isUserAuthenticated(): boolean {
  if (globalThis.isAuthenticated) {
    return true;
  }
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      if (window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "true") {
        globalThis.isAuthenticated = true;
        return true;
      }
    } catch {
      // ignore storage errors
    }
  }
  return false;
}

export function setUserAuthenticated(value: boolean): void {
  globalThis.isAuthenticated = value;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      if (value) {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      } else {
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}
