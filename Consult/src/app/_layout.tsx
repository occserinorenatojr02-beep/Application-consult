import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="book-slot"
          options={{
            headerShown: true,
            title: "Book 1-on-1 Slot",
            headerStyle: { backgroundColor: "#1E3A8A" },
            headerTintColor: "#FFFFFF",
          }}
        />
      </Stack>
    </AuthProvider>
  );
}