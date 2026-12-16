import React, { useCallback, useLayoutEffect, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiFetch } from "../../api";
import { Booking, BookingCard } from "../../components/BookingCard";
import { Loading } from "../../components/Loading";

const PRIMARY = "#1E3A8A";
const PRIMARY_SOFT = "#DBEAFE";
const BG = "#F4F3EE";
const INK = "#0F172A";
const MUTED = "#64748B";

export default function MyBookingsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Consultation Notes Modal
  const [selectedNote, setSelectedNote] = useState<Booking | null>(null);
  const [ackComment, setAckComment] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Custom header sa ubos, busa tagoon ang default header sa tab
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const loadBookings = useCallback(async () => {
    setError("");
    try {
      const data = await apiFetch("/bookings.php");
      if (!data) return;

      if (data.success) {
        setBookings(data.bookings);
      } else {
        setError(data.message || "Failed to load bookings.");
      }
    } catch {
      setError("Network error while loading bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  async function cancelBooking(bookingId: number) {
    const data = await apiFetch("/booking_status.php", {
      method: "POST",
      body: JSON.stringify({ booking_id: bookingId, status: "cancelled" }),
    });
    if (data?.success) {
      loadBookings();
    } else if (data) {
      const message = data.message || "Unable to cancel.";
      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Error", message);
      }
    }
  }

  function handleCancelBooking(bookingId: number) {
    const message = "Cancel this pending booking and release the slot?";
    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        cancelBooking(bookingId);
      }
      return;
    }
    Alert.alert("Cancel Consultation", message, [
      { text: "Keep", style: "cancel" },
      { text: "Yes, Cancel", style: "destructive", onPress: () => cancelBooking(bookingId) },
    ]);
  }

  async function handleSaveNoteAck() {
    if (!selectedNote?.note_id || !ackComment.trim()) return;
    setSavingNote(true);
    try {
      const data = await apiFetch("/notes.php", {
        method: "POST",
        body: JSON.stringify({
          note_id: selectedNote.note_id,
          comment: ackComment.trim(),
        }),
      });
      if (data?.success) {
        setSelectedNote(null);
        setAckComment("");
        loadBookings();
      }
    } finally {
      setSavingNote(false);
    }
  }

  function closeModal() {
    setSelectedNote(null);
    setAckComment("");
  }

  if (loading) return <Loading message="Loading your bookings..." />;

  const header = (
    <View>
      <View style={styles.titleRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>My Bookings</Text>
          <Text style={styles.subtitle}>Track your consultations and advising notes.</Text>
        </View>
        <View style={styles.countPill}>
          <Ionicons name="document-text-outline" size={16} color={PRIMARY} />
          <Text style={styles.countText}>
            {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
          </Text>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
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
              loadBookings();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="document-text-outline" size={34} color={PRIMARY} />
            </View>
            <Text style={styles.emptyTitle}>No Bookings Found</Text>
            <Text style={styles.emptySub}>Open Browse Slots to reserve a 1-on-1 schedule.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            onCancel={handleCancelBooking}
            onOpenNote={(b) => {
              setSelectedNote(b);
              setAckComment(b.note_comment || "");
            }}
          />
        )}
      />

      {/* Consultation Note & Student Acknowledgment Modal */}
      <Modal visible={selectedNote !== null} animationType="slide" transparent onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={styles.overlayTouch} onPress={closeModal} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <View style={styles.sheetIcon}>
                <Ionicons name="reader-outline" size={22} color={PRIMARY} />
              </View>
              <Text style={styles.modalTitle}>Faculty Advising Log</Text>
              <Pressable onPress={closeModal} hitSlop={10}>
                <Ionicons name="close" size={24} color={INK} />
              </Pressable>
            </View>

            {selectedNote && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.sheetScroll}
              >
                <Text style={styles.heading}>Discussion Summary</Text>
                <Text style={styles.body}>{selectedNote.note_text}</Text>

                {selectedNote.action_items ? (
                  <>
                    <Text style={styles.heading}>Action Items</Text>
                    <Text style={styles.body}>{selectedNote.action_items}</Text>
                  </>
                ) : null}

                <View style={styles.followBadge}>
                  <Ionicons name="flag-outline" size={16} color={PRIMARY} />
                  <Text style={styles.followText}>
                    Follow-up: {(selectedNote.follow_up_status || "none").toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.heading}>Student Acknowledgment / Comment</Text>
                <TextInput
                  style={styles.input}
                  value={ackComment}
                  onChangeText={setAckComment}
                  placeholder="Write your acknowledgment..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  textAlignVertical="top"
                />

                <View style={styles.actions}>
                  <Pressable style={styles.closeBtn} onPress={closeModal}>
                    <Text style={styles.closeText}>Close</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.saveBtn, (savingNote || !ackComment.trim()) && { opacity: 0.6 }]}
                    onPress={handleSaveNoteAck}
                    disabled={savingNote || !ackComment.trim()}
                  >
                    <Text style={styles.saveText}>{savingNote ? "Saving..." : "Save Comment"}</Text>
                  </Pressable>
                </View>
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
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

  // Modal / bottom sheet
  overlay: { flex: 1, backgroundColor: "rgba(15,23,42,0.55)", justifyContent: "flex-end" },
  overlayTouch: { flex: 1 },
  sheet: {
    backgroundColor: BG,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: "88%",
  },
  sheetScroll: { flexGrow: 0 },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
    marginBottom: 14,
  },
  sheetHeader: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  sheetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PRIMARY_SOFT,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  modalTitle: { flex: 1, fontSize: 20, fontWeight: "800", color: INK },

  heading: { fontSize: 13, fontWeight: "800", color: "#334155", marginTop: 14, marginBottom: 6 },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: INK,
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    ...CARD_SHADOW,
  },
  followBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: PRIMARY_SOFT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
  },
  followText: { fontSize: 12, fontWeight: "800", color: PRIMARY },
  input: {
    minHeight: 90,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: INK,
  },
  actions: { flexDirection: "row", gap: 10, marginTop: 18, marginBottom: 4 },
  closeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  closeText: { fontWeight: "800", color: "#334155" },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    alignItems: "center",
  },
  saveText: { fontWeight: "800", color: "#FFFFFF" },
});