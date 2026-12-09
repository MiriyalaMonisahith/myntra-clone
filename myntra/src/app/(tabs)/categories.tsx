import { addToBag } from "@/constants/store";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ArrowLeft, Search, ShoppingBag, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { apiFetch } from "../../../utils/api";

interface CategoryProductItem {
  id: number;
  name: string;
  brand: string;
  price: number;
  discount: string;
  image: string;
}

interface CategoryItem {
  id: number;
  name: string;
  subcategories: string[];
  image: string | number;
  products: CategoryProductItem[];
}

const fallbackCategories: CategoryItem[] = [
  {
    id: 1,
    name: "Men",
    subcategories: [
      "T-Shirts",
      "Shirts",
      "Jeans",
      "Trousers",
      "Suits",
      "Activewear",
    ],
    image:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&auto=format&fit=crop",
    products: [
      {
        id: 1,
        name: "Casual White T-Shirt",
        brand: "Roadster",
        price: 499,
        discount: "60% OFF",
        image:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
      },
      {
        id: 2,
        name: "Denim Jacket",
        brand: "Levis",
        price: 2499,
        discount: "40% OFF",
        image:
          "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
      },
    ],
  },
  {
    id: 2,
    name: "Women",
    subcategories: [
      "Dresses",
      "Tops",
      "Ethnic Wear",
      "Western Wear",
      "Activewear",
    ],
    image: require("@/assets/images/women.jpg"),
    products: [
      {
        id: 3,
        name: "Summer Dress",
        brand: "ONLY",
        price: 1299,
        discount: "50% OFF",
        image:
          "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
      },
    ],
  },
  {
    id: 3,
    name: "Kids",
    subcategories: [
      "Boys Clothing",
      "Girls Clothing",
      "Infants",
      "Toys",
      "School Essentials",
    ],
    image:
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&auto=format&fit=crop",
    products: [],
  },
  {
    id: 4,
    name: "Beauty",
    subcategories: [
      "Makeup",
      "Skincare",
      "Haircare",
      "Fragrances",
      "Personal Care",
    ],
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop",
    products: [],
  },
  {
    id: 5,
    name: "Accessories",
    subcategories: ["Watches", "Bags", "Jewellery", "Sunglasses", "Belts"],
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop",
    products: [],
  },
];

export default function TabTwoScreen() {
  const router = useRouter();
  const [categories, setCategories] =
    useState<CategoryItem[]>(fallbackCategories);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null,
  );
  const [selectedProduct, setSelectedProduct] =
    useState<CategoryProductItem | null>(null);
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
        const remoteCats = catRes.ok
          ? ((await catRes.json()) as {
              name: string;
              subcategory?: string[];
              image: string;
            }[])
          : [];
        const remoteProds = prodRes.ok
          ? ((await prodRes.json()) as {
              productId?: string;
              name: string;
              brand: string;
              category?: string;
              price: number;
              discount?: string;
              images?: string[];
            }[])
          : [];

        if (!mounted || remoteCats.length === 0) return;
        const mapped: CategoryItem[] = remoteCats.map((c, idx) => {
          const matchedProducts: CategoryProductItem[] = remoteProds
            .filter(
              (p) =>
                (p.category || "").toLowerCase() === c.name.toLowerCase(),
            )
            .map((p, pIdx) => ({
              id: Number(p.productId) || pIdx + 1,
              name: p.name,
              brand: p.brand,
              price: Number(p.price),
              discount: p.discount || "",
              image: p.images?.[0] || "",
            }));
          const fallbackMatch = fallbackCategories.find(
            (fc) => fc.name.toLowerCase() === c.name.toLowerCase(),
          );
          return {
            id: idx + 1,
            name: c.name,
            subcategories: c.subcategory || fallbackMatch?.subcategories || [],
            image: c.image || fallbackMatch?.image || "",
            products:
              matchedProducts.length > 0
                ? matchedProducts
                : (fallbackMatch?.products ?? []),
          };
        });
        setCategories(mapped);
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

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
    setSearchQuery("");
  };

  const handleSubcategorySelect = (subcategory: string) => {
    setSelectedSubcategory(subcategory);
    setSearchQuery("");
  };

  const filtercategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.subcategories.some((subcategory) =>
        subcategory.toLowerCase().includes(searchQuery.toLowerCase()),
      ) ||
      category.products.some(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.brand.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
  );

  const selectedcategorydata = selectedCategory
    ? (categories.find((cat) => cat.id === selectedCategory) ?? null)
    : null;

  const renderProducts = (products: CategoryProductItem[]) => {
    return products.map((product) => (
      <TouchableOpacity
        key={product.id}
        style={styles.productCard}
        onPress={() => {
          router.push({
            pathname: "/product/[id]",
            params: { id: String(product.id) },
          });
        }}
      >
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          contentFit="cover"
          contentPosition="top"
        />
        <View style={styles.productInfo}>
          <Text style={styles.productBrand}>{product.brand}</Text>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>₹{product.price}</Text>
            <Text style={styles.productDiscount}>{product.discount}</Text>
          </View>
        </View>
      </TouchableOpacity>
    ));
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#ff3f6c" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Categories</Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#666" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for products, brands and more"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={handleSearch}
            />
            {searchQuery !== "" && (
              <TouchableOpacity onPress={clearSearch}>
                <X size={20} color="#666" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        <View style={styles.contentWrapper}>
          {!selectedCategory && (
            <View style={styles.categoriesGrid}>
              {filtercategories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryCard}
                  onPress={() => handleCategorySelect(category.id)}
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
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category.name}</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={Platform.OS === "web"}
                      style={styles.subcategoriesInlineScroll}
                    >
                      <View style={styles.subcategoriesRow}>
                        {category.subcategories.map((subcategory, index) => (
                          <TouchableOpacity
                            key={index}
                            style={styles.subcategoryTag}
                            onPress={() => handleSubcategorySelect(subcategory)}
                          >
                            <Text style={styles.subcategoryText}>
                              {subcategory}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {selectedcategorydata && (
            <View style={styles.selectedPanel}>
              <View style={styles.selectedHeader}>
                <TouchableOpacity onPress={() => setSelectedCategory(null)}>
                  <Text style={styles.backText}>Back to Categories</Text>
                </TouchableOpacity>
                <Text style={styles.categoryTitle}>
                  {selectedcategorydata.name}
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={Platform.OS === "web"}
                style={styles.subcategoriesScroll}
              >
                {selectedcategorydata.subcategories.map((sub, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.subcategoryButton,
                      selectedSubcategory === sub && styles.selectedSubcategory,
                    ]}
                    onPress={() => handleSubcategorySelect(sub)}
                  >
                    <Text
                      style={[
                        styles.subcategoryText,
                        selectedSubcategory === sub &&
                          styles.selectedSubcategoryText,
                      ]}
                    >
                      {sub}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {selectedcategorydata.products.length > 0 && (
                <View style={styles.productsRow}>
                  {renderProducts(selectedcategorydata.products)}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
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
                  <Text style={styles.backButtonText}>Back</Text>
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
                  <Text style={styles.modalPrice}>
                    ₹{selectedProduct.price}
                  </Text>
                  <Text style={styles.productDiscount}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loaderContainer: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
  },
  header: {
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "web" ? 18 : 50,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  searchContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "web" ? 10 : 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#3e3e3e",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  categoriesGrid: {
    padding: 15,
    gap: 14,
  },
  categoryCard: {
    flexDirection: "column",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    overflow: "hidden",
  },
  categoryImage: {
    width: "100%",
    height: 160,
  },
  categoryInfo: {
    padding: 14,
    gap: 10,
  },
  categoryName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  subcategoriesInlineScroll: {
    flexGrow: 0,
  },
  subcategoriesRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingBottom: Platform.OS === "web" ? 4 : 0,
  },
  subcategoriesScroll: {
    flexGrow: 0,
    marginBottom: 16,
    paddingBottom: Platform.OS === "web" ? 6 : 0,
  },
  subcategoryTag: {
    alignSelf: "flex-start",
    backgroundColor: "#f5f5f5",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  subcategoryButton: {
    backgroundColor: "#f5f5f5",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  selectedSubcategory: {
    backgroundColor: "#ff3f6c",
  },
  subcategoryText: {
    fontSize: 12,
    color: "#3e3e3e",
    fontWeight: "500",
  },
  selectedSubcategoryText: {
    color: "#fff",
  },
  selectedPanel: {
    padding: 15,
  },
  selectedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ff3f6c",
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  productsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  productCard: {
    width: 170,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: 180,
  },
  productInfo: {
    padding: 10,
  },
  productBrand: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3e3e3e",
  },
  productName: {
    fontSize: 12,
    color: "#666",
    marginVertical: 2,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3e3e3e",
  },
  productDiscount: {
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
  backButtonText: {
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
