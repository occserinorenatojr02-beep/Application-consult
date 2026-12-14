import React, { useCallback, useLayoutEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiFetch } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../../components/Loading";

const PRIMARY = "#1E3A8A";
const PRIMARY_SOFT = "#DBEAFE";
const BG = "#F4F3EE";
const INK = "#0F172A";
const MUTED = "#64748B";

type IconName = keyof typeof Ionicons.glyphMap;

function getInitials(name?: string) {
  if (!name) return "S";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function notify(title: string, message: string) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

function comingSoon(feature: string) {
  notify(feature, "This feature is coming soon.");
}

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Custom header sa ubos, busa tagoon ang default header sa tab
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const loadProfile = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/me.php");
      if (!data) return;
      if (data.success) {
        setProfile(data.profile);
      } else {
        setError(data.message || "Failed to load profile.");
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
      loadProfile();
    }, [loadProfile])
  );

  function confirmLogout() {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to log out?")) {
        logout();
      }
      return;
    }
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: () => logout() },
    ]);
  }

  if (loading) return <Loading message="Loading profile..." />;

  const isActive = (profile?.account_status || "active") === "active";
  const roleLabel = profile?.role === "faculty" ? "Faculty" : "Student";

  const menu: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: "document-text-outline", label: "My Bookings", onPress: () => router.push("/bookings") },
    { icon: "calendar-outline", label: "Browse Slots", onPress: () => router.push("/slots") },
    { icon: "notifications-outline", label: "Notifications", onPress: () => comingSoon("Notifications") },
    { icon: "shield-checkmark-outline", label: "Privacy & Security", onPress: () => comingSoon("Privacy & Security") },
    { icon: "headset-outline", label: "Help & Support", onPress: () => comingSoon("Help & Support") },
    {
      icon: "information-circle-outline",
      label: "About IT304 Consultation",
      onPress: () =>
        notify("About", "IT304 1-on-1 Consultation System\nFaculty Advising & Booking Portal"),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadProfile();
          }}
        />
      }
    >
      {/* Title row */}
      <View style={styles.titleRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>My Profile</Text>
          <Text style={styles.subtitle}>Manage your account and settings.</Text>
        </View>
        <Pressable style={styles.gear} onPress={() => comingSoon("Settings")}>
          <Ionicons name="settings-outline" size={22} color={INK} />
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Avatar + info */}
      <View style={styles.userRow}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(profile?.full_name)}</Text>
          </View>
          <Pressable style={styles.editBadge} onPress={() => comingSoon("Edit Profile")}>
            <Ionicons name="pencil" size={13} color="#FFFFFF" />
          </Pressable>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.name} numberOfLines={2}>
            {profile?.full_name || "Student"}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {profile?.email || "N/A"}
          </Text>
          <View style={styles.idRow}>
            <Ionicons name="card-outline" size={15} color={INK} />
            <Text style={styles.idText} numberOfLines={1}>
              {profile?.student_id || "N/A"} • {profile?.department || "BSIT"}
            </Text>
          </View>
        </View>
      </View>

      {/* Status card */}
      <Pressable style={styles.statusCard} onPress={() => comingSoon("Account Details")}>
        <View style={styles.statusIcon}>
          <Ionicons name="ribbon" size={26} color={isActive ? PRIMARY : "#B91C1C"} />
        </View>
        <View style={styles.statusText}>
          <Text style={styles.statusTitle}>{roleLabel} Account</Text>
          <Text style={styles.statusSub}>{isActive ? "Active" : "Inactive"}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={INK} />
      </Pressable>

      {/* Menu */}
      <View style={styles.menuCard}>
        {menu.map((item, index) => (
          <Pressable
            key={item.label}
            style={({ pressed }) => [
              styles.menuRow,
              index < menu.length - 1 && styles.menuRowBorder,
              pressed && { backgroundColor: "#F8FAFC" },
            ]}
            onPress={item.onPress}
          >
            <Ionicons name={item.icon} size={24} color={INK} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={INK} />
          </Pressable>
        ))}
      </View>

      {/* Log out */}
      <Pressable
        style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.85 }]}
        onPress={confirmLogout}
      >
        <Ionicons name="log-out-outline" size={22} color={INK} />
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>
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
  error: { backgroundColor: "#FEE2E2", color: "#B91C1C", padding: 12, borderRadius: 10, marginBottom: 12 },

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  titleWrap: { flex: 1, marginRight: 12 },
  title: { fontSize: 26, fontWeight: "800", color: INK },
  subtitle: { fontSize: 13, color: MUTED, marginTop: 3, fontWeight: "600" },
  gear: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    ...CARD_SHADOW,
  },

  userRow: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
  avatarWrap: { marginRight: 16 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: PRIMARY_SOFT,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 34, fontWeight: "800", color: PRIMARY },
  editBadge: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: INK,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: BG,
  },
  userInfo: { flex: 1 },
  name: { fontSize: 22, fontWeight: "800", color: INK },
  email: { fontSize: 14, color: "#334155", marginTop: 4 },
  idRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  idText: { flex: 1, fontSize: 14, color: "#334155", fontWeight: "600" },

  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PRIMARY_SOFT,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  statusIcon: { width: 40, alignItems: "center", marginRight: 10 },
  statusText: { flex: 1 },
  statusTitle: { fontSize: 16, fontWeight: "800", color: INK },
  statusSub: { fontSize: 13, color: "#334155", marginTop: 2, fontWeight: "600" },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 18,
    ...CARD_SHADOW,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
  },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: "#EEF2F7" },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: "700", color: INK, marginLeft: 14 },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  logoutText: { fontSize: 16, fontWeight: "800", color: INK },
});