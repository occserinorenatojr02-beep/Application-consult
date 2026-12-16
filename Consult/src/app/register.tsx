import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { API_URL } from "../config";

const PRIMARY = "#1E3A8A";
const PRIMARY_SOFT = "#DBEAFE";
const MUTED = "#64748B";

const DEPARTMENTS = ["BSIT", "BSBA", "BSED", "BSBA FM"];
const STUDENT_ID_REGEX = /^\d{4}-\d-\d{5}$/;

type FieldKey = "fullName" | "studentId" | "department" | "email" | "password";
type IconName = keyof typeof Ionicons.glyphMap;

// Format: 2023-1-05191 (4 digits - 1 digit - 5 digits)
function formatStudentId(text: string, previous: string) {
  const digits = text.replace(/\D/g, "").slice(0, 10);
  const deleting = text.length < previous.length;

  let out = digits.slice(0, 4);
  if (digits.length >= 4) out += "-";
  if (digits.length >= 5) out += digits.slice(4, 5) + "-";
  if (digits.length >= 6) out += digits.slice(5, 10);

  // Kung nag-backspace, ayaw ibalik ang dash sa katapusan
  if (deleting) out = out.replace(/-$/, "");
  return out;
}

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [deptOpen, setDeptOpen] = useState(false);
  const [dropPos, setDropPos] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<FieldKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const triggerRef = useRef<React.ElementRef<typeof View>>(null);

  function goToLogin() {
    router.replace("/login");
  }

  function showSuccess(message: string) {
    if (Platform.OS === "web") {
      window.alert(message);
      goToLogin();
      return;
    }
    Alert.alert("Success", message, [{ text: "Log In", onPress: goToLogin }]);
  }

  function openDropdown() {
    triggerRef.current?.measureInWindow((x, y, w, h) => {
      setDropPos({ x, y, w, h });
      setDeptOpen(true);
    });
  }

  async function handleRegister() {
    if (!STUDENT_ID_REGEX.test(studentId)) {
      setError("Student ID must follow the format 2023-1-05191.");
      return;
    }
    if (!department) {
      setError("Please select your department.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/register.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          student_id: studentId.trim(),
          department: department.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await response.json();

      if (data.success) {
        showSuccess(data.message || "Account created. You can now log in.");
      } else {
        setError(data.message || "Registration failed.");
      }
    } catch (e) {
      setError(`Cannot connect to server.\nURL: ${API_URL}/register.php\nError: ${String(e)}`);
    } finally {
      setLoading(false);
    }
  }

  function renderField(config: {
    key: FieldKey;
    label: string;
    icon: IconName;
    value: string;
    onChange: (text: string) => void;
    placeholder?: string;
    email?: boolean;
    password?: boolean;
    numeric?: boolean;
    maxLength?: number;
  }) {
    const isFocused = focused === config.key;
    return (
      <>
        <Text style={styles.label}>{config.label}</Text>
        <View style={[styles.inputWrap, isFocused && styles.inputFocused]}>
          <Ionicons name={config.icon} size={20} color={isFocused ? PRIMARY : MUTED} />
          <TextInput
            style={styles.input}
            value={config.value}
            onChangeText={config.onChange}
            onFocus={() => setFocused(config.key)}
            onBlur={() => setFocused(null)}
            placeholder={config.placeholder}
            placeholderTextColor="#94A3B8"
            autoCapitalize={config.email || config.password ? "none" : "words"}
            autoCorrect={false}
            keyboardType={config.email ? "email-address" : config.numeric ? "number-pad" : "default"}
            secureTextEntry={config.password ? !showPassword : false}
            maxLength={config.maxLength}
          />
          {config.password ? (
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={MUTED}
              />
            </Pressable>
          ) : null}
        </View>
      </>
    );
  }

  function renderDepartmentDropdown() {
    return (
      <>
        <Text style={styles.label}>Section / Department</Text>
        <View ref={triggerRef} collapsable={false}>
          <Pressable
            style={[styles.inputWrap, deptOpen && styles.inputFocused, styles.dropdownTrigger]}
            onPress={openDropdown}
          >
            <Ionicons name="school-outline" size={20} color={deptOpen ? PRIMARY : MUTED} />
            <Text
              style={[styles.dropdownText, !department && styles.dropdownPlaceholder]}
              numberOfLines={1}
            >
              {department || "Select department"}
            </Text>
            <Ionicons name={deptOpen ? "chevron-up" : "chevron-down"} size={20} color={MUTED} />
          </Pressable>
        </View>

        {/* Overlay dropdown: dili maduso ang ubang fields */}
        <Modal
          visible={deptOpen}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setDeptOpen(false)}
        >
          <View style={styles.modalRoot}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setDeptOpen(false)} />
            <View
              style={[
                styles.dropdownList,
                { top: dropPos.y + dropPos.h + 4, left: dropPos.x, width: dropPos.w },
              ]}
            >
              {DEPARTMENTS.map((item, index) => {
                const selected = department === item;
                return (
                  <Pressable
                    key={item}
                    style={({ pressed }) => [
                      styles.dropdownItem,
                      index < DEPARTMENTS.length - 1 && styles.dropdownItemBorder,
                      selected && styles.dropdownItemSelected,
                      pressed && { backgroundColor: "#F8FAFC" },
                    ]}
                    onPress={() => {
                      setDepartment(item);
                      setDeptOpen(false);
                      setError("");
                    }}
                  >
                    <Text
                      style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}
                    >
                      {item}
                    </Text>
                    {selected ? <Ionicons name="checkmark" size={20} color={PRIMARY} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Modal>
      </>
    );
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
        {/* Hero with bubbles */}
        <View style={styles.hero}>
          <View style={styles.circleBig} />
          <View style={styles.circleSmall} />
          <View style={styles.circleTiny} />

          <View style={styles.logo}>
            <Ionicons name="person-add-outline" size={36} color={PRIMARY} />
          </View>
          <Text style={styles.heroTitle}>Create Account</Text>
          <Text style={styles.heroSubtitle}>Register to book 1-on-1 faculty consultations</Text>
        </View>

        {/* Form card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Student Registration</Text>
          <Text style={styles.cardSubtitle}>Fill in your details to get started</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={20} color="#B91C1C" style={styles.errorIcon} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {renderField({
            key: "fullName",
            label: "Full Name",
            icon: "person-outline",
            value: fullName,
            onChange: setFullName,
            placeholder: "Juan Dela Cruz",
          })}

          {renderField({
            key: "studentId",
            label: "Student ID",
            icon: "card-outline",
            value: studentId,
            onChange: (text) => setStudentId(formatStudentId(text, studentId)),
            placeholder: "2023-1-05191",
            numeric: true,
            maxLength: 12,
          })}

          {renderDepartmentDropdown()}

          {renderField({
            key: "email",
            label: "Institutional Email",
            icon: "mail-outline",
            value: email,
            onChange: setEmail,
            placeholder: "student@ustp.edu.ph",
            email: true,
          })}

          {renderField({
            key: "password",
            label: "Password (min. 6 chars)",
            icon: "lock-closed-outline",
            value: password,
            onChange: setPassword,
            placeholder: "Enter your password",
            password: true,
          })}

          <Pressable
            style={({ pressed }) => [
              styles.btn,
              pressed && styles.btnPressed,
              loading && styles.btnDisabled,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.btnText}>Register</Text>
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
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/login" style={styles.link}>
              Back to Login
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
    paddingTop: 64,
    paddingBottom: 86,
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
  circleTiny: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: 90,
    left: 28,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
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

  // Dropdown
  dropdownTrigger: { paddingVertical: 13 },
  dropdownText: { flex: 1, paddingHorizontal: 10, fontSize: 15, color: "#0F172A" },
  dropdownPlaceholder: { color: "#94A3B8" },
  modalRoot: { flex: 1 },
  dropdownList: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#0F172A",
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
  },
  dropdownItemBorder: { borderBottomWidth: 1, borderBottomColor: "#EEF2F7" },
  dropdownItemSelected: { backgroundColor: PRIMARY_SOFT },
  dropdownItemText: { fontSize: 15, fontWeight: "600", color: "#334155" },
  dropdownItemTextSelected: { color: PRIMARY, fontWeight: "800" },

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