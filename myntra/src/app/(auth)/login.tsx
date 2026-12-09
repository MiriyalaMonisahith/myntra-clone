import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { AlertCircle, Eye, EyeOff } from "lucide-react-native";
import React, { type ComponentRef, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim()) {
      setPopupMessage("Please enter your email address.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setPopupMessage("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setPopupMessage("Please enter your password.");
      return;
    }
    if (password.length < 8) {
      setPopupMessage("Password must be at least 8 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(email, password);
      router.replace("/");
    } catch (err) {
      setPopupMessage(
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToInputs = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={Platform.OS === "web"}
      >
        <View style={styles.innerWrapper}>
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop",
            }}
            style={styles.backgroundImage}
            contentFit="cover"
            contentPosition="top"
          />
          <View style={styles.formContainer}>
            <Text style={styles.title}>Welcome to Myntra</Text>
            <Text style={styles.subtitle}>Login to continue shopping</Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              onFocus={scrollToInputs}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                onFocus={scrollToInputs}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityLabel={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={20} color="#666" />
                ) : (
                  <Eye size={20} color="#666" />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>LOGIN</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerLinkRow}>
              <Text style={styles.footerPrompt}>
                Don&apos;t have an account?
              </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/signup")}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(popupMessage)}
        transparent
        animationType="fade"
        onRequestClose={() => setPopupMessage(null)}
      >
        <View style={styles.popupBackdrop}>
          <View style={styles.popupCard}>
            <AlertCircle size={32} color="#FF3F6C" />
            <Text style={styles.popupTitle}>Login Error</Text>
            <Text style={styles.popupMessage}>{popupMessage}</Text>
            <TouchableOpacity
              style={styles.popupButton}
              onPress={() => setPopupMessage(null)}
            >
              <Text style={styles.popupButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  innerWrapper: {
    flex: 1,
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
  },
  backgroundImage: {
    width: "100%",
    height: Platform.OS === "web" ? 260 : 300,
  },
  formContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    color: "#3e3e3e",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginBottom: 15,
  },
  passwordInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
    color: "#3e3e3e",
  },
  eyeIcon: {
    paddingHorizontal: 14,
  },
  button: {
    backgroundColor: "#ff3f6c",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  footerLinkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 20,
  },
  footerPrompt: {
    fontSize: 14,
    color: "#666",
  },
  footerLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ff3f6c",
  },
  popupBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  popupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 22,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },
  popupTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#282C3F",
    marginTop: 10,
  },
  popupMessage: {
    fontSize: 14,
    color: "#535766",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 20,
  },
  popupButton: {
    width: "100%",
    backgroundColor: "#FF3F6C",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  popupButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
