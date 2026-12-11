import { isUserAuthenticated } from "@/constants/auth";
import { useBagItems, useWishlistItems } from "@/constants/store";
import {
  getMissingProfileFields,
  isProfileComplete,
  useUserProfile,
} from "@/services/profileService";
import { Redirect, Tabs, useRouter } from "expo-router";
import {
  Heart,
  Home,
  Search,
  ShoppingBag,
  User,
  UserCheck,
} from "lucide-react-native";
import React from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";

export default function TabLayout() {
  const router = useRouter();
  const profile = useUserProfile();
  const bagItems = useBagItems();
  const wishlistItems = useWishlistItems();
  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;
  const { isAuthenticated, profilePromptDismissed, dismissProfilePrompt } =
    useAuth();

  if (!isAuthenticated && !isUserAuthenticated()) {
    return <Redirect href="/(auth)/login" />;
  }

  const missingFields = getMissingProfileFields(profile);
  const showProfilePrompt =
    (isAuthenticated || isUserAuthenticated()) &&
    !profilePromptDismissed &&
    !isProfileComplete(profile);

  const handleCompleteNow = () => {
    dismissProfilePrompt();
    router.push("/edit-profile");
  };

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#ff3f6c",
          tabBarInactiveTintColor: "#3e3e3e",
          headerShown: false,
          tabBarStyle: Platform.select({
            ios: {
              // Use a transparent background on iOS to show the blur effect
              position: "absolute",
            },
            default: {},
          }),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="categories"
          options={{
            title: "Categories",
            tabBarIcon: ({ color, size }) => (
              <Search size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="Wishlist"
          options={{
            title: "Wishlist",
            tabBarBadge: wishlistCount > 0 ? wishlistCount : undefined,
            tabBarBadgeStyle: {
              backgroundColor: "#ff3f6c",
              color: "#ffffff",
              fontSize: 11,
            },
            tabBarIcon: ({ color, size }) => (
              <Heart size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="Bag"
          options={{
            title: "Bag",
            tabBarBadge: bagCount > 0 ? bagCount : undefined,
            tabBarBadgeStyle: {
              backgroundColor: "#ff3f6c",
              color: "#ffffff",
              fontSize: 11,
            },
            tabBarIcon: ({ color, size }) => (
              <ShoppingBag size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="Profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
          }}
        />
      </Tabs>

      <Modal
        visible={showProfilePrompt}
        transparent
        animationType="fade"
        onRequestClose={dismissProfilePrompt}
      >
        <View style={styles.backdrop}>
          <View style={styles.popupCard}>
            <View style={styles.iconCircle}>
              <UserCheck size={28} color="#FF3F6C" />
            </View>
            <Text style={styles.popupTitle}>Complete Your Profile</Text>
            <Text style={styles.popupBody}>
              Please finish adding your missing details:{" "}
              <Text style={styles.missingList}>{missingFields.join(", ")}</Text>
              .
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleCompleteNow}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>FINISH PROFILE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.laterBtn}
              onPress={dismissProfilePrompt}
              activeOpacity={0.75}
            >
              <Text style={styles.laterBtnText}>Later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  popupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 22,
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
    textAlign: "center",
  },
  popupBody: {
    fontSize: 13,
    color: "#535766",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
    lineHeight: 20,
  },
  missingList: {
    fontWeight: "700",
    color: "#282C3F",
  },
  primaryBtn: {
    width: "100%",
    backgroundColor: "#FF3F6C",
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  laterBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  laterBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7E818C",
  },
});
