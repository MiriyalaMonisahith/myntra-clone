import {
  updateRegisteredUserEmail,
  updateRegisteredUserName,
} from "@/constants/auth";
import type {
  GenderOption,
  ProfilePreferences,
  ProfileSizeDetails,
  UserProfile,
} from "@/types/profile";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { apiFetch } from "../../utils/api";
import { getAuthToken } from "../../utils/storage";

const PROFILE_STORAGE_KEY = "myntra_user_profile_v1";

export const DEFAULT_PROFILE: UserProfile = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  sizes: {
    topwear: "",
    bottomwear: "",
    footwear: "",
  },
  preferences: {
    stylePreference: "",
    notifications: true,
    emailUpdates: true,
  },
};

export function getMissingProfileFields(profile: UserProfile): string[] {
  const missing: string[] = [];
  if (!profile.name.trim()) missing.push("Name");
  if (!profile.email.trim()) missing.push("Email");
  if (!profile.phone.trim()) missing.push("Phone Number");
  if (!profile.gender.trim()) missing.push("Gender");
  if (!profile.dateOfBirth.trim()) missing.push("Date of Birth");
  if (
    !profile.sizes.topwear.trim() ||
    !profile.sizes.bottomwear.trim() ||
    !profile.sizes.footwear.trim()
  ) {
    missing.push("Size Details");
  }
  return missing;
}

export function isProfileComplete(profile: UserProfile): boolean {
  return getMissingProfileFields(profile).length === 0;
}

declare global {
  var __myntraProfileState: UserProfile | undefined;
}

function loadInitialProfile(): UserProfile {
  if (globalThis.__myntraProfileState) {
    return globalThis.__myntraProfileState;
  }
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProfile>;
        const merged: UserProfile = {
          ...DEFAULT_PROFILE,
          ...parsed,
          sizes: {
            ...DEFAULT_PROFILE.sizes,
            ...(parsed.sizes ?? {}),
          },
          preferences: {
            ...DEFAULT_PROFILE.preferences,
            ...(parsed.preferences ?? {}),
          },
        };
        globalThis.__myntraProfileState = merged;
        return merged;
      }
    } catch {
      // ignore storage read errors
    }
  }
  globalThis.__myntraProfileState = {
    ...DEFAULT_PROFILE,
    sizes: { ...DEFAULT_PROFILE.sizes },
    preferences: { ...DEFAULT_PROFILE.preferences },
  };
  return globalThis.__myntraProfileState;
}

let profileState: UserProfile = loadInitialProfile();
const listeners = new Set<() => void>();

function persistProfile(next: UserProfile) {
  globalThis.__myntraProfileState = next;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage write errors
    }
  }
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function syncProfilePatchToBackend(payload: Record<string, unknown>) {
  try {
    const token = await getAuthToken();
    if (!token) return;
    await apiFetch("/api/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  } catch {
    // keep optimistic local state
  }
}

export async function hydrateProfileFromBackend(): Promise<void> {
  try {
    const token = await getAuthToken();
    if (!token) return;
    const res = await apiFetch("/api/profile");
    if (!res.ok) return;
    const data = await res.json();
    profileState = {
      ...profileState,
      name: data.fullname || profileState.name,
      email: data.email || profileState.email,
      phone: data.phone !== undefined ? data.phone : profileState.phone,
      gender: data.gender || profileState.gender,
      dateOfBirth: data.dateOfBirth || profileState.dateOfBirth,
      sizes: {
        ...profileState.sizes,
        ...(data.sizes ?? {}),
      },
      preferences: {
        ...profileState.preferences,
        ...(data.preferences ?? {}),
      },
    };
    persistProfile(profileState);
    emitChange();
  } catch {
    // ignore network errors
  }
}

export function useUserProfile(): UserProfile {
  return useSyncExternalStore(
    subscribe,
    () => profileState,
    () => profileState,
  );
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function updateProfileName(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  profileState = { ...profileState, name: trimmed };
  updateRegisteredUserName(profileState.email, trimmed);
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ fullname: trimmed });
}

export function updateProfileEmail(email: string) {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return;
  updateRegisteredUserEmail(profileState.email, trimmed);
  profileState = { ...profileState, email: trimmed };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ email: trimmed });
}

export function updateProfilePhone(phone: string) {
  const trimmed = phone.trim();
  if (!trimmed) return;
  profileState = { ...profileState, phone: trimmed };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ phone: trimmed });
}

export function syncProfileFromAuth(params: {
  email: string;
  fullname?: string;
  phone?: string;
  gender?: GenderOption;
}) {
  const normalizedEmail = params.email.trim().toLowerCase();
  const nextName = params.fullname?.trim() || normalizedEmail.split("@")[0];
  const isDifferentUser =
    profileState.email &&
    profileState.email.trim().toLowerCase() !== normalizedEmail;
  const baseProfile: UserProfile = isDifferentUser
    ? {
        ...DEFAULT_PROFILE,
        sizes: { ...DEFAULT_PROFILE.sizes },
        preferences: { ...DEFAULT_PROFILE.preferences },
      }
    : profileState;

  profileState = {
    ...baseProfile,
    email: normalizedEmail,
    name: nextName,
    phone: params.phone !== undefined ? params.phone.trim() : "",
    gender: params.gender ?? "",
  };
  persistProfile(profileState);
  emitChange();
}

export function updateProfileGender(gender: GenderOption) {
  profileState = { ...profileState, gender };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ gender });
}

export function updateProfileDob(dateOfBirth: string) {
  const trimmed = dateOfBirth.trim();
  if (!trimmed) return;
  profileState = { ...profileState, dateOfBirth: trimmed };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ dateOfBirth: trimmed });
}

export function updateProfileSizes(sizes: ProfileSizeDetails) {
  profileState = { ...profileState, sizes: { ...sizes } };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ sizes });
}

export function updateProfilePreferences(preferences: ProfilePreferences) {
  profileState = { ...profileState, preferences: { ...preferences } };
  persistProfile(profileState);
  emitChange();
  syncProfilePatchToBackend({ preferences });
}

export function resetProfile(options?: { clearRemote?: boolean }) {
  profileState = {
    ...DEFAULT_PROFILE,
    sizes: { ...DEFAULT_PROFILE.sizes },
    preferences: { ...DEFAULT_PROFILE.preferences },
  };
  globalThis.__myntraProfileState = profileState;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignore storage remove errors
    }
  }
  emitChange();
  if (options?.clearRemote) {
    getAuthToken()
      .then((token) => {
        if (token) {
          return apiFetch("/api/profile", { method: "DELETE" });
        }
        return undefined;
      })
      .catch(() => {});
  }
}
