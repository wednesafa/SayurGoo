import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useContext } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

import { CartContext } from "../context/CartContext";
import { FavoriteContext } from "../context/FavoriteContext";

import styles from "../styles/productCardStyles";

export default function ProductCard({ item, compact = false }) {
  const router = useRouter();
  const { addToCart } = useContext(CartContext);
  const { toggleFavorite, isFavorite } = useContext(FavoriteContext);

  // normalize fields so component works with different data shapes
  const displayId = item.id;
  const displayNama = item.nama || item.name;
  const displayHarga = item.harga || item.price;
  const displayImage = item.image || item.gambar;
  const displayBerat = item.berat || item.weight;
  const displayJenis = item.jenis || item.category;

  const favoriteId =
    typeof displayId === "string" && displayId.includes("-")
      ? displayId
      : `${(displayJenis || "")}-${displayId}`;

  const displayRating = item.rating ?? null;

  const handleAddToCart = () => {
    addToCart({
      id: displayId,
      nama: displayNama,
      harga: displayHarga,
      image: displayImage,
      berat: displayBerat,
      jenis: displayJenis,
    });
  };

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      activeOpacity={0.9}
      onPress={() =>
        router.push({
          pathname: "/detailproduct",
          params: { id: displayId },
        })
      }
    >
      {/* ❤️ FAVORITE */}
      <TouchableOpacity
        style={styles.heartIcon}
        onPress={(e) => {
          e.stopPropagation();
          toggleFavorite({
            id: favoriteId,
            name: displayNama,
            image: displayImage,
            category: displayJenis,
            harga: displayHarga,
            berat: displayBerat,
          });
        }}
      >
        <Ionicons
          name={isFavorite(favoriteId) ? "heart" : "heart-outline"}
          size={16}
          color={isFavorite(favoriteId) ? "#E53935" : "#999"}
        />
      </TouchableOpacity>

      {/* IMAGE */}
      <Image source={displayImage} style={[styles.image, compact && styles.cardCompactImage]} resizeMode="contain" />

      {/* RATING (below favorite, above product name) */}
      {displayRating ? (
        <View style={compact ? styles.ratingBoxCompact : styles.ratingBox} pointerEvents="none">
          <Text style={styles.ratingText}>⭐ {displayRating}</Text>
        </View>
      ) : null}

      {/* INFO */}
      <Text style={styles.name} numberOfLines={1}>
        {displayNama}
      </Text>
      <Text style={styles.weight}>{displayBerat}</Text>

      {/* PRICE + CART */}
      <View style={styles.bottomRow}>
        <Text style={styles.price}>
          Rp. {Number(displayHarga).toLocaleString()}
        </Text>

        {/* 🛒 ADD TO CART */}
        <TouchableOpacity
          style={styles.cartButton}
          onPress={handleAddToCart}
          activeOpacity={0.8}
        >
          <Image
            source={require("../../assets/images/carticons.png")}
            style={styles.cartIcon}
          />
          <Text style={styles.cartButtonText}>tambah</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
