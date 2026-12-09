import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";

export default function Signup() {
  const router = useRouter();
  const { signin } = useAuth();
  const [formdata, setformdata] = useState({
    fullname: "",
    email: "",
    password: "",
  });
  const [showpassword, setshowpassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, seterror] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const validateform = () => {
    let isvalid = true;
    const newerrors = {
      fullname: "",
      email: "",
      password: "",
    };

    if (!formdata.fullname.trim()) {
      newerrors.fullname = "Full name is required";
      isvalid = false;
    }

    if (!formdata.email.trim()) {
      newerrors.email = "Email is required";
      isvalid = false;
    } else if (!/\S+@\S+\.\S+/.test(formdata.email)) {
      newerrors.email = "Please enter a valid email";
      isvalid = false;
    }

    if (!formdata.password) {
      newerrors.password = "Password is required";
      isvalid = false;
    } else if (formdata.password.length < 8) {
      newerrors.password = "Password must be at least 8 characters";
      isvalid = false;
    }

    seterror(newerrors);
    return isvalid;
  };

  const handleSignup = async () => {
    if (!validateform()) return;
    try {
      setIsSubmitting(true);
      await signin(
        formdata.fullname.trim(),
        formdata.email.trim(),
        formdata.password,
      );
      router.replace("/");
    } catch (err) {
      seterror((prev) => ({
        ...prev,
        email: err instanceof Error ? err.message : "Signup failed",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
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
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Sign up to start shopping on Myntra
            </Text>

            <TextInput
              style={[
                styles.input,
                error.fullname ? styles.inputError : undefined,
              ]}
              placeholder="Full Name"
              placeholderTextColor="#999"
              value={formdata.fullname}
              onChangeText={(text) => {
                setformdata((prev) => ({ ...prev, fullname: text }));
                if (error.fullname) {
                  seterror((prev) => ({ ...prev, fullname: "" }));
                }
              }}
            />
            {error.fullname ? (
              <Text style={styles.errorText}>{error.fullname}</Text>
            ) : null}

            <TextInput
              style={[
                styles.input,
                error.email ? styles.inputError : undefined,
              ]}
              placeholder="Email"
              placeholderTextColor="#999"
              value={formdata.email}
              onChangeText={(text) => {
                setformdata((prev) => ({ ...prev, email: text }));
                if (error.email) {
                  seterror((prev) => ({ ...prev, email: "" }));
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            {error.email ? (
              <Text style={styles.errorText}>{error.email}</Text>
            ) : null}

            <View
              style={[
                styles.passwordContainer,
                error.password ? styles.inputError : undefined,
              ]}
            >
              <TextInput
                style={styles.passwordInput}
                placeholder="Password (min 8 characters)"
                placeholderTextColor="#999"
                value={formdata.password}
                onChangeText={(text) => {
                  setformdata((prev) => ({ ...prev, password: text }));
                  if (error.password) {
                    seterror((prev) => ({ ...prev, password: "" }));
                  }
                }}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!showpassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setshowpassword((prev) => !prev)}
                accessibilityLabel={
                  showpassword ? "Hide password" : "Show password"
                }
              >
                {showpassword ? (
                  <EyeOff size={20} color="#666" />
                ) : (
                  <Eye size={20} color="#666" />
                )}
              </TouchableOpacity>
            </View>
            {error.password ? (
              <Text style={styles.errorText}>{error.password}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.button}
              onPress={handleSignup}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerLinkRow}>
              <Text style={styles.footerPrompt}>Already have an account?</Text>
              <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
                <Text style={styles.footerLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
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
    height: Platform.OS === "web" ? 240 : 270,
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
    marginBottom: 12,
    fontSize: 16,
    color: "#3e3e3e",
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "#DC2626",
  },
  errorText: {
    fontSize: 12,
    color: "#DC2626",
    marginTop: -6,
    marginBottom: 12,
    marginLeft: 4,
    fontWeight: "500",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "transparent",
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
    letterSpacing: 0.6,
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
});
