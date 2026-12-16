import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { API_URL } from "./config";
//add the token to the request headers if it exists. If the response status is 401, remove the token from AsyncStorage and redirect to the login page.
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = await AsyncStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
// if the response status is 401, remove the token from AsyncStorage and redirect to the login page.
  if (response.status === 401) {
    await AsyncStorage.removeItem("token");
    router.replace("/login");
    return null;
  }

  return await response.json();
}