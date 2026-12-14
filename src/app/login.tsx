import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { Loading } from "../components/Loading";
import { API_URL } from "../config";

const PRIMARY = "#1E3A8A";
const MUTED = "#64748B";

export default function LoginScreen() {
  const { login } = useAuth();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("student@ustp.edu.ph");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<"email" | "password" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("token").then((token) => {
      if (token) {
        router.replace("/dashboard");
      } else {
        setChecking(false);
      }
    });
  }, []);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError("Please enter your email/student ID and password.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res.success) {
        router.replace("/dashboard");
      } else {
        setError(res.message || "Invalid credentials.");
      }
    } catch (e) {
      console.log("LOGIN ERROR:", e, "API_URL:", API_URL);
      setError(`Cannot connect to server.\nURL: ${API_URL}/login.php\nError: ${String(e)}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return <Loading message="Checking saved session..." />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.circleBig} />
          <View style={styles.circleSmall} />

          <View style={styles.logo}>
            <Ionicons name="school-outline" size={38} color={PRIMARY} />
          </View>
          <Text style={styles.heroTitle}>Welcome back</Text>
          <Text style={styles.heroSubtitle}>
            1-on-1 Faculty Advising & Booking Portal
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Student Login</Text>
          <Text style={styles.cardSubtitle}>Sign in to book your consultation slot</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={20} color="#B91C1C" style={styles.errorIcon} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Email or Student ID</Text>
          <View style={[styles.inputWrap, focused === "email" && styles.inputFocused]}>
            <Ionicons
              name="mail-outline"
              size={20}
              color={focused === "email" ? PRIMARY : MUTED}
            />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused(null)}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="student@ustp.edu.ph"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={[styles.inputWrap, focused === "password" && styles.inputFocused]}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={focused === "password" ? PRIMARY : MUTED}
            />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused(null)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              onSubmitEditing={handleLogin}
              returnKeyType="go"
            />
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={MUTED}
              />
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.btn,
              pressed && styles.btnPressed,
              submitting && styles.btnDisabled,
            ]}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.btnText}>Log In</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFF" />
              </>
            )}
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>No account yet? </Text>
            <Link href="/register" style={styles.link}>
              Register here
            </Link>
          </View>
        </View>

        <Text style={styles.copyright}>
          University of Science and Technology of Southern Philippines
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F1F5F9" },
  scroll: { flexGrow: 1 },

  hero: {
    backgroundColor: PRIMARY,
    paddingTop: 70,
    paddingBottom: 90,
    paddingHorizontal: 24,
    alignItems: "center",
    overflow: "hidden",
  },
  circleBig: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.07)",
    top: -70,
    right: -60,
  },
  circleSmall: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.07)",
    bottom: -30,
    left: -40,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    elevation: 6,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 28, fontWeight: "800" },
  heroSubtitle: { color: "#BFDBFE", fontSize: 14, marginTop: 4, textAlign: "center" },

  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: -55,
    borderRadius: 20,
    padding: 24,
    elevation: 5,
    shadowColor: "#0F172A",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  cardTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  cardSubtitle: { fontSize: 13, color: MUTED, marginTop: 4, marginBottom: 20 },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorIcon: { marginRight: 8, marginTop: 1 },
  errorText: { flex: 1, color: "#B91C1C", fontSize: 13 },

  label: { fontSize: 13, fontWeight: "600", color: "#334155", marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  inputFocused: { borderColor: PRIMARY, backgroundColor: "#FFFFFF" },
  input: { flex: 1, paddingVertical: 13, paddingHorizontal: 10, fontSize: 15, color: "#0F172A" },

  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: PRIMARY,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 4,
    elevation: 3,
  },
  btnPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },

  divider: { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: "#E2E8F0" },
  dividerText: { marginHorizontal: 12, color: "#94A3B8", fontSize: 13 },

  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  footerText: { color: MUTED, fontSize: 14 },
  link: { color: PRIMARY, fontWeight: "700", fontSize: 14 },

  copyright: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 22,
    marginBottom: 28,
    paddingHorizontal: 30,
  },
});