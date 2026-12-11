import { isUserAuthenticated } from "@/constants/auth";
import {
  hydrateStoreFromBackend,
  moveWishlistToBag,
  removeFromWishlist,
  type StoreProduct,
  useWishlistItems,
} from "@/constants/store";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Animated,
  type GestureResponderEvent,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

export default function Wishlist() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const cardWidth = width >= 960 ? "23.5%" : width >= 640 ? "31.5%" : "48%";
  const items = useWishlistItems();
  const [bagNotice, setBagNotice] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      hydrateStoreFromBackend().catch(() => {});
    }, []),
  );
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [selectedItem, setSelectedItem] = useState<StoreProduct | null>(null);
  const [selectedSize, setSelectedSize] = useState("M");

  useEffect(() => {
    if (!bagNotice) return;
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
        setBagNotice(null);
      }
    });
  }, [bagNotice, fadeAnim]);

  const handleOpenItem = (item: StoreProduct) => {
    setSelectedSize("M");
    setSelectedItem(item);
  };

  const handleRemove = (id: number, e?: GestureResponderEvent) => {
    e?.stopPropagation?.();
    removeFromWishlist(id);
  };

  const handleMoveToBag = (
    id: number,
    name: string,
    size = "M",
    e?: GestureResponderEvent,
  ) => {
    e?.stopPropagation?.();
    moveWishlistToBag(id, size);
    setBagNotice(`${name} added to Bag`);
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  if (!isUserAuthenticated()) {
    return (
      <View style={styles.container}>
        <View style={styles.contentWrapper}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>WISHLIST</Text>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <Heart size={56} color="#ff3f6c" />
          <Text style={styles.emptyTitle}>Please login to view</Text>
          <Text style={styles.emptySubtitle}>
            Save your favorite styles here and shop them anytime.
          </Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.loginButtonText}>LOGIN</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Wishlist</Text>
          <Text style={styles.headerCount}>
            {items.length} {items.length === 1 ? "item" : "items"}
          </Text>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Heart size={56} color="#ccc" />
          <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
          <Text style={styles.emptySubtitle}>
            Tap the heart on items you love or browse the store to add more.
          </Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/")}
          >
            <Text style={styles.loginButtonText}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator
        >
          <View style={styles.contentWrapper}>
            <View style={styles.grid}>
              {items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  style={[styles.card, { width: cardWidth }]}
                  onPress={() => handleOpenItem(item)}
                >
                  <View style={styles.imageWrapper}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cardImage}
                      contentFit="cover"
                      contentPosition="top"
                    />
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={(e) => handleRemove(item.id, e)}
                      accessibilityLabel={`Remove ${item.name}`}
                    >
                      <Trash2 size={16} color="#3e3e3e" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardInfo}>
                    <Text style={styles.brand} numberOfLines={1}>
                      {item.brand}
                    </Text>
                    <Text style={styles.name} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>₹{item.price}</Text>
                      <Text style={styles.discount}>{item.discount}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.moveButton}
                    onPress={(e) => handleMoveToBag(item.id, item.name, "M", e)}
                  >
                    <ShoppingBag size={14} color="#ff3f6c" />
                    <Text style={styles.moveButtonText}>MOVE TO BAG</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
      <Modal
        visible={Boolean(selectedItem)}
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        {selectedItem && (
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={Platform.OS === "web"}
          >
            <View style={styles.modalWrapper}>
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setSelectedItem(null)}
                >
                  <ArrowLeft size={20} color="#3e3e3e" />
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.modalBrand}>{selectedItem.brand}</Text>
              </View>
              <Image
                source={{ uri: selectedItem.image }}
                style={styles.modalImage}
                contentFit="cover"
                contentPosition="top"
              />
              <View style={styles.modalDetails}>
                <Text style={styles.modalTitle}>{selectedItem.brand}</Text>
                <Text style={styles.modalSubtitle}>{selectedItem.name}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.modalPrice}>₹{selectedItem.price}</Text>
                  <Text style={styles.discount}>{selectedItem.discount}</Text>
                </View>
                <Text style={styles.sizeLabel}>SELECT SIZE</Text>
                <View style={styles.sizesRow}>
                  {["S", "M", "L", "XL"].map((size) => {
                    const active = selectedSize === size;
                    return (
                      <TouchableOpacity
                        key={size}
                        style={[
                          styles.sizeChip,
                          active && styles.sizeChipActive,
                        ]}
                        onPress={() => setSelectedSize(size)}
                      >
                        <Text
                          style={[
                            styles.sizeText,
                            active && styles.sizeTextActive,
                          ]}
                        >
                          {size}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <TouchableOpacity
                  style={styles.bagButton}
                  onPress={() =>
                    handleMoveToBag(
                      selectedItem.id,
                      selectedItem.name,
                      selectedSize,
                    )
                  }
                >
                  <ShoppingBag size={18} color="#fff" />
                  <Text style={styles.bagButtonText}>MOVE TO BAG</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
      </Modal>
      {bagNotice && (
        <Animated.View
          pointerEvents="none"
          style={[styles.toastContainer, { opacity: fadeAnim }]}
        >
          <View style={styles.toastBox}>
            <ShoppingBag size={16} color="#fff" />
            <Text style={styles.toastText}>{bagNotice}</Text>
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
  loginButton: {
    backgroundColor: "#ff3f6c",
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 8,
  },
  loginButtonText: {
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
    paddingBottom: 30,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 15,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    overflow: "hidden",
    marginBottom: 15,
  },
  imageWrapper: {
    position: "relative",
    width: "100%",
  },
  cardImage: {
    width: "100%",
    aspectRatio: 3 / 4,
  },
  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: {
    padding: 10,
  },
  brand: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginBottom: 2,
  },
  name: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  price: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  discount: {
    fontSize: 11,
    fontWeight: "600",
    color: "#ff3f6c",
  },
  moveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  moveButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ff3f6c",
  },
  modalWrapper: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    paddingTop: Platform.OS === "web" ? 18 : 50,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#3e3e3e",
  },
  modalBrand: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3e3e3e",
  },
  modalImage: {
    width: "100%",
    aspectRatio: 3 / 4,
    maxHeight: 480,
  },
  modalDetails: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  modalSubtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 4,
    marginBottom: 10,
  },
  modalPrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  sizeLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3e3e3e",
    marginTop: 22,
    marginBottom: 10,
  },
  sizesRow: {
    flexDirection: "row",
    gap: 10,
  },
  sizeChip: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
  },
  sizeChipActive: {
    borderColor: "#ff3f6c",
    backgroundColor: "#fff0f3",
  },
  sizeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3e3e3e",
  },
  sizeTextActive: {
    color: "#ff3f6c",
  },
  bagButton: {
    marginTop: 24,
    backgroundColor: "#ff3f6c",
    borderRadius: 8,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  bagButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
});
