import { isUserAuthenticated } from "@/constants/auth";
import { apiFetch } from "../../../utils/api";
import { addToBag, toggleWishlist, useWishlistItems } from "@/constants/store";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Search,
  ShoppingBag,
  Star,
} from "lucide-react-native";
import React, { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

interface ProductDetailItem {
  id: number;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  discount: string;
  rating: string;
  reviews: string;
  description: string;
  sizes: string[];
  images: string[];
}

const products: Record<string, ProductDetailItem> = {
  "1": {
    id: 1,
    name: "Casual White T-Shirt",
    brand: "Roadster",
    price: 499,
    mrp: 1249,
    discount: "60% OFF",
    rating: "4.4",
    reviews: "1.8k",
    description:
      "Classic cotton crew-neck casual white t-shirt tailored for everyday comfort and effortless layering.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop",
    ],
  },
  "2": {
    id: 2,
    name: "Denim Jacket",
    brand: "Levis",
    price: 2499,
    mrp: 4199,
    discount: "40% OFF",
    rating: "4.6",
    reviews: "940",
    description:
      "Timeless washed denim trucker jacket with button-flap chest pockets and structured casual fit.",
    sizes: ["S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop",
    ],
  },
  "3": {
    id: 3,
    name: "Summer Dress",
    brand: "ONLY",
    price: 1299,
    mrp: 2599,
    discount: "50% OFF",
    rating: "4.5",
    reviews: "1.2k",
    description:
      "Lightweight breezy summer dress designed with a flattering silhouette for daytime outings and brunch.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500&auto=format&fit=crop",
    ],
  },
  "4": {
    id: 4,
    name: "Classic Sneakers",
    brand: "Nike",
    price: 3499,
    mrp: 4999,
    discount: "30% OFF",
    rating: "4.7",
    reviews: "2.4k",
    description:
      "Versatile sneakers that combine style and comfort. Perfect for both casual wear and light exercise.",
    sizes: ["UK6", "UK7", "UK8", "UK9", "UK10"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&auto=format&fit=crop",
    ],
  },
};

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const carouselWidth = Math.min(width, 640);

  const [selectedSize, setSelectedSize] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const autoScrollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wishlistItems = useWishlistItems();

  const productId = Array.isArray(id) ? id[0] : (id ?? "");
  const [remoteProduct, setRemoteProduct] = useState<ProductDetailItem | null>(
    null,
  );
  const product = remoteProduct ?? products[productId];
  const isWishlisted = product
    ? wishlistItems.some((item) => item.id === product.id)
    : false;

  useEffect(() => {
    let mounted = true;
    const timer = setTimeout(() => {
      if (mounted) setIsLoading(false);
    }, 250);

    if (productId) {
      apiFetch(`/api/products/${encodeURIComponent(productId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!mounted || !data) return;
          setRemoteProduct({
            id: Number(data.productId) || Number(productId) || 1,
            name: data.name,
            brand: data.brand,
            price: Number(data.price),
            mrp: Number(data.mrp),
            discount: data.discount || "",
            rating: data.rating || "4.5",
            reviews: data.reviews || "1k",
            description: data.description || "",
            sizes: Array.isArray(data.sizes) ? data.sizes : ["M"],
            images: Array.isArray(data.images) ? data.images : [],
          });
          setIsLoading(false);
        })
        .catch(() => {});
    }

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [productId]);

  useEffect(() => {
    if (!product || product.images.length <= 1 || isLoading) return;

    autoScrollTimer.current = setInterval(() => {
      setCurrentImageIndex((prev) => {
        const next = (prev + 1) % product.images.length;
        scrollViewRef.current?.scrollTo({
          x: next * carouselWidth,
          animated: true,
        });
        return next;
      });
    }, 3500);

    return () => {
      if (autoScrollTimer.current) {
        clearInterval(autoScrollTimer.current);
        autoScrollTimer.current = null;
      }
    };
  }, [product, carouselWidth, isLoading]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    if (carouselWidth <= 0) return;
    const index = Math.round(e.nativeEvent.contentOffset.x / carouselWidth);
    setCurrentImageIndex(index);
  };

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2200);
  };

  const handleAddToBag = () => {
    if (!product) return;
    if (!isUserAuthenticated()) {
      router.push("/(auth)/login");
      return;
    }
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addToBag(
      {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        discount: product.discount,
        image: product.images[0],
      },
      selectedSize,
    );
    showToast(`${product.name} (${selectedSize}) added to Bag`);
  };

  const handleWishlist = () => {
    if (!product) return;
    if (!isUserAuthenticated()) {
      router.push("/(auth)/login");
      return;
    }
    toggleWishlist({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      discount: product.discount,
      image: product.images[0],
    });
    showToast(isWishlisted ? "Removed from Wishlist" : "Saved to Wishlist");
  };

  if (isLoading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#FF3F6C" />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.notFoundTitle}>Product not found</Text>
        <Text style={styles.notFoundSub}>
          The requested product ID ({productId || "unknown"}) does not exist.
        </Text>
        <TouchableOpacity style={styles.backHomeBtn} onPress={handleBack}>
          <Text style={styles.backHomeText}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.iconBtn}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={22} color="#282C3F" />
          </TouchableOpacity>
          <View style={styles.searchBar}>
            <Image
              source={require("@/assets/images/myntra-logo.png")}
              style={styles.searchLogo}
              contentFit="contain"
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search in Myntra"
              placeholderTextColor="#94969F"
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => router.push("/(tabs)/categories")}
            />
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/categories")}
              style={styles.searchIconBtn}
              accessibilityLabel="Search products"
            >
              <Search size={18} color="#535766" />
            </TouchableOpacity>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={handleWishlist}
              style={styles.iconBtn}
              accessibilityLabel="Toggle wishlist"
            >
              <Heart
                size={21}
                color={isWishlisted ? "#FF3F6C" : "#282C3F"}
                fill={isWishlisted ? "#FF3F6C" : "transparent"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/Bag")}
              style={styles.iconBtn}
              accessibilityLabel="Open shopping bag"
            >
              <ShoppingBag size={21} color="#282C3F" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrapper}>
          {/* Image Carousel */}
          <View style={[styles.carouselContainer, { width: carouselWidth }]}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleMomentumScrollEnd}
            >
              {product.images.map((uri, idx) => (
                <Image
                  key={`${product.id}-img-${idx}`}
                  source={{ uri }}
                  style={[styles.heroImage, { width: carouselWidth }]}
                  contentFit="cover"
                  contentPosition="top"
                />
              ))}
            </ScrollView>

            <View style={styles.dotsRow}>
              {product.images.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.dot,
                    idx === currentImageIndex && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Product Details */}
          <View style={styles.detailsCard}>
            <View style={styles.brandRow}>
              <Text style={styles.brand}>{product.brand}</Text>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>{product.rating}</Text>
                <Star size={12} color="#16A34A" fill="#16A34A" />
                <Text style={styles.ratingCount}>| {product.reviews}</Text>
              </View>
            </View>

            <Text style={styles.name}>{product.name}</Text>

            <View style={styles.priceRow}>
              <Text style={styles.price}>₹{product.price}</Text>
              <Text style={styles.mrp}>₹{product.mrp}</Text>
              <Text style={styles.discount}>({product.discount})</Text>
            </View>
            <Text style={styles.taxNote}>inclusive of all taxes</Text>

            {/* Size Selector */}
            <View style={styles.sizeSection}>
              <View style={styles.sizeHeader}>
                <Text style={styles.sectionLabel}>SELECT SIZE</Text>
                {sizeError && (
                  <Text style={styles.sizeErrorText}>Please select a size</Text>
                )}
              </View>
              <View style={styles.sizeGrid}>
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <TouchableOpacity
                      key={size}
                      style={[
                        styles.sizeChip,
                        active && styles.sizeChipActive,
                        sizeError && !selectedSize && styles.sizeChipError,
                      ]}
                      onPress={() => {
                        setSelectedSize(size);
                        setSizeError(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.sizeChipText,
                          active && styles.sizeChipTextActive,
                        ]}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Description */}
            <View style={styles.descSection}>
              <Text style={styles.sectionLabel}>PRODUCT DETAILS</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <TouchableOpacity
            style={styles.addToBagBtn}
            onPress={handleAddToBag}
            activeOpacity={0.8}
          >
            <ShoppingBag size={18} color="#FFFFFF" />
            <Text style={styles.addToBagText}>ADD TO BAG</Text>
          </TouchableOpacity>
        </View>
      </View>

      {notice && (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastBox}>
            <CheckCircle2 size={16} color="#4ADE80" />
            <Text style={styles.toastText}>{notice}</Text>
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
  centerState: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#7E818C",
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
  },
  notFoundSub: {
    marginTop: 6,
    fontSize: 14,
    color: "#7E818C",
    textAlign: "center",
  },
  backHomeBtn: {
    marginTop: 20,
    backgroundColor: "#FF3F6C",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  backHomeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEC",
    paddingTop: Platform.OS === "web" ? 12 : 48,
    paddingBottom: 12,
  },
  headerInner: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D4D5D9",
    borderRadius: 22,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === "web" ? 6 : 4,
    marginHorizontal: 8,
    gap: 8,
  },
  searchLogo: {
    width: 24,
    height: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#282C3F",
    paddingVertical: 2,
  },
  searchIconBtn: {
    padding: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    padding: 6,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  carouselContainer: {
    backgroundColor: "#FFFFFF",
    alignSelf: "center",
  },
  heroImage: {
    height: 410,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D4D5D9",
  },
  dotActive: {
    width: 16,
    backgroundColor: "#FF3F6C",
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginTop: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    fontSize: 18,
    fontWeight: "700",
    color: "#282C3F",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: "#EAEAEC",
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#282C3F",
  },
  ratingCount: {
    fontSize: 12,
    color: "#7E818C",
  },
  name: {
    fontSize: 15,
    color: "#535766",
    marginTop: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginTop: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: "700",
    color: "#282C3F",
  },
  mrp: {
    fontSize: 14,
    color: "#94969F",
    textDecorationLine: "line-through",
  },
  discount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FF3F6C",
  },
  taxNote: {
    fontSize: 12,
    fontWeight: "600",
    color: "#03A685",
    marginTop: 4,
  },
  sizeSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F2",
  },
  sizeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#282C3F",
    letterSpacing: 0.4,
  },
  sizeErrorText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#DC2626",
  },
  sizeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  sizeChip: {
    minWidth: 52,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#D4D5D9",
    alignItems: "center",
  },
  sizeChipActive: {
    borderColor: "#FF3F6C",
    backgroundColor: "#FFF5F7",
  },
  sizeChipError: {
    borderColor: "#FCA5A5",
  },
  sizeChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#282C3F",
  },
  sizeChipTextActive: {
    color: "#FF3F6C",
    fontWeight: "700",
  },
  descSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F2",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: "#535766",
    lineHeight: 21,
  },
  bottomBar: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EAEAEC",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bottomInner: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    flexDirection: "row",
    gap: 12,
  },
  addToBagBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FF3F6C",
    borderRadius: 6,
    paddingVertical: 13,
  },
  addToBagText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  toastWrap: {
    position: "absolute",
    bottom: 84,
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
