import type {
  EditFieldType,
  GenderOption,
  ProfilePreferences,
  ProfileSizeDetails,
  UserProfile,
} from "@/types/profile";
import { X } from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const GENDER_OPTIONS: GenderOption[] = [
  "Male",
  "Female",
  "Non-Binary",
  "Prefer not to say",
];

const TOPWEAR_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const BOTTOMWEAR_SIZES = ["28", "30", "32", "34", "36", "38"];
const FOOTWEAR_SIZES = ["6", "7", "8", "9", "10", "11"];
const STYLE_OPTIONS = [
  "Casual & Streetwear",
  "Formal & Workwear",
  "Ethnic & Festive",
  "Active & Athleisure",
];

interface EditFieldModalProps {
  visible: boolean;
  field: EditFieldType | null;
  profile: UserProfile;
  onClose: () => void;
  onSaveName: (name: string) => void;
  onSaveEmail: (email: string) => void;
  onSavePhone: (phone: string) => void;
  onSaveGender: (gender: GenderOption) => void;
  onSaveDob: (dob: string) => void;
  onSaveSizes: (sizes: ProfileSizeDetails) => void;
  onSavePreferences: (prefs: ProfilePreferences) => void;
}

export function EditFieldModal({
  visible,
  field,
  profile,
  onClose,
  onSaveName,
  onSaveEmail,
  onSavePhone,
  onSaveGender,
  onSaveDob,
  onSaveSizes,
  onSavePreferences,
}: EditFieldModalProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [genderInput, setGenderInput] = useState<GenderOption>(
    profile.gender || "Male",
  );
  const [dobInput, setDobInput] = useState(profile.dateOfBirth);
  const [sizesInput, setSizesInput] = useState<ProfileSizeDetails>(
    profile.sizes,
  );
  const [prefsInput, setPrefsInput] = useState<ProfilePreferences>(
    profile.preferences,
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  const titleMap: Record<EditFieldType, string> = {
    name: "Edit Name",
    email: "Edit Email",
    phone: "Edit Phone Number",
    gender: "Select Gender",
    dateOfBirth: "Edit Date of Birth",
    sizes: "Edit Size Details",
    preferences: "Style & Notification Preferences",
  };

  const handleSave = () => {
    if (!field) return;
    if (field === "name") {
      if (!nameInput.trim()) {
        setErrorText("Name cannot be empty.");
        return;
      }
      onSaveName(nameInput.trim());
    } else if (field === "email") {
      if (!/\S+@\S+\.\S+/.test(emailInput.trim())) {
        setErrorText("Please enter a valid email address.");
        return;
      }
      onSaveEmail(emailInput.trim());
    } else if (field === "phone") {
      const digits = phoneInput.replace(/\D/g, "");
      if (digits.length < 10) {
        setErrorText("Please enter a valid 10-digit phone number.");
        return;
      }
      onSavePhone(phoneInput.trim());
    } else if (field === "gender") {
      onSaveGender(genderInput);
    } else if (field === "dateOfBirth") {
      if (!dobInput.trim()) {
        setErrorText("Please enter a valid date of birth.");
        return;
      }
      onSaveDob(dobInput.trim());
    } else if (field === "sizes") {
      onSaveSizes(sizesInput);
    } else if (field === "preferences") {
      onSavePreferences(prefsInput);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {field ? titleMap[field] : ""}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#282C3F" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.sheetBody}
            showsVerticalScrollIndicator={false}
          >
            {field === "name" && (
              <View>
                <Text style={styles.label}>FULL NAME</Text>
                <TextInput
                  value={nameInput}
                  onChangeText={(text) => {
                    setNameInput(text);
                    setErrorText(null);
                  }}
                  placeholder="Enter your full name"
                  placeholderTextColor="#94969F"
                  style={styles.input}
                  autoFocus={Platform.OS !== "web"}
                />
              </View>
            )}

            {field === "email" && (
              <View>
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <TextInput
                  value={emailInput}
                  onChangeText={(text) => {
                    setEmailInput(text);
                    setErrorText(null);
                  }}
                  placeholder="Enter your email"
                  placeholderTextColor="#94969F"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  autoFocus={Platform.OS !== "web"}
                />
              </View>
            )}

            {field === "phone" && (
              <View>
                <Text style={styles.label}>PHONE NUMBER</Text>
                <TextInput
                  value={phoneInput}
                  onChangeText={(text) => {
                    setPhoneInput(text);
                    setErrorText(null);
                  }}
                  placeholder="Enter 10-digit phone number"
                  placeholderTextColor="#94969F"
                  keyboardType="phone-pad"
                  style={styles.input}
                  autoFocus={Platform.OS !== "web"}
                />
              </View>
            )}

            {field === "gender" && (
              <View style={styles.optionList}>
                {GENDER_OPTIONS.map((option) => {
                  const selected = genderInput === option;
                  return (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionRow,
                        selected && styles.optionRowSelected,
                      ]}
                      onPress={() => setGenderInput(option)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selected && styles.optionTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                      <View
                        style={[styles.radio, selected && styles.radioSelected]}
                      >
                        {selected && <View style={styles.radioDot} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {field === "dateOfBirth" && (
              <View>
                <Text style={styles.label}>DATE OF BIRTH (DD MMM YYYY)</Text>
                <TextInput
                  value={dobInput}
                  onChangeText={(text) => {
                    setDobInput(text);
                    setErrorText(null);
                  }}
                  placeholder="e.g. 11 Sep 2006"
                  placeholderTextColor="#94969F"
                  style={styles.input}
                />
              </View>
            )}

            {field === "sizes" && (
              <View style={styles.sizesSection}>
                <Text style={styles.label}>TOPWEAR / SHIRT SIZE</Text>
                <View style={styles.chipGrid}>
                  {TOPWEAR_SIZES.map((s) => {
                    const active = sizesInput.topwear === s;
                    return (
                      <TouchableOpacity
                        key={s}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() =>
                          setSizesInput((prev) => ({ ...prev, topwear: s }))
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {s}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[styles.label, styles.labelSpacing]}>
                  BOTTOMWEAR / WAIST
                </Text>
                <View style={styles.chipGrid}>
                  {BOTTOMWEAR_SIZES.map((s) => {
                    const active = sizesInput.bottomwear === s;
                    return (
                      <TouchableOpacity
                        key={s}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() =>
                          setSizesInput((prev) => ({ ...prev, bottomwear: s }))
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {s}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[styles.label, styles.labelSpacing]}>
                  FOOTWEAR / SHOE (UK)
                </Text>
                <View style={styles.chipGrid}>
                  {FOOTWEAR_SIZES.map((s) => {
                    const active = sizesInput.footwear === s;
                    return (
                      <TouchableOpacity
                        key={s}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() =>
                          setSizesInput((prev) => ({ ...prev, footwear: s }))
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {s}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {field === "preferences" && (
              <View>
                <Text style={styles.label}>STYLE PREFERENCE</Text>
                <View style={styles.optionList}>
                  {STYLE_OPTIONS.map((styleOpt) => {
                    const selected = prefsInput.stylePreference === styleOpt;
                    return (
                      <TouchableOpacity
                        key={styleOpt}
                        style={[
                          styles.optionRow,
                          selected && styles.optionRowSelected,
                        ]}
                        onPress={() =>
                          setPrefsInput((prev) => ({
                            ...prev,
                            stylePreference: styleOpt,
                          }))
                        }
                      >
                        <Text
                          style={[
                            styles.optionText,
                            selected && styles.optionTextSelected,
                          ]}
                        >
                          {styleOpt}
                        </Text>
                        <View
                          style={[
                            styles.radio,
                            selected && styles.radioSelected,
                          ]}
                        >
                          {selected && <View style={styles.radioDot} />}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Order & Offer Alerts</Text>
                  <Switch
                    value={prefsInput.notifications}
                    onValueChange={(val) =>
                      setPrefsInput((prev) => ({ ...prev, notifications: val }))
                    }
                    trackColor={{ false: "#D4D5D9", true: "#FF9EB5" }}
                    thumbColor={
                      prefsInput.notifications ? "#FF3F6C" : "#f4f3f4"
                    }
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Email Style Digest</Text>
                  <Switch
                    value={prefsInput.emailUpdates}
                    onValueChange={(val) =>
                      setPrefsInput((prev) => ({ ...prev, emailUpdates: val }))
                    }
                    trackColor={{ false: "#D4D5D9", true: "#FF9EB5" }}
                    thumbColor={prefsInput.emailUpdates ? "#FF3F6C" : "#f4f3f4"}
                  />
                </View>
              </View>
            )}

            {errorText && <Text style={styles.errorText}>{errorText}</Text>}
          </ScrollView>

          <View style={styles.sheetFooter}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface DeleteConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  visible,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.centerBackdrop}>
        <View style={styles.dialogCard}>
          <Text style={styles.dialogTitle}>Delete Profile?</Text>
          <Text style={styles.dialogMessage}>
            This will clear your saved profile details and sign you out of your
            account. Are you sure you want to continue?
          </Text>
          <View style={styles.dialogActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>KEEP PROFILE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={onConfirm}>
              <Text style={styles.saveButtonText}>DELETE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  centerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "82%",
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingBottom: Platform.OS === "ios" ? 28 : 18,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F2",
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#282C3F",
  },
  closeBtn: {
    padding: 4,
  },
  sheetBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7E818C",
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  labelSpacing: {
    marginTop: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D4D5D9",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#282C3F",
    backgroundColor: "#FFFFFF",
  },
  optionList: {
    gap: 10,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  optionRowSelected: {
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  optionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#282C3F",
  },
  optionTextSelected: {
    fontWeight: "700",
    color: "#FF3F6C",
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#94969F",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#FF3F6C",
  },
  radioDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FF3F6C",
  },
  sizesSection: {
    paddingBottom: 8,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    minWidth: 48,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D4D5D9",
    alignItems: "center",
  },
  chipActive: {
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#282C3F",
  },
  chipTextActive: {
    color: "#FF3F6C",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F4F4F5",
  },
  switchLabel: {
    fontSize: 14,
    color: "#282C3F",
    fontWeight: "500",
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: "#DC2626",
  },
  sheetFooter: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D4D5D9",
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#282C3F",
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#FF3F6C",
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  dialogCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    width: "100%",
    maxWidth: 400,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#282C3F",
  },
  dialogMessage: {
    fontSize: 14,
    color: "#7E818C",
    marginTop: 8,
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
});
