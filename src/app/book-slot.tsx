import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { apiFetch } from "../api";

export default function BookSlotScreen() {
  const params = useLocalSearchParams<{
    slot_id: string;
    faculty_name: string;
    slot_date: string;
    time_range: string;
    mode: string;
    location: string;
  }>();

  const [purpose, setPurpose] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "urgent">("normal");
  const [studentComment, setStudentComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirmBooking() {
    if (!purpose.trim()) {
      Alert.alert("Required", "Please enter your consultation purpose or agenda.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch("/bookings.php", {
        method: "POST",
        body: JSON.stringify({
          slot_id: Number(params.slot_id),
          purpose: purpose.trim(),
          urgency,
          student_comment: studentComment.trim(),
        }),
      });

      if (!data) return;

      if (data.success) {
        Alert.alert("Booking Submitted", data.message, [
          { text: "View My Bookings", onPress: () => router.replace("/bookings") },
        ]);
      } else {
        Alert.alert("Booking Failed", data.message || "Could not reserve slot.");
      }
    } catch {
      Alert.alert("Error", "Unable to connect to server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <View style={styles.summaryCard}>
        <Text style={styles.faculty}>{params.faculty_name}</Text>
        <Text style={styles.detail}>Date: {params.slot_date}</Text>
        <Text style={styles.detail}>Time: {params.time_range}</Text>
        <Text style={styles.detail}>
          Setup: {params.mode === "online" ? "Online" : "Face-to-Face"} ({params.location})
        </Text>
      </View>

      <Text style={styles.label}>Consultation Purpose / Agenda *</Text>
      <TextInput
        style={[styles.input, { height: 95, textAlignVertical: "top" }]}
        multiline
        value={purpose}
        onChangeText={setPurpose}
        placeholder="Describe your topic, project question, or academic concern..."
      />

      <Text style={styles.label}>Priority Level</Text>
      <View style={styles.row}>
        <Pressable
          style={[styles.pill, urgency === "normal" && styles.pillNormal]}
          onPress={() => setUrgency("normal")}
        >
          <Text style={[styles.pillText, urgency === "normal" && { color: "#FFF" }]}>Normal</Text>
        </Pressable>
        <Pressable
          style={[styles.pill, urgency === "urgent" && styles.pillUrgent]}
          onPress={() => setUrgency("urgent")}
        >
          <Text style={[styles.pillText, urgency === "urgent" && { color: "#FFF" }]}>Urgent</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Additional Note (Optional)</Text>
      <TextInput
        style={styles.input}
        value={studentComment}
        onChangeText={setStudentComment}
        placeholder="Optional note for the instructor"
      />

      <Pressable style={styles.submitBtn} onPress={handleConfirmBooking} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>Confirm 1-on-1 Booking</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  summaryCard: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 18, elevation: 2 },
  faculty: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginBottom: 6 },
  detail: { fontSize: 14, color: "#334155", marginTop: 3 },
  label: { fontSize: 13, fontWeight: "700", color: "#334155", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
    marginBottom: 16,
  },
  row: { flexDirection: "row", gap: 10, marginBottom: 16 },
  pill: { flex: 1, paddingVertical: 11, borderRadius: 8, borderWidth: 1, borderColor: "#CBD5E1", alignItems: "center", backgroundColor: "#FFF" },
  pillNormal: { backgroundColor: "#1E3A8A", borderColor: "#1E3A8A" },
  pillUrgent: { backgroundColor: "#DC2626", borderColor: "#DC2626" },
  pillText: { fontWeight: "700", color: "#334155" },
  submitBtn: { backgroundColor: "#1E3A8A", paddingVertical: 15, borderRadius: 10, alignItems: "center", marginTop: 6 },
  submitText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});