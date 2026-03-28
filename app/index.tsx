import { ThemedText } from "@/components/themed-text";
import { auth } from "../firebaseConfig";
import { ThemedView } from "@/components/themed-view";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  // State for showing/hiding password
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Password strength state
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    text: "",
    color: "#ff4444",
  });

  const translateY = useSharedValue(-400);

  useEffect(() => {
    translateY.value = withTiming(0, { duration: 800 });
    
    // Check if user is already logged in
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        console.log("User already logged in:", user.email);
        router.replace("/(tabs)");
      }
    });
    
    return () => unsubscribe();
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Password strength checker function
  const checkPasswordStrength = (pwd: string) => {
    let score = 0;
    let feedback = [];
    
    if (!pwd) {
      setPasswordStrength({ score: 0, text: "", color: "#ff4444" });
      return;
    }
    
    // Length check
    if (pwd.length >= 8) score++;
    else if (pwd.length > 0) feedback.push("At least 8 characters");
    
    // Uppercase check
    if (/[A-Z]/.test(pwd)) score++;
    else if (pwd.length > 0) feedback.push("Uppercase letter");
    
    // Lowercase check
    if (/[a-z]/.test(pwd)) score++;
    else if (pwd.length > 0) feedback.push("Lowercase letter");
    
    // Number check
    if (/[0-9]/.test(pwd)) score++;
    else if (pwd.length > 0) feedback.push("Number");
    
    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score++;
    else if (pwd.length > 0) feedback.push("Special character (!@#$%^&*)");
    
    // Determine strength based on score
    let strengthText = "";
    let strengthColor = "";
    
    if (score <= 2 && pwd.length > 0) {
      strengthText = `Weak - Needs: ${feedback.slice(0, 2).join(", ")}`;
      strengthColor = "#ff4444"; // Red
    } else if (score === 3) {
      strengthText = "Medium - Could be stronger";
      strengthColor = "#ffaa44"; // Yellow/Orange
    } else if (score >= 4) {
      strengthText = "Strong password!";
      strengthColor = "#44ff44"; // Green
    } else if (pwd.length === 0) {
      strengthText = "";
      strengthColor = "#ff4444";
    }
    
    setPasswordStrength({
      score: score,
      text: strengthText,
      color: strengthColor,
    });
  };

  // Handle password change
  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (!isLogin) {
      checkPasswordStrength(text);
    }
  };

  // LOGIN FUNCTION
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("Login successful:", userCredential.user.email);
      Alert.alert("Success", "Logged in successfully!");
      router.replace("/(tabs)");
    } catch (error: any) {
      console.log("Login error:", error.code);
      let errorMessage = "Login failed";
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = "Invalid email format";
          break;
        case 'auth/user-not-found':
          errorMessage = "No account found with this email";
          break;
        case 'auth/wrong-password':
          errorMessage = "Wrong password";
          break;
        default:
          errorMessage = error.message;
      }
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // SIGN UP FUNCTION
  const handleSignUp = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    
    if (passwordStrength.score < 4) {
      Alert.alert("Error", "Please use a stronger password (uppercase, lowercase, numbers, special characters)");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log("Sign up successful:", userCredential.user.email);
      Alert.alert("Success", "Account created successfully!");
      router.replace("/(tabs)");
    } catch (error: any) {
      console.log("Sign up error:", error.code);
      let errorMessage = "Sign up failed";
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = "Email already in use";
          break;
        case 'auth/invalid-email':
          errorMessage = "Invalid email format";
          break;
        case 'auth/weak-password':
          errorMessage = "Password is too weak";
          break;
        default:
          errorMessage = error.message;
      }
      Alert.alert("Sign Up Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    if (isLogin) {
      handleLogin();
    } else {
      handleSignUp();
    }
  };

  return (
    <ImageBackground
      source={require("@/assets/images/pexels-tkirkgoz-16679950.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable style={styles.overlay} onPress={Keyboard.dismiss} />
        <Animated.View style={[styles.formContainer, animatedStyle]}>
          <View style={styles.glassCard}>
            <ThemedText type="title" style={styles.title}>
              Hospital Diagnosis App
            </ThemedText>
            
            <ThemedText type="subtitle" style={styles.subtitle}>
              {isLogin ? "Login to diagnose" : "Create a strong password"}
            </ThemedText>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
              />
            </View>

            {/* Password Input with Strength Checker */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  <Ionicons
                    name={showPassword ? "eye" : "eye-off"}
                    size={22}
                    color="rgba(255, 255, 255, 0.7)"
                  />
                </TouchableOpacity>
              </View>
              
              {/* Password Strength Indicator */}
              {!isLogin && password.length > 0 && (
                <View style={styles.strengthContainer}>
                  <View style={styles.strengthBarContainer}>
                    <View 
                      style={[
                        styles.strengthBar,
                        { 
                          width: `${(passwordStrength.score / 5) * 100}%`,
                          backgroundColor: passwordStrength.color,
                          opacity: passwordStrength.score > 0 ? 1 : 0.3,
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                    {passwordStrength.text}
                  </Text>
                  {passwordStrength.score < 4 && password.length > 0 && (
                    <Text style={styles.passwordHint}>
                      Password must have: uppercase, lowercase, number, special character (!@#$%^&*)
                    </Text>
                  )}
                </View>
              )}
            </View>

            {/* Confirm Password Input */}
            {!isLogin && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.passwordWrapper}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm your password"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    <Ionicons
                      name={showConfirmPassword ? "eye" : "eye-off"}
                      size={22}
                      color="rgba(255, 255, 255, 0.7)"
                    />
                  </TouchableOpacity>
                </View>
                {!isLogin && confirmPassword.length > 0 && password !== confirmPassword && (
                  <Text style={styles.errorText}>Passwords do not match</Text>
                )}
              </View>
            )}

            {/* Forgot Password Link */}
            {isLogin && (
              <Pressable style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </Pressable>
            )}

            {/* Submit Button */}
            <Pressable
              style={[
                styles.button,
                !isLogin && passwordStrength.score < 4 && password.length > 0 && styles.buttonDisabled
              ]}
              onPress={handleSubmit}
              disabled={isLoading || (!isLogin && passwordStrength.score < 4 && password.length > 0)}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.buttonText}>
                  {isLogin ? "Login" : "Sign Up"}
                </Text>
              )}
            </Pressable>

            {/* Toggle between Login and Sign Up */}
            <Pressable
              style={styles.toggleButton}
              onPress={() => {
                setIsLogin(!isLogin);
                if (isLogin) {
                  // Reset password fields when switching to signup
                  setPassword("");
                  setConfirmPassword("");
                  setPasswordStrength({ score: 0, text: "", color: "#ff4444" });
                }
              }}
              disabled={isLoading}
            >
              <Text style={styles.toggleText}>
                {isLogin ? "Create new account" : "Already have an account? Login"}
              </Text>
            </Pressable>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                AI-Powered Diagnosis • Medicine Locator • Find Nearby Pharmacies
              </Text>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    marginTop: "auto",
    marginBottom: 30,
    alignItems: "center",
  },
  glassCard: {
    width: "100%",
    padding: 24,
    borderRadius: 28,
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    marginBottom: 8,
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 32,
    textAlign: "center",
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.85)",
  },
  inputContainer: {
    width: "100%",
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    width: "100%",
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    fontSize: 16,
    color: "#ffffff",
  },
  passwordWrapper: {
    position: "relative",
    width: "100%",
  },
  passwordInput: {
    width: "100%",
    padding: 14,
    paddingRight: 50,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    fontSize: 16,
    color: "#ffffff",
  },
  eyeIcon: {
    position: "absolute",
    right: 14,
    top: "50%",
    transform: [{ translateY: -11 }],
    padding: 4,
  },
  strengthContainer: {
    marginTop: 8,
    width: "100%",
  },
  strengthBarContainer: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 6,
  },
  strengthBar: {
    height: "100%",
    borderRadius: 2,
    transition: "width 0.3s ease",
  },
  strengthText: {
    fontSize: 11,
    marginBottom: 4,
    fontWeight: "500",
  },
  passwordHint: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    marginTop: 4,
  },
  errorText: {
    fontSize: 11,
    color: "#ff4444",
    marginTop: 4,
    marginLeft: 4,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 20,
    marginTop: -8,
  },
  forgotPasswordText: {
    color: "#0a7ea4",
    fontSize: 13,
    fontWeight: "500",
  },
  button: {
    width: "100%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#0a7ea4",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: "#666",
    opacity: 0.6,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  toggleButton: {
    paddingVertical: 12,
    marginBottom: 16,
  },
  toggleText: {
    color: "#0a7ea4",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "rgba(10,126,164,0.25)",
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#0a7ea4",
  },
  infoText: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
  },
});