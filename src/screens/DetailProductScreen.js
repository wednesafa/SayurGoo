import { CartContext } from "@/src/context/CartContext";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useContext } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";


import { ALL_PRODUCTS } from "../data/AllProdukData";
import styles from "../styles/detailproductStyles";

export default function DetailProductScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { addToCart } = useContext(CartContext);

    let product;

    if (typeof id === 'string' && id.includes('-')) {
        const [kind, rawId] = id.split('-');
        const numId = Number(rawId);
        product = ALL_PRODUCTS.find(
            (item) => item.id === numId && item.jenis && item.jenis.toLowerCase().startsWith(kind.toLowerCase())
        );
    } else {
        product = ALL_PRODUCTS.find(
            (item) => item.id === Number(id) || item.id?.toString() === id
        );
    }

    if (!product) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Text>Product tidak ditemukan</Text>
            </View>
        );
    }

    // =====================
    // FUNGSI TAMBAH KE CART
    // =====================
    const addProductToCart = () => {
        addToCart({
            id: product.id,
            nama: product.nama,
            harga: product.harga,
            image: product.image,
            berat: product.berat,
            jenis: product.jenis,
        });
    };

    // =====================
    // BUTTON HANDLER
    // =====================
    const handleAddToCart = () => {
        addProductToCart();
    };

    const handleBuyNow = () => {
        // Prepare the single item for immediate checkout
        const buyItem = {
            id: product.id,
            nama: product.nama,
            harga: product.harga,
            image: product.image,
            berat: product.berat,
            jenis: product.jenis,
            qty: 1,
        };

        // Add to cart for consistency
        addProductToCart();

        // Navigate to checkout with the selected item as params
        router.push({ pathname: "/checkout", params: { items: JSON.stringify([buyItem]) } });
    };

    return (
        <View style={styles.container}>
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={22} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detail Produk</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* IMAGE */}
                <View style={styles.imageWrapper}>
                    <Image
                        source={product.image}
                        style={styles.productImage}
                        resizeMode="contain"
                    />
                </View>

                {/* CONTENT */}
                <View style={styles.contentCard}>
                    <Text style={styles.productName}>{product.nama}</Text>
                    <Text style={styles.productWeight}>{product.berat}</Text>

                    <Text style={styles.price}>
                        Rp {product.harga.toLocaleString()}
                    </Text>

                    <Text style={styles.description}>
                        {product.deskripsi || "Produk segar pilihan dengan kualitas terbaik."}
                    </Text>
                </View>
            </ScrollView>

            {/* BOTTOM BUTTON */}
            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={styles.addCartButton}
                    onPress={handleAddToCart}
                    activeOpacity={0.85}
                >
                    <Text style={styles.buttonText}>Masukkan Keranjang</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.buyNowButton}
                    onPress={handleBuyNow}
                    activeOpacity={0.85}
                >
                    <Text style={styles.buttonText}>Beli Sekarang</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
