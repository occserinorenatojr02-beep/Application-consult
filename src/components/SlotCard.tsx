import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export interface Slot {
  id: number;
  faculty_id: number;
  faculty_name: string;
  faculty_department: string | null;
  slot_date: string;
  start_time_formatted: string;
  end_time_formatted: string;
  mode: "face_to_face" | "online";
  location: string;
  status: string;
}

export function SlotCard({ slot, onBook }: { slot: Slot; onBook: (slot: Slot) => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.faculty}>{slot.faculty_name}</Text>
        <View style={[styles.modePill, slot.mode === "online" ? styles.online : styles.f2f]}>
          <Text style={styles.modeText}>{slot.mode === "online" ? "ONLINE" : "FACE-TO-FACE"}</Text>
        </View>
      </View>

      <Text style={styles.dept}>{slot.faculty_department || "Faculty"}</Text>
      <Text style={styles.time}>
        {slot.slot_date} • {slot.start_time_formatted} – {slot.end_time_formatted}
      </Text>
      <Text style={styles.location}>Location: {slot.location}</Text>

      <Pressable style={styles.btn} onPress={() => onBook(slot)}>
        <Text style={styles.btnText}>Book 1-on-1 Consultation</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  faculty: { fontSize: 16, fontWeight: "700", color: "#0F172A", flex: 1 },
  modePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  online: { backgroundColor: "#E0F2FE" },
  f2f: { backgroundColor: "#DCFCE7" },
  modeText: { fontSize: 10, fontWeight: "800", color: "#0F172A" },
  dept: { fontSize: 13, color: "#64748B", marginTop: 2, marginBottom: 8 },
  time: { fontSize: 14, fontWeight: "600", color: "#1E293B" },
  location: { fontSize: 13, color: "#475569", marginTop: 4, marginBottom: 12 },
  btn: { backgroundColor: "#1E3A8A", paddingVertical: 11, borderRadius: 9, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
});