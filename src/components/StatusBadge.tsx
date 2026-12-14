import React from "react";
import { StyleSheet, Text, View } from "react-native";

const COLORS: Record<string, { bg: string; text: string }> = {
  available: { bg: "#DCFCE7", text: "#166534" },
  booked: { bg: "#FEE2E2", text: "#991B1B" },
  closed: { bg: "#F1F5F9", text: "#475569" },
  pending: { bg: "#FEF3C7", text: "#92400E" },
  approved: { bg: "#DCFCE7", text: "#166534" },
  declined: { bg: "#FEE2E2", text: "#991B1B" },
  rescheduled: { bg: "#E0E7FF", text: "#3730A3" },
  completed: { bg: "#DBEAFE", text: "#1E40AF" },
  cancelled: { bg: "#F1F5F9", text: "#475569" },
  urgent: { bg: "#FEE2E2", text: "#B91C1C" },
  normal: { bg: "#E2E8F0", text: "#334155" },
};

export function StatusBadge({ status }: { status: string }) {
  const scheme = COLORS[status.toLowerCase()] || { bg: "#E2E8F0", text: "#334155" };
  return (
    <View style={[styles.badge, { backgroundColor: scheme.bg }]}>
      <Text style={[styles.text, { color: scheme.text }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: "flex-start" },
  text: { fontSize: 11, fontWeight: "800" },
});