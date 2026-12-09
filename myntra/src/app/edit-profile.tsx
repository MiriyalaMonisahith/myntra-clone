import {
  DeleteConfirmModal,
  EditFieldModal,
} from "@/components/profile/EditFieldModal";
import {
  resetProfile,
  updateProfileDob,
  updateProfileEmail,
  updateProfileGender,
  updateProfileName,
  updateProfilePhone,
  updateProfilePreferences,
  updateProfileSizes,
  useUserProfile,
} from "@/services/profileService";
import type { EditFieldType } from "@/types/profile";
import { useRouter } from "expo-router";
import { ArrowLeft, Pencil } from "lucide-react-native";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function EditProfileScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const profile = useUserProfile();
  const [editingField, setEditingField] = useState<EditFieldType | null>(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/Profile");
    }
  };

  const handleConfirmDelete = () => {
    setDeleteDialogVisible(false);
    resetProfile({ clearRemote: true });
    logout();
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Back to My Profile"
          >
            <ArrowLeft size={22} color="#282C3F" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrapper}>
          {/* Basic Details Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>BASIC DETAILS</Text>

            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => setEditingField("name")}
              activeOpacity={0.7}
            >
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Name</Text>
                <Text style={styles.detailValue}>
                  {profile.name || "Not set"}
                </Text>
              </View>
              <Pencil size={17} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => setEditingField("email")}
              activeOpacity={0.7}
            >
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Email</Text>
                <Text style={styles.detailValue}>
                  {profile.email || "Not set"}
                </Text>
              </View>
              <Pencil size={17} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => setEditingField("phone")}
              activeOpacity={0.7}
            >
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Phone Number</Text>
                <Text style={styles.detailValue}>
                  {profile.phone || "Not set"}
                </Text>
              </View>
              <Pencil size={17} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => setEditingField("gender")}
              activeOpacity={0.7}
            >
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Gender</Text>
                <Text style={styles.detailValue}>
                  {profile.gender || "Not set"}
                </Text>
              </View>
              <Pencil size={17} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => setEditingField("dateOfBirth")}
              activeOpacity={0.7}
            >
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Date of Birth</Text>
                <Text style={styles.detailValue}>
                  {profile.dateOfBirth || "Not set"}
                </Text>
              </View>
              <Pencil size={17} color="#7E818C" />
            </TouchableOpacity>
          </View>

          {/* Size Details Card */}
          <View style={styles.card}>
            <View style={styles.sizeHeaderRow}>
              <Text style={styles.cardHeading}>SIZE DETAILS</Text>
              <TouchableOpacity
                onPress={() => setEditingField("sizes")}
                style={styles.sizeEditIcon}
                accessibilityLabel="Edit size details"
              >
                <Pencil size={17} color="#7E818C" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.sizeSummaryGrid}
              onPress={() => setEditingField("sizes")}
              activeOpacity={0.75}
            >
              <View style={styles.sizePill}>
                <Text style={styles.sizePillLabel}>Topwear / Shirt</Text>
                <Text style={styles.sizePillValue}>
                  {profile.sizes.topwear || "Not set"}
                </Text>
              </View>
              <View style={styles.sizePill}>
                <Text style={styles.sizePillLabel}>Bottomwear / Waist</Text>
                <Text style={styles.sizePillValue}>
                  {profile.sizes.bottomwear || "Not set"}
                </Text>
              </View>
              <View style={styles.sizePill}>
                <Text style={styles.sizePillLabel}>Footwear / Shoe</Text>
                <Text style={styles.sizePillValue}>
                  {profile.sizes.footwear
                    ? `UK ${profile.sizes.footwear}`
                    : "Not set"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Bottom Small-Text Actions */}
          <View style={styles.bottomActions}>
            <TouchableOpacity
              onPress={() => setEditingField("preferences")}
              activeOpacity={0.7}
              style={styles.subtleActionButton}
            >
              <Text style={styles.subtleActionText}>Preferences</Text>
            </TouchableOpacity>

            <Text style={styles.dotSeparator}>•</Text>

            <TouchableOpacity
              onPress={() => setDeleteDialogVisible(true)}
              activeOpacity={0.7}
              style={styles.subtleActionButton}
            >
              <Text style={styles.deleteActionText}>Delete Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {editingField && (
        <EditFieldModal
          visible
          field={editingField}
          profile={profile}
          onClose={() => setEditingField(null)}
          onSaveName={updateProfileName}
          onSaveEmail={updateProfileEmail}
          onSavePhone={updateProfilePhone}
          onSaveGender={updateProfileGender}
          onSaveDob={updateProfileDob}
          onSaveSizes={updateProfileSizes}
          onSavePreferences={updateProfilePreferences}
        />
      )}

      <DeleteConfirmModal
        visible={deleteDialogVisible}
        onCancel={() => setDeleteDialogVisible(false)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F4F5",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEC",
    paddingTop: Platform.OS === "web" ? 14 : 48,
    paddingBottom: 14,
  },
  headerInner: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 14,
    paddingBottom: 28,
  },
  contentWrapper: {
    flex: 1,
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 14,
    gap: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  cardHeading: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7E818C",
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  detailTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: "#7E818C",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#282C3F",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F2",
  },
  sizeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sizeEditIcon: {
    padding: 4,
  },
  sizeSummaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  sizePill: {
    flex: 1,
    minWidth: 96,
    backgroundColor: "#F9F9FB",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  sizePillLabel: {
    fontSize: 11,
    color: "#7E818C",
    marginBottom: 4,
  },
  sizePillValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#282C3F",
  },
  bottomActions: {
    marginTop: "auto",
    paddingTop: 28,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  subtleActionButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  subtleActionText: {
    fontSize: 12,
    color: "#7E818C",
    fontWeight: "500",
  },
  dotSeparator: {
    fontSize: 12,
    color: "#94969F",
  },
  deleteActionText: {
    fontSize: 12,
    color: "#7E818C",
    fontWeight: "500",
  },
});
