import { isUserAuthenticated } from "@/constants/auth";
import { placeOrder, useBagItems } from "@/constants/store";
import { updateProfilePhone, useUserProfile } from "@/services/profileService";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Banknote,
  Building2,
  CreditCard,
  Gift,
  MapPin,
  Receipt,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type PaymentType = "Card" | "UPI" | "NetBanking" | "COD";
type DeliverySpeed = "standard" | "express";

const PAYMENT_TYPES: { id: PaymentType; label: string }[] = [
  { id: "Card", label: "Card" },
  { id: "UPI", label: "UPI" },
  { id: "NetBanking", label: "NetBanking" },
  { id: "COD", label: "Cash on Delivery" },
];

const UPI_APPS = ["GPay", "PhonePe", "Paytm"];
const BANKS = ["HDFC", "ICICI", "SBI", "Axis"];

export default function Checkout() {
  const router = useRouter();
  const bagItems = useBagItems();
  const profile = useUserProfile();

  // Shipping Address
  const [fullName, setFullName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");

  // Payment Method
  const [paymentType, setPaymentType] = useState<PaymentType>("Card");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [selectedUpiApp, setSelectedUpiApp] = useState("GPay");
  const [selectedBank, setSelectedBank] = useState("HDFC");

  // Extra Checkout Features
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>("standard");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [giftWrap, setGiftWrap] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);

  const totalItems = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bagItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingFee = deliverySpeed === "express" ? 79 : 0;
  const giftWrapFee = giftWrap ? 30 : 0;

  let couponDiscount = 0;
  if (appliedCoupon === "MYNTRA300" && subtotal > 0) {
    couponDiscount = Math.min(300, subtotal);
  } else if (appliedCoupon === "STYLE20" && subtotal > 0) {
    couponDiscount = Math.round(subtotal * 0.2);
  }

  const finalTotal = Math.max(
    0,
    subtotal - couponDiscount + shippingFee + giftWrapFee,
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/Bag");
    }
  };

  const handleApplyCoupon = (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponMessage("Enter a coupon code.");
      return;
    }
    if (!codeOverride && appliedCoupon === code) {
      setAppliedCoupon(null);
      setCouponMessage("Coupon removed.");
      return;
    }
    if (code === "MYNTRA300" || code === "STYLE20") {
      setAppliedCoupon(code);
      setCouponInput(code);
      setCouponMessage(`${code} applied!`);
    } else {
      setAppliedCoupon(null);
      setCouponMessage("Invalid code. Try MYNTRA300 or STYLE20.");
    }
  };

  const isCouponApplied = Boolean(
    appliedCoupon && appliedCoupon === couponInput.trim().toUpperCase(),
  );

  const handlePlaceOrder = () => {
    if (!isUserAuthenticated()) {
      router.push("/(auth)/login");
      return;
    }
    if (
      !fullName.trim() ||
      !addressLine1.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !pincode.trim() ||
      !country.trim()
    ) {
      setFormError("Please fill in all required shipping address fields.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      setFormError(
        "A valid 10-digit phone number is required to place an order.",
      );
      return;
    }
    if (
      paymentType === "Card" &&
      (!cardNumber.trim() || !expiry.trim() || !cvv.trim())
    ) {
      setFormError("Please enter your card payment details.");
      return;
    }
    if (paymentType === "UPI" && !upiId.trim()) {
      setFormError("Please enter your UPI ID.");
      return;
    }

    setFormError(null);
    updateProfilePhone(phone.trim());
    const formattedAddress = `${fullName.trim()} (${phone.trim()}), ${addressLine1.trim()}${addressLine2.trim() ? `, ${addressLine2.trim()}` : ""}, ${city.trim()}, ${stateName.trim()} ${pincode.trim()}, ${country.trim()}`;

    let paymentLabel = "Cash on Delivery";
    if (paymentType === "Card") {
      paymentLabel = `Card (${cardNumber.trim().slice(-4)})`;
    } else if (paymentType === "UPI") {
      paymentLabel = `UPI • ${selectedUpiApp} (${upiId.trim()})`;
    } else if (paymentType === "NetBanking") {
      paymentLabel = `NetBanking • ${selectedBank}`;
    }

    placeOrder({
      shippingAddress: formattedAddress,
      paymentMethod: paymentLabel,
    });
    router.push("/orders");
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={22} color="#282C3F" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.contentWrapper}>
          {/* Shipping Address Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MapPin size={19} color="#FF3F6C" />
              <Text style={styles.cardTitle}>Shipping Address</Text>
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                value={fullName}
                onChangeText={(t) => {
                  setFullName(t);
                  setFormError(null);
                }}
                placeholder="Full Name"
                placeholderTextColor="#94969F"
                style={styles.input}
              />

              <TextInput
                value={phone}
                onChangeText={(t) => {
                  setPhone(t);
                  setFormError(null);
                }}
                placeholder="Phone Number (Required for delivery)"
                placeholderTextColor="#94969F"
                keyboardType="phone-pad"
                style={styles.input}
              />

              <TextInput
                value={addressLine1}
                onChangeText={(t) => {
                  setAddressLine1(t);
                  setFormError(null);
                }}
                placeholder="Street Address"
                placeholderTextColor="#94969F"
                style={styles.input}
              />

              <TextInput
                value={addressLine2}
                onChangeText={(t) => {
                  setAddressLine2(t);
                  setFormError(null);
                }}
                placeholder="Apartment, Suite, Unit (Optional)"
                placeholderTextColor="#94969F"
                style={styles.input}
              />

              <View style={styles.rowInputs}>
                <TextInput
                  value={city}
                  onChangeText={(t) => {
                    setCity(t);
                    setFormError(null);
                  }}
                  placeholder="City"
                  placeholderTextColor="#94969F"
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  value={stateName}
                  onChangeText={(t) => {
                    setStateName(t);
                    setFormError(null);
                  }}
                  placeholder="State"
                  placeholderTextColor="#94969F"
                  style={[styles.input, styles.halfInput]}
                />
              </View>

              <View style={styles.rowInputs}>
                <TextInput
                  value={pincode}
                  onChangeText={(t) => {
                    setPincode(t);
                    setFormError(null);
                  }}
                  placeholder="Pincode / ZIP"
                  placeholderTextColor="#94969F"
                  keyboardType="number-pad"
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  value={country}
                  onChangeText={(t) => {
                    setCountry(t);
                    setFormError(null);
                  }}
                  placeholder="Country"
                  placeholderTextColor="#94969F"
                  style={[styles.input, styles.halfInput]}
                />
              </View>
            </View>
          </View>

          {/* Delivery Options & Gift Wrap */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Truck size={19} color="#FF3F6C" />
              <Text style={styles.cardTitle}>Delivery Options</Text>
            </View>

            <View style={styles.deliveryRow}>
              <TouchableOpacity
                style={[
                  styles.deliveryOption,
                  deliverySpeed === "standard" && styles.deliveryOptionActive,
                ]}
                onPress={() => setDeliverySpeed("standard")}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.deliveryTitle,
                    deliverySpeed === "standard" && styles.deliveryTitleActive,
                  ]}
                >
                  Standard • FREE
                </Text>
                <Text style={styles.deliveryEta}>3-5 business days</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliveryOption,
                  deliverySpeed === "express" && styles.deliveryOptionActive,
                ]}
                onPress={() => setDeliverySpeed("express")}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.deliveryTitle,
                    deliverySpeed === "express" && styles.deliveryTitleActive,
                  ]}
                >
                  Express • ₹79
                </Text>
                <Text style={styles.deliveryEta}>Tomorrow</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.giftRow}>
              <View style={styles.giftLeft}>
                <Gift size={17} color="#FF3F6C" />
                <View>
                  <Text style={styles.giftTitle}>Add Gift Wrap (+₹30)</Text>
                  <Text style={styles.giftSub}>
                    Includes Myntra signature gift box
                  </Text>
                </View>
              </View>
              <Switch
                value={giftWrap}
                onValueChange={setGiftWrap}
                trackColor={{ false: "#D4D5D9", true: "#FF9EB5" }}
                thumbColor={giftWrap ? "#FF3F6C" : "#f4f3f4"}
              />
            </View>
          </View>

          {/* Payment Method Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <CreditCard size={19} color="#FF3F6C" />
              <Text style={styles.cardTitle}>Payment Method</Text>
            </View>

            {/* Selectable Payment Types */}
            <View style={styles.paymentTypeRow}>
              {PAYMENT_TYPES.map((pt) => {
                const active = paymentType === pt.id;
                return (
                  <TouchableOpacity
                    key={pt.id}
                    style={[
                      styles.paymentTypeChip,
                      active && styles.paymentTypeChipActive,
                    ]}
                    onPress={() => {
                      setPaymentType(pt.id);
                      setFormError(null);
                    }}
                    activeOpacity={0.75}
                  >
                    {pt.id === "Card" && (
                      <CreditCard
                        size={14}
                        color={active ? "#FF3F6C" : "#535766"}
                      />
                    )}
                    {pt.id === "UPI" && (
                      <Smartphone
                        size={14}
                        color={active ? "#FF3F6C" : "#535766"}
                      />
                    )}
                    {pt.id === "NetBanking" && (
                      <Building2
                        size={14}
                        color={active ? "#FF3F6C" : "#535766"}
                      />
                    )}
                    {pt.id === "COD" && (
                      <Banknote
                        size={14}
                        color={active ? "#FF3F6C" : "#535766"}
                      />
                    )}
                    <Text
                      style={[
                        styles.paymentTypeText,
                        active && styles.paymentTypeTextActive,
                      ]}
                    >
                      {pt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {paymentType === "Card" && (
              <View style={styles.inputGroup}>
                <TextInput
                  value={cardNumber}
                  onChangeText={(t) => {
                    setCardNumber(t);
                    setFormError(null);
                  }}
                  placeholder="Card Number"
                  placeholderTextColor="#94969F"
                  keyboardType="number-pad"
                  style={styles.input}
                />

                <View style={styles.rowInputs}>
                  <TextInput
                    value={expiry}
                    onChangeText={(t) => {
                      setExpiry(t);
                      setFormError(null);
                    }}
                    placeholder="MM/YY"
                    placeholderTextColor="#94969F"
                    style={[styles.input, styles.halfInput]}
                  />
                  <TextInput
                    value={cvv}
                    onChangeText={(t) => {
                      setCvv(t);
                      setFormError(null);
                    }}
                    placeholder="CVV"
                    placeholderTextColor="#94969F"
                    secureTextEntry
                    style={[styles.input, styles.halfInput]}
                  />
                </View>
              </View>
            )}

            {paymentType === "UPI" && (
              <View style={styles.inputGroup}>
                <View style={styles.subChipRow}>
                  {UPI_APPS.map((app) => {
                    const active = selectedUpiApp === app;
                    return (
                      <TouchableOpacity
                        key={app}
                        style={[styles.subChip, active && styles.subChipActive]}
                        onPress={() => setSelectedUpiApp(app)}
                      >
                        <Text
                          style={[
                            styles.subChipText,
                            active && styles.subChipTextActive,
                          ]}
                        >
                          {app}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <TextInput
                  value={upiId}
                  onChangeText={(t) => {
                    setUpiId(t);
                    setFormError(null);
                  }}
                  placeholder="Enter UPI ID (e.g. name@okaxis)"
                  placeholderTextColor="#94969F"
                  style={styles.input}
                />
              </View>
            )}

            {paymentType === "NetBanking" && (
              <View style={styles.subChipRow}>
                {BANKS.map((bank) => {
                  const active = selectedBank === bank;
                  return (
                    <TouchableOpacity
                      key={bank}
                      style={[styles.subChip, active && styles.subChipActive]}
                      onPress={() => setSelectedBank(bank)}
                    >
                      <Text
                        style={[
                          styles.subChipText,
                          active && styles.subChipTextActive,
                        ]}
                      >
                        {bank} Bank
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {paymentType === "COD" && (
              <View style={styles.codBox}>
                <Text style={styles.codText}>
                  Pay via cash or UPI QR when your order is delivered.
                </Text>
              </View>
            )}
          </View>

          {/* Apply Coupon Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Tag size={18} color="#FF3F6C" />
              <Text style={styles.cardTitle}>Apply Coupon</Text>
            </View>

            <View style={styles.couponRow}>
              <TextInput
                value={couponInput}
                onChangeText={(t) => {
                  setCouponInput(t);
                  setCouponMessage(null);
                }}
                placeholder="Enter code (MYNTRA300 or STYLE20)"
                placeholderTextColor="#94969F"
                autoCapitalize="characters"
                style={[styles.input, styles.couponInput]}
              />
              <TouchableOpacity
                style={[styles.applyBtn, isCouponApplied && styles.appliedBtn]}
                onPress={() => handleApplyCoupon()}
                activeOpacity={0.8}
              >
                <Text style={styles.applyBtnText}>
                  {isCouponApplied ? "APPLIED" : "APPLY"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.quickCoupons}>
              {["MYNTRA300", "STYLE20"].map((code) => {
                const chipApplied = appliedCoupon === code;
                return (
                  <TouchableOpacity
                    key={code}
                    style={[
                      styles.couponChip,
                      chipApplied && styles.couponChipApplied,
                    ]}
                    onPress={() => handleApplyCoupon(code)}
                  >
                    <Text
                      style={[
                        styles.couponChipText,
                        chipApplied && styles.couponChipTextApplied,
                      ]}
                    >
                      {chipApplied ? `✓ ${code} APPLIED` : code}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {couponMessage && (
              <Text
                style={[
                  styles.couponFeedback,
                  appliedCoupon ? styles.couponSuccess : styles.couponError,
                ]}
              >
                {couponMessage}
              </Text>
            )}
          </View>

          {/* Order Summary Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Receipt size={19} color="#FF3F6C" />
              <Text style={styles.cardTitle}>
                Order Summary ({totalItems}{" "}
                {totalItems === 1 ? "Item" : "Items"})
              </Text>
            </View>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Subtotal</Text>
              <Text style={styles.priceVal}>₹{subtotal}</Text>
            </View>
            {couponDiscount > 0 && (
              <View style={styles.priceLine}>
                <Text style={styles.priceLabel}>Coupon ({appliedCoupon})</Text>
                <Text style={styles.freeVal}>-₹{couponDiscount}</Text>
              </View>
            )}
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Shipping</Text>
              <Text
                style={shippingFee === 0 ? styles.freeVal : styles.priceVal}
              >
                {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
              </Text>
            </View>
            {giftWrap && (
              <View style={styles.priceLine}>
                <Text style={styles.priceLabel}>Gift Wrap</Text>
                <Text style={styles.priceVal}>₹{giftWrapFee}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.priceLine}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalVal}>₹{finalTotal}</Text>
            </View>
          </View>

          {formError && <Text style={styles.errorText}>{formError}</Text>}
        </View>
      </ScrollView>

      {/* Bottom Place Order Button */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <TouchableOpacity
            style={styles.placeOrderBtn}
            onPress={handlePlaceOrder}
            activeOpacity={0.85}
          >
            <Text style={styles.placeOrderText}>
              PLACE ORDER • ₹{finalTotal}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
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
    maxWidth: 640,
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
    paddingBottom: 24,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 14,
    gap: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#282C3F",
  },
  inputGroup: {
    gap: 12,
  },
  input: {
    backgroundColor: "#F4F4F5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: "#282C3F",
  },
  rowInputs: {
    flexDirection: "row",
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  deliveryRow: {
    flexDirection: "row",
    gap: 10,
  },
  deliveryOption: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#EAEAEC",
    backgroundColor: "#F9F9FB",
  },
  deliveryOptionActive: {
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  deliveryTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#282C3F",
  },
  deliveryTitleActive: {
    color: "#FF3F6C",
  },
  deliveryEta: {
    fontSize: 11,
    color: "#7E818C",
    marginTop: 3,
  },
  giftRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  giftLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  giftTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#282C3F",
  },
  giftSub: {
    fontSize: 11,
    color: "#7E818C",
    marginTop: 1,
  },
  paymentTypeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  paymentTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAEAEC",
    backgroundColor: "#F9F9FB",
  },
  paymentTypeChipActive: {
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  paymentTypeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#535766",
  },
  paymentTypeTextActive: {
    color: "#FF3F6C",
    fontWeight: "700",
  },
  subChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  subChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#F4F4F5",
  },
  subChipActive: {
    backgroundColor: "#FF3F6C",
  },
  subChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#282C3F",
  },
  subChipTextActive: {
    color: "#FFFFFF",
  },
  codBox: {
    backgroundColor: "#F9F9FB",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  codText: {
    fontSize: 13,
    color: "#535766",
    lineHeight: 19,
  },
  couponRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  couponInput: {
    flex: 1,
  },
  applyBtn: {
    backgroundColor: "#282C3F",
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
  },
  appliedBtn: {
    backgroundColor: "#16A34A",
  },
  applyBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  quickCoupons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  couponChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  couponChipApplied: {
    borderColor: "#16A34A",
    backgroundColor: "#ECFDF5",
  },
  couponChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FF3F6C",
  },
  couponChipTextApplied: {
    color: "#16A34A",
  },
  couponFeedback: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "600",
  },
  couponSuccess: {
    color: "#16A34A",
  },
  couponError: {
    color: "#DC2626",
  },
  priceLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  priceLabel: {
    fontSize: 14,
    color: "#535766",
  },
  priceVal: {
    fontSize: 14,
    fontWeight: "600",
    color: "#282C3F",
  },
  freeVal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#16A34A",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F2",
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#282C3F",
  },
  totalVal: {
    fontSize: 16,
    fontWeight: "700",
    color: "#282C3F",
  },
  errorText: {
    fontSize: 13,
    color: "#DC2626",
    fontWeight: "600",
    textAlign: "center",
  },
  bottomBar: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EAEAEC",
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "ios" ? 24 : 12,
  },
  bottomInner: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  placeOrderBtn: {
    backgroundColor: "#FF3F6C",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  placeOrderText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
