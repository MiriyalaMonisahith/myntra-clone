import {
  addToBag,
  type BagItem,
  cancelOrder,
  hydrateStoreFromBackend,
  useOrders,
} from "@/constants/store";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  HelpCircle,
  MapPin,
  Package,
  RotateCcw,
  Truck,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface TimelineStep {
  status: string;
  location: string;
  timestamp: string;
}

interface DisplayOrder {
  id: string;
  date: string;
  status: "Delivered" | "In Transit" | "Confirmed" | "Cancelled";
  totalAmount: number;
  paymentMethod: string;
  shippingAddress: string;
  items: BagItem[];
  tracking: {
    carrier: string;
    trackingNumber: string;
    timeline: TimelineStep[];
  };
}

type StatusFilter = "All" | "In Transit" | "Delivered" | "Confirmed" | "Cancelled";

const FILTERS: StatusFilter[] = [
  "All",
  "Delivered",
  "In Transit",
  "Confirmed",
  "Cancelled",
];

export default function Orders() {
  const router = useRouter();
  const placedOrders = useOrders();

  useFocusEffect(
    useCallback(() => {
      hydrateStoreFromBackend().catch(() => {});
    }, []),
  );
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(
    placedOrders[0]?.id ?? null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(
    placedOrders.length > 0,
  );

  useEffect(() => {
    if (!showSuccessPopup) return;
    const timer = setTimeout(() => {
      setShowSuccessPopup(false);
    }, 10000);
    return () => clearTimeout(timer);
  }, [showSuccessPopup]);

  const orders: DisplayOrder[] = useMemo(() => {
    const mapped: DisplayOrder[] = placedOrders.map((order) => ({
      id: order.id,
      date: order.date,
      status: order.status,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,
      items: order.items,
      tracking: {
        carrier: "Myntra Express",
        trackingNumber: `TRK${order.id.replace(/\D/g, "")}89`,
        timeline: [
          {
            status: "Order Confirmed",
            location: "Online",
            timestamp: `${order.date}, Just now`,
          },
          {
            status: "Preparing for Dispatch",
            location: "Fulfillment Center",
            timestamp: "Expected today",
          },
        ],
      },
    }));
    if (filter === "All") return mapped;
    return mapped.filter((o) => o.status === filter);
  }, [placedOrders, filter]);

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleBuyAgain = (order: DisplayOrder) => {
    if (order.items.length === 0) {
      router.replace("/(tabs)");
      return;
    }
    for (const item of order.items) {
      addToBag(item, item.size);
    }
    showToast("Added item(s) to Bag");
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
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
          <Text style={styles.headerTitle}>My Orders</Text>
        </View>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Package size={56} color="#FF3F6C" />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Orders you place from Checkout will appear here with live tracking.
          </Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => router.replace("/(tabs)")}
            activeOpacity={0.85}
          >
            <Text style={styles.shopBtnText}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrapper}>
            {orders.map((order) => {
              const isExpanded = expandedOrder === order.id;
              return (
                <View key={order.id} style={styles.orderCard}>
                  {/* Product Header Block */}
                  {order.items.length === 0 ? (
                    <View style={styles.emptyItemsBox}>
                      <Text style={styles.itemBrand}>Order #{order.id}</Text>
                      <Text style={styles.itemMeta}>
                        {order.status} • ₹{order.totalAmount}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.itemsSection}>
                      {order.items.map((item) => (
                        <TouchableOpacity
                          key={`${order.id}-${item.id}-${item.size}`}
                          style={styles.itemRow}
                          activeOpacity={0.75}
                          onPress={() =>
                            router.push({
                              pathname: "/product/[id]",
                              params: { id: String(item.id) },
                            })
                          }
                        >
                          <Image
                            source={{ uri: item.image }}
                            style={styles.itemImage}
                            contentFit="cover"
                            contentPosition="top"
                          />
                          <View style={styles.itemInfo}>
                            <Text style={styles.itemBrand}>{item.brand}</Text>
                            <Text style={styles.itemName} numberOfLines={1}>
                              {item.name}
                            </Text>
                            <Text style={styles.itemSize}>
                              Size: {item.size}
                              {item.quantity > 1
                                ? ` • Qty: ${item.quantity}`
                                : ""}
                            </Text>
                            <Text style={styles.itemPrice}>
                              ₹{item.price * item.quantity}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  <View style={styles.divider} />

                  {/* Expand / Collapse Header */}
                  <TouchableOpacity
                    style={styles.toggleRow}
                    onPress={() => toggleOrderDetails(order.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.toggleText}>
                      Order #{order.id} • {order.status}
                    </Text>
                    {isExpanded ? (
                      <ChevronUp size={18} color="#7E818C" />
                    ) : (
                      <ChevronDown size={18} color="#7E818C" />
                    )}
                  </TouchableOpacity>

                  {/* Detailed Sections */}
                  {isExpanded && (
                    <View style={styles.detailsBody}>
                      <View style={styles.infoBlock}>
                        <View style={styles.infoHeader}>
                          <MapPin size={17} color="#535766" />
                          <Text style={styles.infoTitle}>Shipping Address</Text>
                        </View>
                        <Text style={styles.infoText}>
                          {order.shippingAddress}
                        </Text>
                      </View>

                      <View style={styles.infoBlock}>
                        <View style={styles.infoHeader}>
                          <CreditCard size={17} color="#535766" />
                          <Text style={styles.infoTitle}>Payment Method</Text>
                        </View>
                        <Text style={styles.infoText}>
                          {order.paymentMethod}
                        </Text>
                      </View>

                      <View style={styles.infoBlock}>
                        <View style={styles.infoHeader}>
                          <Truck size={17} color="#535766" />
                          <Text style={styles.infoTitle}>
                            Tracking Information
                          </Text>
                        </View>
                        <Text style={styles.infoText}>
                          Tracking Number: {order.tracking.trackingNumber}
                        </Text>
                        <Text style={styles.infoText}>
                          Carrier: {order.tracking.carrier}
                        </Text>
                      </View>

                      <View style={styles.timeline}>
                        {order.tracking.timeline.map((step, idx) => {
                          const isLast =
                            idx === order.tracking.timeline.length - 1;
                          return (
                            <View
                              key={`${order.id}-step-${idx}`}
                              style={styles.timelineRow}
                            >
                              <View style={styles.timelineRail}>
                                <View style={styles.timelineDot} />
                                {!isLast && (
                                  <View style={styles.timelineLine} />
                                )}
                              </View>
                              <View style={styles.timelineContent}>
                                <Text style={styles.timelineStatus}>
                                  {step.status}
                                </Text>
                                <Text style={styles.timelineLocation}>
                                  {step.location}
                                </Text>
                                <Text style={styles.timelineTimestamp}>
                                  {step.timestamp}
                                </Text>
                              </View>
                            </View>
                          );
                        })}
                      </View>

                      <View style={styles.actionRow}>
                        {order.status === "Confirmed" && (
                          <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={() => {
                              cancelOrder(order.id);
                              showToast(`Order #${order.id} cancelled`);
                            }}
                            activeOpacity={0.75}
                          >
                            <X size={15} color="#FF3F6C" />
                            <Text style={styles.actionBtnText}>
                              CANCEL ORDER
                            </Text>
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => handleBuyAgain(order)}
                          activeOpacity={0.75}
                        >
                          <RotateCcw size={15} color="#FF3F6C" />
                          <Text style={styles.actionBtnText}>BUY AGAIN</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionBtnSecondary}
                          onPress={() =>
                            showToast(
                              `Support ticket opened for #${order.id}`,
                            )
                          }
                          activeOpacity={0.75}
                        >
                          <HelpCircle size={15} color="#282C3F" />
                          <Text style={styles.actionBtnSecondaryText}>
                            NEED HELP
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}

            <TouchableOpacity
              style={styles.shopBtn}
              onPress={() => router.replace("/(tabs)")}
              activeOpacity={0.85}
            >
              <Text style={styles.shopBtnText}>CONTINUE SHOPPING</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {showSuccessPopup && (
        <View style={styles.successPopupWrap}>
          <View style={styles.successPopupBox}>
            <CheckCircle2 size={18} color="#4ADE80" />
            <Text style={styles.successPopupText}>
              Order placed successfully!
            </Text>
            <TouchableOpacity
              onPress={() => setShowSuccessPopup(false)}
              style={styles.popupCloseBtn}
              accessibilityLabel="Dismiss notification"
            >
              <X size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {toastMessage && (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastBox}>
            <CheckCircle2 size={16} color="#4ADE80" />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </View>
      )}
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
    fontSize: 20,
    fontWeight: "700",
    color: "#282C3F",
  },
  filterBar: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEC",
  },
  filterContent: {
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F4F4F5",
  },
  filterChipActive: {
    backgroundColor: "#FF3F6C",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#535766",
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
    marginTop: 14,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#7E818C",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
    maxWidth: 300,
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
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 14,
    gap: 12,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAEAEC",
  },
  emptyItemsBox: {
    paddingBottom: 10,
  },
  itemsSection: {
    gap: 12,
    paddingBottom: 12,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  itemImage: {
    width: 72,
    height: 86,
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemBrand: {
    fontSize: 14,
    fontWeight: "600",
    color: "#7E818C",
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#282C3F",
  },
  itemSize: {
    fontSize: 13,
    color: "#7E818C",
    marginTop: 2,
  },
  itemMeta: {
    fontSize: 13,
    color: "#7E818C",
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: "#282C3F",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F2",
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7E818C",
    letterSpacing: 0.3,
  },
  detailsBody: {
    marginTop: 12,
    gap: 16,
  },
  infoBlock: {
    gap: 5,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#282C3F",
  },
  infoText: {
    fontSize: 14,
    color: "#535766",
    lineHeight: 20,
  },
  timeline: {
    marginTop: 4,
    paddingLeft: 2,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 14,
  },
  timelineRail: {
    alignItems: "center",
    width: 14,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF3F6C",
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 34,
    backgroundColor: "#EAEAEC",
    marginVertical: 2,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 14,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: "700",
    color: "#282C3F",
  },
  timelineLocation: {
    fontSize: 13,
    color: "#535766",
    marginTop: 2,
  },
  timelineTimestamp: {
    fontSize: 12,
    color: "#7E818C",
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#FF3F6C",
    borderRadius: 6,
    paddingVertical: 10,
    backgroundColor: "#FFF5F7",
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FF3F6C",
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#D4D5D9",
    borderRadius: 6,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
  },
  actionBtnSecondaryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#282C3F",
  },
  shopBtn: {
    marginTop: 4,
    backgroundColor: "#FF3F6C",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  shopBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  successPopupWrap: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 50,
  },
  successPopupBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#282C3F",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  successPopupText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  popupCloseBtn: {
    padding: 2,
    marginLeft: 4,
  },
  toastWrap: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: "center",
  },
  toastBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#282C3F",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 24,
  },
  toastText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
