import React, { useCallback, useLayoutEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiFetch } from "../../api";
import { Loading } from "../../components/Loading";

// Usba ra ni nga colors kung gusto nimo ang lahi nga theme (pananglitan green: "#166534")
const PRIMARY = "#1E3A8A";
const PRIMARY_SOFT = "#DBEAFE";
const BG = "#F4F3EE";
const INK = "#0F172A";
const MUTED = "#64748B";

type IconName = keyof typeof Ionicons.glyphMap;

export default function StudentDashboardScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Gamiton nato ang custom header sa ubos, busa tagoon ang default header sa tab
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/me.php");
      if (!data) return;
      if (data.success) {
        setProfile(data.profile);
        setStats(data.stats);
      } else {
        setError(data.message || "Failed to load dashboard.");
      }
    } catch {
      setError("Cannot reach server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  if (loading) return <Loading message="Loading dashboard..." />;

  const firstName = (profile?.full_name || "Student").split(" ")[0];

  const statCards: { icon: IconName; label: string; value: number; tint: string; bg: string }[] = [
    { icon: "albums-outline", label: "Total Bookings", value: stats.total, tint: PRIMARY, bg: PRIMARY_SOFT },
    { icon: "time-outline", label: "Pending", value: stats.pending, tint: "#D97706", bg: "#FEF3C7" },
    { icon: "checkmark-circle-outline", label: "Approved", value: stats.approved, tint: "#16A34A", bg: "#DCFCE7" },
    { icon: "ribbon-outline", label: "Completed", value: stats.completed, tint: "#2563EB", bg: "#DBEAFE" },
  ];

  const bars = [
    { label: "Pending", value: stats.pending, color: "#D97706" },
    { label: "Approved", value: stats.approved, color: "#16A34A" },
    { label: "Completed", value: stats.completed, color: "#2563EB" },
  ];

  const actions: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: "calendar-outline", label: "Browse\nSlots", onPress: () => router.push("/slots") },
    { icon: "document-text-outline", label: "My\nBookings", onPress: () => router.push("/bookings") },
    { icon: "person-outline", label: "My\nProfile", onPress: () => router.push("/profile") },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadDashboard();
          }}
        />
      }
    >
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="school" size={22} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.brandTop}>IT304</Text>
            <Text style={styles.brandBottom}>Consultation</Text>
          </View>
        </View>
        <View style={styles.bell}>
          <Ionicons name="notifications-outline" size={22} color={INK} />
          {stats.pending > 0 ? <View style={styles.bellDot} /> : null}
        </View>
      </View>

      {/* Welcome */}
      <Text style={styles.welcome}>Welcome Back, {firstName}!</Text>
      <Text style={styles.welcomeSub}>
        {profile?.student_id || "N/A"} • {profile?.department || "BSIT"}
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Stat cards */}
      <View style={styles.grid}>
        {statCards.map((card) => (
          <View key={card.label} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: card.bg }]}>
              <Ionicons name={card.icon} size={22} color={card.tint} />
            </View>
            <Text style={styles.statNum}>{card.value}</Text>
            <Text style={styles.statLabel}>{card.label}</Text>
          </View>
        ))}
      </View>

      {/* Booking status */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Booking Status</Text>
        <Pressable onPress={() => router.push("/bookings")}>
          <Text style={styles.sectionLink}>View All ›</Text>
        </Pressable>
      </View>
      <View style={styles.panel}>
        {stats.total === 0 ? (
          <Text style={styles.emptyText}>No bookings yet. Browse slots to book your first consultation.</Text>
        ) : (
          bars.map((bar) => {
            const pct = Math.round((bar.value / stats.total) * 100);
            return (
              <View key={bar.label} style={styles.barRow}>
                <View style={styles.barTop}>
                  <Text style={styles.barLabel}>{bar.label}</Text>
                  <Text style={styles.barValue}>
                    {bar.value} ({pct}%)
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: bar.color }]} />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Quick actions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
      </View>
      <View style={styles.actionsRow}>
        {actions.map((a) => (
          <Pressable
            key={a.label}
            style={({ pressed }) => [styles.actionTile, pressed && { opacity: 0.85 }]}
            onPress={a.onPress}
          >
            <View style={styles.actionIcon}>
              <Ionicons name={a.icon} size={22} color={PRIMARY} />
            </View>
            <Text style={styles.actionLabel}>{a.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const CARD_SHADOW = {
  elevation: 2,
  shadowColor: "#0F172A",
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  brandTop: { fontSize: 15, fontWeight: "800", color: PRIMARY, lineHeight: 17 },
  brandBottom: { fontSize: 15, fontWeight: "800", color: PRIMARY, lineHeight: 17 },
  bell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    ...CARD_SHADOW,
  },
  bellDot: {
    position: "absolute",
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#F97316",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },

  welcome: { fontSize: 24, fontWeight: "800", color: INK },
  welcomeSub: { fontSize: 13, color: MUTED, marginTop: 3, marginBottom: 16, fontWeight: "600" },
  error: { backgroundColor: "#FEE2E2", color: "#B91C1C", padding: 12, borderRadius: 10, marginBottom: 12 },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    ...CARD_SHADOW,
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statNum: { fontSize: 26, fontWeight: "800", color: INK },
  statLabel: { fontSize: 13, color: MUTED, marginTop: 2, fontWeight: "600" },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: INK },
  sectionLink: { fontSize: 13, fontWeight: "700", color: PRIMARY },

  panel: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, ...CARD_SHADOW },
  emptyText: { color: MUTED, fontSize: 14, lineHeight: 20 },
  barRow: { marginBottom: 14 },
  barTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  barLabel: { fontSize: 13, fontWeight: "700", color: "#334155" },
  barValue: { fontSize: 13, fontWeight: "600", color: MUTED },
  barTrack: { height: 10, borderRadius: 5, backgroundColor: "#E2E8F0", overflow: "hidden" },
  barFill: { height: 10, borderRadius: 5 },

  actionsRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  actionTile: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    ...CARD_SHADOW,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: PRIMARY_SOFT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionLabel: { fontSize: 12, fontWeight: "700", color: "#334155", textAlign: "center" },
});