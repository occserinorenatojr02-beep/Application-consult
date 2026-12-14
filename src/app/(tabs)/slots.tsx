import React, { useCallback, useLayoutEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiFetch } from "../../api";
import { Loading } from "../../components/Loading";
import { Slot, SlotCard } from "../../components/SlotCard";

const PRIMARY = "#1E3A8A";
const PRIMARY_SOFT = "#DBEAFE";
const BG = "#F4F3EE";
const INK = "#0F172A";
const MUTED = "#64748B";

type IconName = keyof typeof Ionicons.glyphMap;

const FILTERS: { label: string; value: string; icon: IconName }[] = [
  { label: "All", value: "", icon: "apps-outline" },
  { label: "Face-to-Face", value: "face_to_face", icon: "people-outline" },
  { label: "Online", value: "online", icon: "videocam-outline" },
];

export default function BrowseSlotsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [modeFilter, setModeFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Custom header sa ubos, busa tagoon ang default header sa tab
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const loadSlots = useCallback(async () => {
    setError("");
    try {
      const query = modeFilter ? `?mode=${modeFilter}` : "";
      const data = await apiFetch(`/slots.php${query}`);
      if (!data) return;

      if (data.success) {
        setSlots(data.slots);
      } else {
        setError(data.message || "Failed to load available slots.");
      }
    } catch {
      setError("Network error while loading slots.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [modeFilter]);

  useFocusEffect(
    useCallback(() => {
      loadSlots();
    }, [loadSlots])
  );

  function handleSelectSlot(slot: Slot) {
    router.push({
      pathname: "/book-slot",
      params: {
        slot_id: String(slot.id),
        faculty_name: slot.faculty_name,
        slot_date: slot.slot_date,
        time_range: `${slot.start_time_formatted} - ${slot.end_time_formatted}`,
        mode: slot.mode,
        location: slot.location,
      },
    });
  }

  if (loading) return <Loading message="Fetching available slots..." />;

  const header = (
    <View>
      {/* Title row */}
      <View style={styles.titleRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>Browse Slots</Text>
          <Text style={styles.subtitle}>Pick a faculty schedule that fits your time.</Text>
        </View>
        <View style={styles.countPill}>
          <Ionicons name="calendar-outline" size={16} color={PRIMARY} />
          <Text style={styles.countText}>
            {slots.length} {slots.length === 1 ? "slot" : "slots"}
          </Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((item) => {
          const active = modeFilter === item.value;
          return (
            <Pressable
              key={item.label}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setModeFilter(item.value)}
            >
              <Ionicons name={item.icon} size={16} color={active ? "#FFFFFF" : MUTED} />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={slots}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: 32,
        }}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadSlots();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-clear-outline" size={34} color={PRIMARY} />
            </View>
            <Text style={styles.emptyTitle}>No Available Slots</Text>
            <Text style={styles.emptySub}>
              Pull down to refresh when faculty open new schedules.
            </Text>
          </View>
        }
        renderItem={({ item }) => <SlotCard slot={item} onBook={handleSelectSlot} />}
      />
    </View>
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

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  titleWrap: { flex: 1, marginRight: 12 },
  title: { fontSize: 26, fontWeight: "800", color: INK },
  subtitle: { fontSize: 13, color: MUTED, marginTop: 3, fontWeight: "600" },
  countPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    ...CARD_SHADOW,
  },
  countText: { fontSize: 13, fontWeight: "800", color: PRIMARY },

  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    ...CARD_SHADOW,
  },
  chipActive: { backgroundColor: PRIMARY },
  chipText: { fontSize: 13, fontWeight: "700", color: "#334155" },
  chipTextActive: { color: "#FFFFFF" },

  error: { backgroundColor: "#FEE2E2", color: "#B91C1C", padding: 12, borderRadius: 10, marginBottom: 12 },

  empty: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 36,
    paddingHorizontal: 20,
    ...CARD_SHADOW,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: PRIMARY_SOFT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 17, fontWeight: "800", color: INK },
  emptySub: { fontSize: 13, color: MUTED, marginTop: 4, textAlign: "center" },
});