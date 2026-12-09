import type { InfoSheetType, UserProfile } from "@/types/profile";
import { CheckCircle2, Copy, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ProfileInfoSheetProps {
  sheet: InfoSheetType | null;
  profile: UserProfile;
  onClose: () => void;
}

const SHEET_TITLES: Record<InfoSheetType, string> = {
  orders: "My Orders",
  coupons: "Available Coupons",
  prizes: "My Prizes",
  giftCards: "Myntra Gift Cards",
  payments: "Payments & Currencies",
  manageAccount: "Manage Account",
  address: "Saved Addresses",
  helpCentre: "Help Centre",
  settings: "App Settings",
  legal: "Legal & Policies",
};

export function ProfileInfoSheet({
  sheet,
  profile,
  onClose,
}: ProfileInfoSheetProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!sheet) return null;

  const handleCopy = (code: string) => {
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <Modal
      visible={Boolean(sheet)}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{SHEET_TITLES[sheet]}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={20} color="#282C3F" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {sheet === "orders" && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.badgeDelivered}>DELIVERED</Text>
                    <Text style={styles.muted}>Order #MYN-48219</Text>
                  </View>
                  <Text style={styles.cardTitle}>
                    Roadster Casual White T-Shirt (Size {profile.sizes.topwear})
                  </Text>
                  <Text style={styles.muted}>
                    Delivered on 28 Nov 2026 • ₹499
                  </Text>
                </View>
                <View style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.badgeTransit}>IN TRANSIT</Text>
                    <Text style={styles.muted}>Order #MYN-49102</Text>
                  </View>
                  <Text style={styles.cardTitle}>
                    Nike Classic Sneakers (UK {profile.sizes.footwear})
                  </Text>
                  <Text style={styles.muted}>
                    Arriving by 06 Dec 2026 • ₹3,499
                  </Text>
                </View>
              </View>
            )}

            {sheet === "coupons" && (
              <View style={styles.stack}>
                {[
                  {
                    code: "MYNTRA300",
                    desc: "Flat ₹300 OFF on orders above ₹1,499",
                  },
                  {
                    code: "STYLE20",
                    desc: "Extra 20% OFF on Footwear & Streetwear",
                  },
                  {
                    code: "FIRSTBUY",
                    desc: "Free Express Delivery + ₹150 cashback",
                  },
                ].map((coupon) => (
                  <View key={coupon.code} style={styles.card}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.couponCode}>{coupon.code}</Text>
                      <TouchableOpacity
                        style={styles.copyBtn}
                        onPress={() => handleCopy(coupon.code)}
                      >
                        {copiedCode === coupon.code ? (
                          <CheckCircle2 size={14} color="#16A34A" />
                        ) : (
                          <Copy size={14} color="#FF3F6C" />
                        )}
                        <Text
                          style={[
                            styles.copyText,
                            copiedCode === coupon.code && styles.copiedText,
                          ]}
                        >
                          {copiedCode === coupon.code ? "COPIED" : "COPY"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.muted}>{coupon.desc}</Text>
                  </View>
                ))}
              </View>
            )}

            {sheet === "prizes" && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>₹250 SuperCoins Cashback</Text>
                  <Text style={styles.muted}>
                    Unlocked via Myntra Insider • Valid till 31 Dec 2026
                  </Text>
                </View>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>₹150 Scratch Card Reward</Text>
                  <Text style={styles.muted}>
                    Auto-applied on your next bag checkout
                  </Text>
                </View>
              </View>
            )}

            {sheet === "giftCards" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Available Balance: ₹1,000</Text>
                <Text style={styles.muted}>
                  Myntra E-Gift Card linked to {profile.name}. Use it directly
                  at checkout.
                </Text>
              </View>
            )}

            {sheet === "payments" && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>
                    Default Currency: INR (₹)
                  </Text>
                  <Text style={styles.muted}>UPI • Cards • NetBanking • COD</Text>
                </View>
              </View>
            )}

            {sheet === "manageAccount" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {profile.name || "Not set"}
                </Text>
                <Text style={styles.muted}>
                  Email: {profile.email || "Not set"} • Phone:{" "}
                  {profile.phone || "Not set"}
                </Text>
                <Text style={styles.muted}>
                  Gender: {profile.gender || "Not set"} • DOB:{" "}
                  {profile.dateOfBirth || "Not set"}
                </Text>
                <Text style={[styles.muted, styles.mt8]}>
                  Account Status: Active & Verified
                </Text>
              </View>
            )}

            {sheet === "address" && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>No saved addresses yet</Text>
                  <Text style={styles.muted}>
                    Enter your shipping address at Checkout when placing an
                    order.
                  </Text>
                </View>
              </View>
            )}

            {sheet === "helpCentre" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>24x7 Customer Support</Text>
                <Text style={styles.muted}>
                  Track returns, refunds, and delivery updates anytime. Average
                  response time: under 5 minutes.
                </Text>
              </View>
            )}

            {sheet === "settings" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Notification & Style Sync</Text>
                <Text style={styles.muted}>
                  Order Alerts:{" "}
                  {profile.preferences.notifications ? "Enabled" : "Muted"}
                  {"\n"}Email Digest:{" "}
                  {profile.preferences.emailUpdates ? "Enabled" : "Muted"}
                  {"\n"}Preferred Style: {profile.preferences.stylePreference}
                </Text>
              </View>
            )}

            {sheet === "legal" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Terms & Privacy Policy</Text>
                <Text style={styles.muted}>
                  Your profile data, saved sizes, and preferences are stored
                  securely for personalized shopping and faster checkout.
                </Text>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneButtonText}>CLOSE</Text>
          </TouchableOpacity>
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
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "75%",
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingBottom: Platform.OS === "ios" ? 28 : 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F2",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#282C3F",
  },
  closeButton: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  stack: {
    gap: 12,
  },
  card: {
    backgroundColor: "#F8F8FA",
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#282C3F",
    marginBottom: 4,
  },
  muted: {
    fontSize: 13,
    color: "#7E818C",
    lineHeight: 19,
  },
  mt8: {
    marginTop: 6,
  },
  badgeDelivered: {
    fontSize: 11,
    fontWeight: "700",
    color: "#16A34A",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTransit: {
    fontSize: 11,
    fontWeight: "700",
    color: "#D97706",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  couponCode: {
    fontSize: 14,
    fontWeight: "800",
    color: "#282C3F",
    letterSpacing: 0.6,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  copyText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FF3F6C",
  },
  copiedText: {
    color: "#16A34A",
  },
  doneButton: {
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: "#FF3F6C",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
