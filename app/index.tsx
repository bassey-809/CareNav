import { Redirect } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { login, resetPassword, signUp } from "@/lib/auth";

function getStrength(pwd: string) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

function errorText(code: string) {
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Wrong email or password.";
    case "auth/email-already-in-use":
      return "There is already an account with this email.";
    case "auth/weak-password":
      return "Password is too weak.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a bit and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export default function LoginScreen() {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (loading) return null;
  if (user) return <Redirect href="/(tabs)" />;

  const strength = getStrength(password);
  let strengthLabel = "weak";
  let strengthColor = colors.red;
  if (strength >= 4) {
    strengthLabel = "good";
    strengthColor = colors.green;
  } else if (strength === 3) {
    strengthLabel = "okay";
    strengthColor = "#9a6b12";
  }

  const switchMode = () => {
    setIsLogin(!isLogin);
    setPassword("");
    setConfirm("");
    setError("");
    setInfo("");
  };

  const submit = async () => {
    setError("");
    setInfo("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    if (!isLogin) {
      if (strength < 4) {
        setError("Use at least 8 characters with upper and lower case letters, a number and a symbol.");
        return;
      }
      if (password !== confirm) {
        setError("Passwords don't match.");
        return;
      }
    }

    setBusy(true);
    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
      }
      // no navigation here, the Redirect above kicks in once AuthContext gets the user
    } catch (e: any) {
      setError(errorText(e.code));
    }
    setBusy(false);
  };

  const forgot = async () => {
    setError("");
    setInfo("");
    if (!email) {
      setError("Type your email above first, then tap the link again.");
      return;
    }
    try {
      await resetPassword(email.trim());
      // firebase doesn't tell us if the email exists (enumeration protection), so word it carefully
      setInfo("If there is an account for " + email.trim() + ", a reset link is on its way.");
    } catch (e: any) {
      setError(errorText(e.code));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.wrap}>
          <Text style={styles.brand}>CareNav</Text>
          <Text style={styles.title}>
            {isLogin ? "Log in" : "Create an account"}
          </Text>
          <Text style={styles.intro}>
            Check your symptoms and find a hospital near you.
          </Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#9aa29e"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!busy}
          />

          <View style={styles.labelRow}>
            <Text style={styles.label}>Password</Text>
            <Pressable onPress={() => setShowPwd(!showPwd)}>
              <Text style={styles.small}>{showPwd ? "Hide" : "Show"}</Text>
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPwd}
            autoCapitalize="none"
            editable={!busy}
            onSubmitEditing={isLogin ? submit : undefined}
          />

          {!isLogin && password.length > 0 && (
            <Text style={[styles.hint, { color: strengthColor }]}>
              Strength: {strengthLabel}
            </Text>
          )}

          {!isLogin && (
            <>
              <Text style={styles.label}>Confirm password</Text>
              <TextInput
                style={styles.input}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry={!showPwd}
                autoCapitalize="none"
                editable={!busy}
              />
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {info ? <Text style={styles.info}>{info}</Text> : null}

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={submit}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.btnText}>
                {isLogin ? "Log in" : "Sign up"}
              </Text>
            )}
          </Pressable>

          {isLogin && (
            <Pressable onPress={forgot} style={styles.linkRow}>
              <Text style={styles.link}>Forgot your password?</Text>
            </Pressable>
          )}

          <View style={styles.switchRow}>
            <Text style={styles.muted}>
              {isLogin ? "New here? " : "Already have an account? "}
            </Text>
            <Pressable onPress={switchMode}>
              <Text style={styles.link}>
                {isLogin ? "Create an account" : "Log in"}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.note}>
          CareNav does not replace a doctor. In an emergency call 112.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 72,
    backgroundColor: colors.bg,
  },
  wrap: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  brand: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.green,
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  intro: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 6,
    marginBottom: 28,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 6,
    marginTop: 14,
  },
  small: {
    fontSize: 13,
    color: colors.green,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.text,
  },
  hint: {
    fontSize: 13,
    marginTop: 6,
  },
  error: {
    color: colors.red,
    fontSize: 14,
    marginTop: 16,
  },
  info: {
    color: colors.green,
    fontSize: 14,
    marginTop: 16,
  },
  btn: {
    backgroundColor: colors.green,
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 22,
  },
  btnPressed: {
    backgroundColor: colors.greenDark,
  },
  btnText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  linkRow: {
    marginTop: 16,
  },
  link: {
    color: colors.green,
    fontSize: 14,
    textDecorationLine: "underline",
  },
  switchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
  },
  note: {
    marginTop: "auto",
    paddingTop: 40,
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
  },
});
