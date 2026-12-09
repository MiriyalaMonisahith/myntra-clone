import { ProfileInfoSheet } from "@/components/profile/ProfileInfoSheet";
import { isUserAuthenticated } from "@/constants/auth";
import { useOrders, useWishlistItems } from "@/constants/store";
import { getInitials, useUserProfile } from "@/services/profileService";
import type { InfoSheetType } from "@/types/profile";
import { useRouter } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import {
  ArrowLeft,
  Award,
  ChevronRight,
  CreditCard,
  FileText,
  Gift,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Settings,
  Ticket,
  UserCog,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const router = useRouter();
  const { isAuthenticated: ctxAuthenticated, logout } = useAuth();
  const profile = useUserProfile();
  const wishlistItems = useWishlistItems();
  const orders = useOrders();
  const [activeSheet, setActiveSheet] = useState<InfoSheetType | null>(null);
  const authenticated = ctxAuthenticated || isUserAuthenticated();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push("/(tabs)");
    }
  };

  const handleLogout = () => {
    logout();
    router.replace("/(auth)/login");
  };

  if (!authenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backButton}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={22} color="#282C3F" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Profile</Text>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarText}>MS</Text>
          </View>
          <Text style={styles.emptyTitle}>Log in to view your profile</Text>
          <Text style={styles.emptySubtitle}>
            Manage your orders, wishlist, rewards, and preferences in one place.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.primaryButtonText}>LOGIN</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={22} color="#282C3F" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrapper}>
          {/* Hero Profile Centerpiece */}
          <View style={styles.heroCard}>
            <View style={styles.avatarBadge}>
              <Text style={styles.avatarText}>{getInitials(profile.name)}</Text>
            </View>
            <Text style={styles.heroName}>{profile.name}</Text>
          </View>

          {/* Separate Preferences Box with spacing */}
          <TouchableOpacity
            style={styles.preferencesBox}
            onPress={() => router.push("/edit-profile")}
            activeOpacity={0.75}
          >
            <View style={styles.preferencesContent}>
              <Text style={styles.preferencesText}>
                {profile.name} • Preferences
              </Text>
              <Text style={styles.preferencesSubtext}>
                Edit profile, sizes & style preferences
              </Text>
            </View>
            <ChevronRight size={18} color="#FF3F6C" />
          </TouchableOpacity>

          {/* Section 1: Orders & Wishlist */}
          <View style={styles.sectionBox}>
            <View style={styles.quickGrid}>
              <TouchableOpacity
                style={styles.quickCard}
                onPress={() => router.push("/orders")}
                activeOpacity={0.75}
              >
                <View style={styles.quickIconWrap}>
                  <Package size={20} color="#282C3F" />
                </View>
                <Text style={styles.quickTitle}>My Orders</Text>
                <Text style={styles.quickSubtitle}>
                  {orders.length} {orders.length === 1 ? "order" : "orders"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickCard}
                onPress={() => router.push("/(tabs)/Wishlist")}
                activeOpacity={0.75}
              >
                <View style={styles.quickIconWrap}>
                  <Heart size={20} color="#FF3F6C" />
                </View>
                <Text style={styles.quickTitle}>Wishlist</Text>
                <Text style={styles.quickSubtitle}>
                  {wishlistItems.length}{" "}
                  {wishlistItems.length === 1 ? "item" : "items"} saved
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section 2: Rewards, Coupons & Gift Cards */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Rewards & Coupons</Text>
            <View style={styles.miniBoxRow}>
              <TouchableOpacity
                style={styles.miniBox}
                onPress={() => setActiveSheet("coupons")}
                activeOpacity={0.75}
              >
                <View style={styles.miniIconBadge}>
                  <Ticket size={18} color="#FF3F6C" />
                </View>
                <View style={styles.miniTextGroup}>
                  <Text style={styles.miniTitle}>Coupons</Text>
                  <Text style={styles.miniSubtitle}>3 available</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.miniBox}
                onPress={() => setActiveSheet("prizes")}
                activeOpacity={0.75}
              >
                <View style={styles.miniIconBadge}>
                  <Award size={18} color="#D97706" />
                </View>
                <View style={styles.miniTextGroup}>
                  <Text style={styles.miniTitle}>My Prizes</Text>
                  <Text style={styles.miniSubtitle}>₹400 won</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("giftCards")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <Gift size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Gift Cards</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>
          </View>

          {/* Section 3: Account & Payments */}
          <View style={styles.sectionCard}>
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("payments")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <CreditCard size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Payments & Currencies</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("manageAccount")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <UserCog size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Manage Account</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("address")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <MapPin size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Address</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>
          </View>

          {/* Section 4: Support & Legal */}
          <View style={styles.sectionCard}>
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("helpCentre")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <HelpCircle size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Help Centre</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("settings")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <Settings size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Settings</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setActiveSheet("legal")}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <FileText size={19} color="#282C3F" />
                <Text style={styles.menuTitle}>Legal & Policies</Text>
              </View>
              <ChevronRight size={18} color="#7E818C" />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              activeOpacity={0.75}
            >
              <LogOut size={18} color="#FF3F6C" />
              <Text style={styles.logoutText}>LOG OUT</Text>
            </TouchableOpacity>
            <Text style={styles.versionText}>APP VERSION 4.2612.0</Text>
          </View>
        </View>
      </ScrollView>

      <ProfileInfoSheet
        sheet={activeSheet}
        profile={profile}
        onClose={() => setActiveSheet(null)}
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
    paddingVertical: 14,
    paddingBottom: 32,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 14,
    gap: 12,
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  avatarBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FFF0F4",
    borderWidth: 1.5,
    borderColor: "#FF3F6C",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FF3F6C",
    letterSpacing: 0.5,
  },
  heroName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#282C3F",
    textAlign: "center",
  },
  preferencesBox: {
    marginTop: 6,
    marginBottom: 4,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: "#EAEAEC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preferencesContent: {
    flex: 1,
    paddingRight: 10,
  },
  preferencesText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FF3F6C",
  },
  preferencesSubtext: {
    fontSize: 12,
    color: "#7E818C",
    marginTop: 2,
  },
  sectionBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  quickGrid: {
    flexDirection: "row",
    gap: 10,
  },
  quickCard: {
    flex: 1,
    backgroundColor: "#F9F9FB",
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  quickIconWrap: {
    marginBottom: 8,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#282C3F",
  },
  quickSubtitle: {
    fontSize: 12,
    color: "#7E818C",
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#282C3F",
    paddingTop: 10,
    paddingBottom: 12,
  },
  miniBoxRow: {
    flexDirection: "row",
    gap: 10,
    paddingBottom: 14,
  },
  miniBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F9F9FB",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  miniIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  miniTextGroup: {
    flex: 1,
  },
  miniTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#282C3F",
  },
  miniSubtitle: {
    fontSize: 11,
    color: "#7E818C",
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F2",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#282C3F",
  },
  footer: {
    marginTop: 8,
    alignItems: "center",
  },
  logoutButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#FF3F6C",
    paddingVertical: 13,
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FF3F6C",
    letterSpacing: 0.6,
  },
  versionText: {
    marginTop: 14,
    fontSize: 11,
    color: "#7E818C",
    letterSpacing: 0.5,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#7E818C",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: "#FF3F6C",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
