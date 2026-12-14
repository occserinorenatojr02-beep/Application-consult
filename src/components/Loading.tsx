import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export function Loading({ message = "Loading..." }: { message?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#1E3A8A" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  text: { marginTop: 10, fontSize: 14, color: "#64748B", fontWeight: "500" },
});