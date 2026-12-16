import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Loading } from "../../components/Loading";

const ACTIVE_COLOR = "#1E3A8A";
const INACTIVE_COLOR = "#64748B";

export default function TabsLayout() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("token").then((token) => {
      setLoggedIn(token !== null);
    });
  }, []);

  if (loggedIn === null) {
    return <Loading message="Verifying access..." />;
  }

  if (!loggedIn) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        headerStyle: { backgroundColor: "#1E3A8A" },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Student Dashboard",
          tabBarLabel: "Dashboard",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="grid-outline"
              size={size}
              color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="slots"
        options={{
          title: "Browse Slots",
          tabBarLabel: "Browse Slots",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="calendar-outline"
              size={size}
              color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: "My Bookings",
          tabBarLabel: "My Bookings",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="document-text-outline"
              size={size}
              color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "My Profile",
          tabBarLabel: "Profile",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
            />
          ),
        }}
      />
    </Tabs>
  );
}