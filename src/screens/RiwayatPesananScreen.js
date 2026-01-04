import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CartContext } from "../../src/context/CartContext";
import { PesananContext } from "../../src/context/PesananContext";

export default function PesananScreen() {
  const router = useRouter();
  const { orders, lastAdded, clearLastAdded, removeOrder } =
    useContext(PesananContext);
  const { addToCart } = useContext(CartContext);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (lastAdded) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
        clearLastAdded();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [lastAdded]);

  const getColorForStatus = (status) => {
    switch (status) {
      case "Selesai":
        return "#22C55E";
      case "Dibatalkan":
        return "#F7D274"; // Orange/kuning muda sesuai gambar
      default:
        return "#FACC15"; // Kuning untuk "Sedang Diproses"
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Pesanan</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12 }}>
        {/* SUCCESS BANNER */}
        {showSuccess && lastAdded && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>
              ✅ Pesanan berhasil dibuat • {lastAdded.tanggal}
            </Text>
          </View>
        )}

        {/* LIST PESANAN */}
        {orders?.length > 0 ? (
          orders.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => router.push({ pathname: "/detailpesanan", params: { orderId: order.id } })}
            >
              {/* CARD HEADER */}
              <View style={styles.cardHeader}>
                <View style={styles.scooterIconContainer}>
                  <Ionicons name="bicycle-outline" size={20} color="#2E7D32" />
                </View>
                <View style={styles.headerTextContainer}>
                  <Text style={styles.tanggal}>
                    {order.tanggal || "02 Desember 2025 - 08.37 WIB"}
                  </Text>
                  <Text style={styles.kirimText}>
                    Dikirim Ke Alamat - {order.items?.length ?? 1} Pengiriman
                  </Text>
                </View>
              </View>

              {/* BODY (IMAGE + INFO) */}
              <View style={styles.cardBody}>
                <Image
                  source={{
                    uri:
                      order.items?.[0]?.gambar ||
                      order.items?.[0]?.image ||
                      "https://i.imgur.com/1bX5QH6.png",
                  }}
                  style={styles.image}
                />

                <View style={styles.info}>
                  <View
                    style={[
                      styles.status,
                      { backgroundColor: getColorForStatus(order.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>{order.status}</Text>
                  </View>

                  <Text style={styles.contactText}>
                    {order.contact || "0-23409-9099"}
                  </Text>

                  <Text numberOfLines={2} style={styles.namaProduk}>
                    {order.items?.[0]?.nama ||
                      order.items?.[0]?.name ||
                      "Strawbery Jepang (Ready)"}
                  </Text>

                  <Text style={styles.jumlah}>
                    {order.items?.length ?? 1} Produk
                  </Text>
                </View>
              </View>

              {/* BUTTON DI BAWAH */}
              <View style={styles.buttonWrapper}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {order.status === "Selesai" || order.status === "Dibatalkan" ? (
                    // ✅ For completed or cancelled orders: show single "Beli Lagi" button
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() => {
                        // add all items back to cart
                        (order.items || []).forEach((it) => {
                          const qty = it.qty || 1;
                          for (let i = 0; i < qty; i++) {
                            addToCart({
                              id: it.id || `${it.nama}-${Math.random()}`,
                              nama: it.nama || it.name,
                              harga: it.harga || it.price || 0,
                              image: it.gambar || it.image,
                              berat: it.berat,
                              jenis: it.jenis || it.category || "Sayuran",
                            });
                          }
                        });

                        router.push("/cart");
                      }}
                    >
                      <Text style={styles.buttonText}>Beli Lagi</Text>
                    </TouchableOpacity>
                  ) : (
                    // other statuses: keep full actions
                    <>
                      {/* BUTTON LIHAT - buka detail pesanan */}
                      <TouchableOpacity
                        style={styles.button}
                        onPress={() => {
                          router.push({
                            pathname: "/detailpesanan",
                            params: { orderId: order.id },
                          });
                        }}
                      >
                        <Text style={styles.buttonText}>Lihat</Text>
                      </TouchableOpacity>

                      {/* BUTTON LACAK - buka halaman lacak (hide for 'Sedang Diproses') */}
                      {order.status !== "Sedang Diproses" && (
                        <TouchableOpacity
                          style={styles.trackButton}
                          onPress={() => {
                            router.push({ pathname: "/lacak", params: { orderId: order.id } });
                          }}
                        >
                          <Text style={styles.trackButtonText}>Lacak</Text>
                        </TouchableOpacity>
                      )}

                      {/* BUTTON ULASAN - hanya untuk pesanan Selesai */}
                      {order.status === "Selesai" && (
                        <TouchableOpacity
                          style={styles.reviewButton}
                          onPress={() => {
                            router.push({ pathname: "/ulasan", params: { orderId: order.id } });
                          }}
                        >
                          <Text style={styles.reviewButtonText}>Ulasan</Text>
                        </TouchableOpacity>
                      )}

                      {/* BUTTON BATAL (tetap) */}
                      {order.status !== "Selesai" && order.status !== "Dibatalkan" && (
                        <TouchableOpacity
                          style={styles.cancelButton}
                          onPress={() => removeOrder(order.id)}
                        >
                          <Text style={styles.cancelButtonText}>Batal</Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                </View>
              </View>

            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.emptyText}>Tidak ada riwayat pesanan.</Text>
        )}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  header: {
    backgroundColor: "#2E7D32",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  successBanner: {
    backgroundColor: "#DCFCE7",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },

  successText: {
    color: "#166534",
    fontSize: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  scooterIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  headerTextContainer: {
    flex: 1,
  },

  tanggal: {
    fontSize: 12,
    color: "#333",
    marginBottom: 2,
  },

  kirimText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "400",
  },

  cardBody: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },

  image: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: "#f5f5f5",
  },

  info: {
    flex: 1,
  },

  status: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 6,
  },

  statusText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
  },

  contactText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },

  namaProduk: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },

  jumlah: {
    fontSize: 12,
    color: "#666",
  },

  buttonWrapper: {
    alignItems: "flex-end",
    marginTop: 4,
  },

  button: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#F97316",
  },

  buttonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#6B7280",
  },

  cancelButton: {
  paddingHorizontal: 20,
  paddingVertical: 8,
  borderRadius: 6,
  backgroundColor: "#E5E7EB", // abu muda
},

cancelButtonText: {
  color: "#374151",
  fontSize: 12,
  fontWeight: "600",
},

// track & review styles
trackButton: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 6,
  backgroundColor: '#E5E7EB',
  justifyContent: 'center',
},
trackButtonText: {
  color: '#374151',
  fontSize: 12,
  fontWeight: '600',
},

reviewButton: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 6,
  backgroundColor: '#22C55E',
  justifyContent: 'center',
},
reviewButtonText: {
  color: '#fff',
  fontSize: 12,
  fontWeight: '600',
},

});
