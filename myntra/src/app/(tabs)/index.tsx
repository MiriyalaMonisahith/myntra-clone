import { isUserAuthenticated } from "@/constants/auth";
import { addToBag } from "@/constants/store";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  Search,
  ShoppingBag,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { apiFetch } from "../../../utils/api";

interface HomeCategory {
  id: string | number;
  name: string;
  image: string | number;
}

interface HomeProduct {
  id: number;
  name: string;
  brand: string;
  price: string;
  discount: string;
  image: string;
}

/*
const fallbackCategories: HomeCategory[] = [
  {
    id: 1,
    name: "Men",
    image:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&auto=format&fit=crop",
  },
  {
    id: 2,
    name: "Women",
    image: require("@/assets/images/women.jpg"),
  },
  {
    id: 3,
    name: "Kids",
    image:
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&auto=format&fit=crop",
  },
  {
    id: 4,
    name: "Beauty",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop",
  },
];

const fallbackProducts: HomeProduct[] = [
  {
    id: 1,
    name: "Casual White T-Shirt",
    brand: "Roadster",
    price: "₹499",
    discount: "60% OFF",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
  },
  {
    id: 2,
    name: "Denim Jacket",
    brand: "Levis",
    price: "₹2499",
    discount: "40% OFF",
    image:
      "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
  },
  {
    id: 3,
    name: "Summer Dress",
    brand: "ONLY",
    price: "₹1299",
    discount: "50% OFF",
    image:
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
  },
  {
    id: 4,
    name: "Classic Sneakers",
    brand: "Nike",
    price: "₹3499",
    discount: "30% OFF",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop",
  },
];
*/

const deals = [
  {
    id: 1,
    title: "Under ₹599",
    image:
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "40-70% Off",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const productCardWidth =
    width >= 960 ? "23.5%" : width >= 640 ? "31.5%" : "48%";
  const [categories, setCategories] = useState<HomeCategory[]>([]);
  const [products, setProducts] = useState<HomeProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<HomeProduct | null>(
    null,
  );
  const [selectedSize, setSelectedSize] = useState("M");
  const [bagNotice, setBagNotice] = useState<string | null>(null);
  const [fadeAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let mounted = true;
    const fetchproduct = async () => {
      try {
        setIsLoading(true);
        const [catRes, prodRes] = await Promise.all([
          apiFetch("/category"),
          apiFetch("/product"),
        ]);
        if (mounted && catRes.ok) {
          const catData = (await catRes.json()) as {
            _id?: string;
            name: string;
            image: string;
          }[];
          if (Array.isArray(catData) && catData.length > 0) {
            setCategories(
              catData.map((c, idx) => ({
                id: c._id || idx + 1,
                name: c.name,
                image: c.image,
              })),
            );
          }
        }
        if (mounted && prodRes.ok) {
          const prodData = (await prodRes.json()) as {
            productId?: string;
            name: string;
            brand: string;
            price: number;
            discount?: string;
            images?: string[];
          }[];
          if (Array.isArray(prodData) && prodData.length > 0) {
            setProducts(
              prodData.map((p, idx) => ({
                id: Number(p.productId) || idx + 1,
                name: p.name,
                brand: p.brand,
                price: `₹${p.price}`,
                discount: p.discount || "",
                image: p.images?.[0] || "",
              })),
            );
          }
        }
      } catch (error) {
        console.log(error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    fetchproduct();
    return () => {
      mounted = false;
    };
  }, []);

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

  const handleProductPress = (productId: number) => {
    if (!isUserAuthenticated()) {
      router.push("/(auth)/login");
    } else {
      router.push({
        pathname: "/product/[id]",
        params: { id: String(productId) },
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator
    >
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
          <Text style={styles.logo}>MYNTRA</Text>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => router.push("/(tabs)/categories")}
          >
            <Search size={24} color="#3e3e3e" />
          </TouchableOpacity>
        </View>

        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop",
          }}
          style={[
            styles.banner,
            {
              height: isWide ? 340 : 210,
              borderRadius: isWide ? 12 : 0,
            },
          ]}
          contentFit="cover"
          contentPosition="center"
        />

        {/* Category section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>SHOP BY CATEGORY</Text>
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => router.push("/(tabs)/categories")}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <ChevronRight size={16} color="#e32450ff" />
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={Platform.OS === "web"}
            style={styles.categoriesScroll}
            contentContainerStyle={styles.horizontalContent}
          >
            {isLoading ? (
              <ActivityIndicator
                size="large"
                color="#ff3f6c"
                style={styles.loader}
              />
            ) : (
              categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryCard}
                  onPress={() => router.push("/(tabs)/categories")}
                >
                  <Image
                    source={
                      typeof category.image === "string"
                        ? { uri: category.image }
                        : category.image
                    }
                    style={styles.categoryImage}
                    contentFit="cover"
                    contentPosition="top"
                  />
                  <Text style={styles.categoryName}>{category.name}</Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>

        {/* Deals of the day */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>DEALS OF THE DAY</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={Platform.OS === "web"}
            style={styles.categoriesScroll}
            contentContainerStyle={styles.horizontalContent}
          >
            {deals.map((deal) => (
              <TouchableOpacity key={deal.id} style={styles.dealCard}>
                <Image
                  source={{ uri: deal.image }}
                  style={styles.dealImage}
                  contentFit="cover"
                  contentPosition="top"
                />
                <View style={styles.dealOverlay}>
                  <Text style={styles.dealTitle}>{deal.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TRENDING NOW</Text>
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => router.push("/(tabs)/categories")}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <ChevronRight size={16} color="#ff3f6c" />
            </TouchableOpacity>
          </View>
          <View style={styles.productsGrid}>
            {isLoading ? (
              <ActivityIndicator
                size="large"
                color="#ff3f6c"
                style={styles.loader}
              />
            ) : (
              products.map((product) => (
                <TouchableOpacity
                  key={product.id}
                  style={[styles.productCard, { width: productCardWidth }]}
                  onPress={() => handleProductPress(product.id)}
                >
                  <Image
                    source={{ uri: product.image }}
                    style={styles.productImage}
                    contentFit="cover"
                    contentPosition="top"
                  />
                  <View style={styles.productInfo}>
                    <Text style={styles.brandName}>{product.brand}</Text>
                    <Text style={styles.productName}>{product.name}</Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.productPrice}>{product.price}</Text>
                      <Text style={styles.discount}>{product.discount}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </View>
      <Modal
        visible={Boolean(selectedProduct)}
        animationType="slide"
        onRequestClose={() => setSelectedProduct(null)}
      >
        {selectedProduct && (
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={Platform.OS === "web"}
          >
            <View style={styles.modalWrapper}>
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setSelectedProduct(null)}
                >
                  <ArrowLeft size={20} color="#3e3e3e" />
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.modalBrand}>{selectedProduct.brand}</Text>
              </View>
              <Image
                source={{ uri: selectedProduct.image }}
                style={styles.modalImage}
                contentFit="cover"
                contentPosition="top"
              />
              <View style={styles.modalDetails}>
                <Text style={styles.modalTitle}>{selectedProduct.brand}</Text>
                <Text style={styles.modalSubtitle}>{selectedProduct.name}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.modalPrice}>{selectedProduct.price}</Text>
                  <Text style={styles.discount}>
                    {selectedProduct.discount}
                  </Text>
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
                  onPress={() => {
                    addToBag(selectedProduct, selectedSize);
                    setBagNotice(`${selectedProduct.name} added to Bag`);
                  }}
                >
                  <ShoppingBag size={18} color="#fff" />
                  <Text style={styles.bagButtonText}>ADD TO BAG</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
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
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
  },
  loader: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    paddingTop: Platform.OS === "web" ? 18 : 50,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  logo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  searchButton: {
    padding: 8,
  },
  banner: {
    width: "100%",
    overflow: "hidden",
  },
  section: {
    padding: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewAllText: {
    color: "#ff3f6c",
    fontSize: 14,
    fontWeight: "600",
  },
  categoriesScroll: {
    marginHorizontal: -15,
  },
  horizontalContent: {
    paddingHorizontal: 15,
    paddingBottom: Platform.OS === "web" ? 8 : 0,
  },
  categoryCard: {
    alignItems: "center",
    marginRight: 18,
    width: 82,
  },
  categoryImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    color: "#3e3e3e",
    textAlign: "center",
  },
  dealCard: {
    position: "relative",
    marginRight: 15,
    width: 210,
    height: 150,
    borderRadius: 12,
    overflow: "hidden",
  },
  dealImage: {
    width: "100%",
    height: "100%",
  },
  dealOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  dealTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  productImage: {
    width: "100%",
    aspectRatio: 3 / 4,
  },
  productInfo: {
    padding: 10,
  },
  brandName: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginBottom: 2,
  },
  productName: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  discount: {
    fontSize: 11,
    fontWeight: "600",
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
