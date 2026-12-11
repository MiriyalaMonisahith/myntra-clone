import { isUserAuthenticated } from "@/constants/auth";
import {
  hydrateStoreFromBackend,
  removeFromBag,
  updateBagQuantity,
  useBagItems,
} from "@/constants/store";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Bag() {
  const router = useRouter();
  const bagItems = useBagItems();
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      hydrateStoreFromBackend().catch(() => {});
    }, []),
  );
  const [fadeAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!orderNotice) return;
    fadeAnim.stopAnimation();
    fadeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setOrderNotice(null);
      }
    });
  }, [orderNotice, fadeAnim]);

  const handleQuantityChange = (id: number, size: string, delta: number) => {
    updateBagQuantity(id, size, delta);
  };

  const handleRemove = (id: number, size: string) => {
    removeFromBag(id, size);
  };

  const handlePlaceOrder = () => {
    router.push("/checkout");
  };

  const totalItems = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = bagItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (!isUserAuthenticated()) {
    return (
      <View style={styles.container}>
        <View style={styles.contentWrapper}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Shopping Bag</Text>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <ShoppingBag size={56} color="#ff3f6c" />
          <Text style={styles.emptyTitle}>Please login to view your bag</Text>
          <Text style={styles.emptySubtitle}>
            Add products to your bag and check out quickly anytime.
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
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Shopping Bag</Text>
          <Text style={styles.headerCount}>
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </Text>
        </View>
      </View>

      {bagItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ShoppingBag size={56} color="#ccc" />
          <Text style={styles.emptyTitle}>Hey, it feels so light!</Text>
          <Text style={styles.emptySubtitle}>
            There is nothing in your bag. Let&apos;s add some items.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/")}
          >
            <Text style={styles.primaryButtonText}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator
          >
            <View style={styles.contentWrapper}>
              <View style={styles.listContainer}>
                {bagItems.map((item) => (
                  <View key={`${item.id}-${item.size}`} style={styles.bagCard}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.itemImage}
                      contentFit="cover"
                      contentPosition="top"
                    />
                    <View style={styles.itemDetails}>
                      <View style={styles.itemHeader}>
                        <View style={styles.itemTitleGroup}>
                          <Text style={styles.brand}>{item.brand}</Text>
                          <Text style={styles.name} numberOfLines={1}>
                            {item.name}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => handleRemove(item.id, item.size)}
                          accessibilityLabel={`Remove ${item.name}`}
                        >
                          <Trash2 size={18} color="#666" />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.metaRow}>
                        <View style={styles.sizeBadge}>
                          <Text style={styles.sizeText}>Size: {item.size}</Text>
                        </View>
                        <View style={styles.qtyControl}>
                          <TouchableOpacity
                            style={styles.qtyButton}
                            onPress={() =>
                              handleQuantityChange(item.id, item.size, -1)
                            }
                          >
                            <Minus size={14} color="#3e3e3e" />
                          </TouchableOpacity>
                          <Text style={styles.qtyValue}>{item.quantity}</Text>
                          <TouchableOpacity
                            style={styles.qtyButton}
                            onPress={() =>
                              handleQuantityChange(item.id, item.size, 1)
                            }
                          >
                            <Plus size={14} color="#3e3e3e" />
                          </TouchableOpacity>
                        </View>
                      </View>

                      <View style={styles.priceRow}>
                        <Text style={styles.price}>
                          ₹{item.price * item.quantity}
                        </Text>
                        <Text style={styles.discount}>{item.discount}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.summaryFooter}>
            <View style={styles.contentWrapper}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>
                  PRICE DETAILS ({totalItems}{" "}
                  {totalItems === 1 ? "Item" : "Items"})
                </Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total MRP</Text>
                  <Text style={styles.summaryValue}>₹{totalAmount}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Convenience Fee</Text>
                  <Text style={styles.freeText}>FREE</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalValue}>₹{totalAmount}</Text>
                </View>

                <TouchableOpacity
                  style={styles.placeOrderButton}
                  onPress={handlePlaceOrder}
                >
                  <Text style={styles.placeOrderText}>PLACE ORDER</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </>
      )}

      {orderNotice && (
        <Animated.View
          pointerEvents="none"
          style={[styles.toastContainer, { opacity: fadeAnim }]}
        >
          <View style={styles.toastBox}>
            <CheckCircle2 size={16} color="#4ade80" />
            <Text style={styles.toastText}>{orderNotice}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "web" ? 18 : 50,
    paddingBottom: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  headerCount: {
    fontSize: 13,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 22,
    maxWidth: 300,
  },
  primaryButton: {
    backgroundColor: "#ff3f6c",
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  listContainer: {
    padding: 15,
    gap: 12,
  },
  bagCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    padding: 12,
    gap: 12,
  },
  itemImage: {
    width: 96,
    height: 124,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    justifyContent: "space-between",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  itemTitleGroup: {
    flex: 1,
  },
  brand: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  name: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  removeButton: {
    padding: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  sizeBadge: {
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  sizeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3e3e3e",
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 6,
  },
  qtyButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  qtyValue: {
    paddingHorizontal: 8,
    fontSize: 13,
    fontWeight: "600",
    color: "#3e3e3e",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  price: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  discount: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ff3f6c",
  },
  summaryFooter: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingVertical: 12,
  },
  summaryCard: {
    marginHorizontal: 15,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    backgroundColor: "#fafafa",
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#555",
  },
  summaryValue: {
    fontSize: 14,
    color: "#3e3e3e",
    fontWeight: "600",
  },
  freeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#16a34a",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e5e5",
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  placeOrderButton: {
    marginTop: 14,
    backgroundColor: "#ff3f6c",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  placeOrderText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  toastContainer: {
    position: "absolute",
    bottom: 28,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 100,
  },
  toastBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#282c3f",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  toastText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
});
