import { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import Constants from "expo-constants";

const API_URL =
  (Constants.expoConfig?.extra as { apiUrl?: string })?.apiUrl ||
  "http://10.0.2.2:4000/api/v1";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: string;
  discountPrice: string | null;
  images: { url: string }[];
}

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/products?featured=true&limit=10`)
      .then((r) => r.json())
      .then((json) => setProducts(json?.data?.items ?? []))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>
          Sufyan<Text style={styles.accent}>Store</Text>
        </Text>
        <Text style={styles.tagline}>Fresh groceries, delivered fast</Text>
      </View>

      {loading && <ActivityIndicator size="large" color="#059669" style={{ marginTop: 40 }} />}
      {error && <Text style={styles.error}>Could not reach API at {API_URL}</Text>}

      <ScrollView contentContainerStyle={styles.grid}>
        {products.map((p) => {
          const price = p.discountPrice ?? p.price;
          return (
            <View key={p.id} style={styles.card}>
              <Image
                source={{ uri: p.images?.[0]?.url || "https://placehold.co/300x300?text=Product" }}
                style={styles.image}
              />
              <Text style={styles.name} numberOfLines={2}>
                {p.name}
              </Text>
              <Text style={styles.price}>Rs {Number(price).toLocaleString()}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { backgroundColor: "#059669", padding: 20, paddingTop: 30 },
  logo: { color: "#fff", fontSize: 24, fontWeight: "800" },
  accent: { color: "#a7f3d0" },
  tagline: { color: "#d1fae5", marginTop: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", padding: 8 },
  card: { width: "46%", margin: "2%", backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", padding: 8 },
  image: { width: "100%", height: 120, borderRadius: 8, backgroundColor: "#f1f5f9" },
  name: { fontWeight: "600", marginTop: 6, color: "#0f172a" },
  price: { fontWeight: "800", marginTop: 4, color: "#047857" },
  error: { color: "#b91c1c", textAlign: "center", margin: 20 },
});
