import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBadge } from "./StatusBadge";

export interface Booking {
  id: number;
  slot_id: number;
  purpose: string;
  urgency: "normal" | "urgent";
  status: string;
  faculty_remarks: string | null;
  student_comment: string | null;
  slot_date: string;
  start_time_formatted: string;
  end_time_formatted: string;
  mode: "face_to_face" | "online";
  location: string;
  faculty_name: string;
  note_id: number | null;
  note_text: string | null;
  action_items: string | null;
  follow_up_status: string | null;
  note_comment: string | null;
}

interface Props {
  booking: Booking;
  onCancel?: (id: number) => void;
  onOpenNote?: (booking: Booking) => void;
}

export function BookingCard({ booking, onCancel, onOpenNote }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.faculty}>{booking.faculty_name}</Text>
        <StatusBadge status={booking.status} />
      </View>

      <Text style={styles.schedule}>
        {booking.slot_date} • {booking.start_time_formatted} – {booking.end_time_formatted}
      </Text>
      <Text style={styles.meta}>
        {booking.mode === "online" ? "Online" : "Face-to-Face"} • {booking.location}
      </Text>

      <View style={styles.box}>
        <View style={styles.purposeHeader}>
          <Text style={styles.boxLabel}>Consultation Purpose</Text>
          <StatusBadge status={booking.urgency} />
        </View>
        <Text style={styles.boxText}>{booking.purpose}</Text>
      </View>

      {booking.faculty_remarks ? (
        <View style={styles.remarksBox}>
          <Text style={styles.remarksLabel}>Faculty Remarks:</Text>
          <Text style={styles.remarksText}>{booking.faculty_remarks}</Text>
        </View>
      ) : null}

      {booking.note_id && onOpenNote ? (
        <Pressable style={styles.noteBtn} onPress={() => onOpenNote(booking)}>
          <Text style={styles.noteBtnText}>View Advising Notes & Action Items</Text>
        </Pressable>
      ) : null}

      {booking.status === "pending" && onCancel ? (
        <Pressable style={styles.cancelBtn} onPress={() => onCancel(booking.id)}>
          <Text style={styles.cancelBtnText}>Cancel Pending Request</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 14, elevation: 2 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  faculty: { fontSize: 16, fontWeight: "700", color: "#0F172A", flex: 1 },
  schedule: { fontSize: 14, fontWeight: "600", color: "#1E293B", marginTop: 6 },
  meta: { fontSize: 13, color: "#64748B", marginBottom: 10 },
  box: { backgroundColor: "#F8FAFC", padding: 10, borderRadius: 8, marginBottom: 8 },
  purposeHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  boxLabel: { fontSize: 12, fontWeight: "700", color: "#475569" },
  boxText: { fontSize: 14, color: "#0F172A" },
  remarksBox: { backgroundColor: "#EFF6FF", padding: 10, borderRadius: 8, marginBottom: 8 },
  remarksLabel: { fontSize: 12, fontWeight: "700", color: "#1E3A8A", marginBottom: 2 },
  remarksText: { fontSize: 13, color: "#1E40AF" },
  noteBtn: { backgroundColor: "#0F766E", paddingVertical: 10, borderRadius: 8, alignItems: "center", marginTop: 4 },
  noteBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  cancelBtn: {
    marginTop: 8,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    alignItems: "center",
  },
  cancelBtnText: { color: "#DC2626", fontWeight: "700", fontSize: 13 },
});