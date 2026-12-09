export type GenderOption =
  "Male" | "Female" | "Non-Binary" | "Prefer not to say";

export interface ProfileSizeDetails {
  topwear: string;
  bottomwear: string;
  footwear: string;
}

export interface ProfilePreferences {
  stylePreference: string;
  notifications: boolean;
  emailUpdates: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  gender: GenderOption | "";
  dateOfBirth: string;
  sizes: ProfileSizeDetails;
  preferences: ProfilePreferences;
}

export type EditFieldType =
  | "name"
  | "email"
  | "phone"
  | "gender"
  | "dateOfBirth"
  | "sizes"
  | "preferences";

export type InfoSheetType =
  | "orders"
  | "coupons"
  | "prizes"
  | "giftCards"
  | "payments"
  | "manageAccount"
  | "address"
  | "helpCentre"
  | "settings"
  | "legal";
