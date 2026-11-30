import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
  Animated,
  Easing,
  Dimensions,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// ⚡ DEV FLAG — set to false to restore real validation + gated buttons
const DEV_BYPASS = true;

// Below this window height we switch the brief to compact typography & a taller card
const COMPACT_BREAKPOINT = 720;

export default function IntroScreen({ navigation }) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isCompact = windowHeight < COMPACT_BREAKPOINT;

  const [phase, setPhase] = useState("landing");
  const [isSignup, setIsSignup] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  // ─── Yellow Box ───
  const yellowHeight = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const yellowTop = useRef(new Animated.Value(0)).current;
  const yellowLeft = useRef(new Animated.Value(0)).current;
  const yellowWidth = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const yellowRadius = useRef(new Animated.Value(0)).current;

  // ─── Landing (Optimized for Native Driver) ───
  const landingOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(20)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnTranslateY = useRef(new Animated.Value(30)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  // ─── Auth ───
  const authOpacity = useRef(new Animated.Value(0)).current;
  const authTranslateY = useRef(new Animated.Value(30)).current;
  const signupFade = useRef(new Animated.Value(0)).current;
  const signupSlide = useRef(new Animated.Value(20)).current;

  // ─── Brief ───
  const briefLogoOpacity = useRef(new Animated.Value(0)).current;
  const briefLogoTranslateY = useRef(new Animated.Value(-15)).current;
  const briefTextOpacity = useRef(new Animated.Value(0)).current;
  const briefTextTranslateY = useRef(new Animated.Value(25)).current;
  const briefButtonOpacity = useRef(new Animated.Value(0)).current;
  const briefButtonTranslateY = useRef(new Animated.Value(30)).current;

  // ─── Navigation guard ───
  const isNavigating = useRef(false);

  // Reset guard when we return to this screen
  useFocusEffect(
    useCallback(() => {
      isNavigating.current = false;
      setIsAnimating(false);
    }, []),
  );

  // ─── Tactile Button Handlers ───
  const handleBtnPressIn = () => {
    Animated.spring(btnScale, {
      toValue: 0.95,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };
  const handleBtnPressOut = () => {
    Animated.spring(btnScale, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  // ─── Landing entrance (Staggered & Native Driver Optimized) ───
  useEffect(() => {
    if (phase === "landing") {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 600,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(logoScale, {
            toValue: 1,
            friction: 7,
            tension: 60,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(titleOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(titleTranslateY, {
            toValue: 0,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(taglineOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(taglineTranslateY, {
            toValue: 0,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(btnOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(btnTranslateY, {
            toValue: 0,
            duration: 600,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, []);

  // ─── Landing → Auth ───
  const handleGetStarted = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    Animated.parallel([
      Animated.timing(yellowTop, {
        toValue: -SCREEN_HEIGHT,
        duration: 1000,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: false,
      }),
      Animated.timing(yellowHeight, {
        toValue: 0,
        duration: 1000,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: false,
      }),
      Animated.timing(landingOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 0.8,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(authOpacity, {
        toValue: 1,
        duration: 700,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(authTranslateY, {
        toValue: 0,
        duration: 700,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setPhase("auth");
      setIsAnimating(false);
    });
  };

  // ─── Auth → Brief (with DEV BYPASS) ───
  const handleAuth = () => {
    if ((!DEV_BYPASS && !validateForm()) || isAnimating) return;
    setIsAnimating(true);

    // Responsive card geometry — taller card on compact screens,
    // so the brief content always fits without scrolling.
    const CARD_MARGIN = 24;
    const CARD_TOP = windowHeight * 0.13;
    const CARD_WIDTH = windowWidth - CARD_MARGIN * 2;
    const CARD_HEIGHT = windowHeight * (isCompact ? 0.64 : 0.58);

    Animated.timing(authOpacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(yellowHeight, {
          toValue: windowHeight,
          duration: 400,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(yellowRadius, {
          toValue: 0,
          duration: 400,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(yellowTop, {
          toValue: 0,
          duration: 400,
          useNativeDriver: false,
        }),
        Animated.timing(yellowLeft, {
          toValue: 0,
          duration: 400,
          useNativeDriver: false,
        }),
        Animated.timing(yellowWidth, {
          toValue: windowWidth,
          duration: 400,
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(yellowHeight, {
          toValue: CARD_HEIGHT,
          duration: 800,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          useNativeDriver: false,
        }),
        Animated.timing(yellowTop, {
          toValue: CARD_TOP,
          duration: 800,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          useNativeDriver: false,
        }),
        Animated.timing(yellowLeft, {
          toValue: CARD_MARGIN,
          duration: 800,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          useNativeDriver: false,
        }),
        Animated.timing(yellowWidth, {
          toValue: CARD_WIDTH,
          duration: 800,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          useNativeDriver: false,
        }),
        Animated.timing(yellowRadius, {
          toValue: 32,
          duration: 800,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          useNativeDriver: false,
        }),
      ]),
    ]).start();

    setTimeout(() => setPhase("brief"), 400);

    Animated.parallel([
      Animated.timing(briefLogoOpacity, {
        toValue: 1,
        duration: 500,
        delay: 450,
        useNativeDriver: true,
      }),
      Animated.timing(briefLogoTranslateY, {
        toValue: 0,
        duration: 500,
        delay: 450,
        useNativeDriver: true,
      }),
      Animated.timing(briefTextOpacity, {
        toValue: 1,
        duration: 600,
        delay: 700,
        useNativeDriver: true,
      }),
      Animated.timing(briefTextTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 700,
        useNativeDriver: true,
      }),
      Animated.timing(briefButtonOpacity, {
        toValue: 1,
        duration: 500,
        delay: 900,
        useNativeDriver: true,
      }),
      Animated.timing(briefButtonTranslateY, {
        toValue: 0,
        duration: 500,
        delay: 900,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // ─── Social Auth (prototype placeholder) ───
  // Uses the native OS Alert to explain the flow, then proceeds via the same
  // handleAuth path. Replace the "Continue" onPress with the real provider
  // prompt (expo-auth-session) when OAuth is wired up.
  const handleSocialAuth = (provider) => {
    Alert.alert(
      `Continue with ${provider}`,
      `You'll be redirected to ${provider} to complete sign-in.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Continue", onPress: handleAuth },
      ],
    );
  };

  // ─── Brief → Locale (crossfade handled by React Navigation) ───
  const handleContinueToLocale = () => {
    if (isNavigating.current) return;
    isNavigating.current = true;
    navigation.navigate("Locale");
  };

  // ─── Sign in / Sign up toggle ───
  useEffect(() => {
    if (phase === "auth") {
      if (isSignup) {
        Animated.parallel([
          Animated.timing(signupFade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(signupSlide, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Animated.parallel([
          Animated.timing(signupFade, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(signupSlide, {
            toValue: 20,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }
  }, [isSignup, phase]);

  // ─── Form ───
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (isSignup) {
      if (!formData.username.trim())
        newErrors.username = "Username is required";
      if (!formData.confirmPassword)
        newErrors.confirmPassword = "Please confirm your password";
      else if (formData.password !== formData.confirmPassword)
        newErrors.confirmPassword = "Passwords do not match";
      if (!agreedToTerms) {
        Alert.alert(
          "Terms Required",
          "Please agree to the terms and conditions",
        );
        return false;
      }
    }
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Please enter a valid email";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <Animated.View
          style={{
            flex: 1,
            backgroundColor: phase === "brief" ? "#fff" : "#f7fbfb",
          }}
        >
          {/* ─── THE SINGLE YELLOW VIEW ─── */}
          <Animated.View
            style={[
              styles.yellowBox,
              {
                height: yellowHeight,
                top: yellowTop,
                left: yellowLeft,
                width: yellowWidth,
                borderRadius: yellowRadius,
              },
            ]}
          >
            {/* --- LANDING CONTENT --- */}
            {phase === "landing" && (
              <Animated.View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 20,
                  opacity: landingOpacity,
                }}
              >
                <Animated.Image
                  source={require("../assets/janjaruka-icon.png")}
                  style={[
                    styles.logoImage,
                    { opacity: logoOpacity, transform: [{ scale: logoScale }] },
                  ]}
                  resizeMode="contain"
                />
                <Animated.Text
                  style={[
                    styles.logoText,
                    {
                      opacity: titleOpacity,
                      transform: [{ translateY: titleTranslateY }],
                    },
                  ]}
                >
                  JANJARUKA
                </Animated.Text>
                <Animated.Text
                  style={[
                    styles.taglineText,
                    {
                      opacity: taglineOpacity,
                      transform: [{ translateY: taglineTranslateY }],
                    },
                  ]}
                >
                  Your Journey Starts Here
                </Animated.Text>
                <Animated.View
                  style={{
                    opacity: btnOpacity,
                    transform: [
                      { translateY: btnTranslateY },
                      { scale: btnScale },
                    ],
                    marginTop: 20,
                  }}
                >
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleGetStarted}
                    onPressIn={handleBtnPressIn}
                    onPressOut={handleBtnPressOut}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.buttonText}>Get Started</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color="#fff"
                      style={{ marginLeft: 10 }}
                    />
                  </TouchableOpacity>
                </Animated.View>
              </Animated.View>
            )}

            {/* --- BRIEF TEXT (inside yellow card, responsive) --- */}
            {phase === "brief" && (
              <Animated.View
                style={{
                  flex: 1,
                  paddingHorizontal: isCompact ? 22 : 28,
                  paddingVertical: isCompact ? 12 : 20,
                  justifyContent: "center",
                  opacity: briefTextOpacity,
                  transform: [{ translateY: briefTextTranslateY }],
                }}
              >
                <Text
                  style={[
                    styles.briefTitle,
                    {
                      fontSize: isCompact ? 18 : 22,
                      marginBottom: isCompact ? 10 : 16,
                    },
                  ]}
                >
                  Brief Introduction
                </Text>
                <Text
                  style={[
                    styles.briefText,
                    {
                      fontSize: isCompact ? 13 : 15,
                      lineHeight: isCompact ? 18 : 22,
                      marginBottom: isCompact ? 8 : 14,
                    },
                  ]}
                >
                  Welcome to <Text style={styles.highlight}>Janjaruka</Text>,
                  the smartest way to connect, share, and grow your community
                  bylaws.
                </Text>
                <View
                  style={[
                    styles.divider,
                    { marginVertical: isCompact ? 8 : 14 },
                  ]}
                />
                <Text
                  style={[
                    styles.briefText,
                    {
                      fontSize: isCompact ? 13 : 15,
                      lineHeight: isCompact ? 18 : 22,
                      marginBottom: isCompact ? 8 : 14,
                    },
                  ]}
                >
                  We are your go-to platform for creating, managing, and sharing
                  community rules in a simple, engaging way.
                </Text>
                <Text
                  style={[
                    styles.briefText,
                    {
                      fontSize: isCompact ? 13 : 15,
                      lineHeight: isCompact ? 18 : 22,
                      marginBottom: 0,
                    },
                  ]}
                >
                  We bridge the gap between complex legal language and everyday
                  life—demystifying local regulations to make them accessible
                  and collaborative for leaders, citizens, and organizations
                  alike.
                </Text>
              </Animated.View>
            )}
          </Animated.View>

          {/* --- BRIEF EXTRAS (Logo + Continue) --- */}
          {phase === "brief" && (
            <>
              <Animated.View
                style={[
                  styles.briefLogoContainer,
                  {
                    paddingTop: isCompact ? 12 : 20,
                    opacity: briefLogoOpacity,
                    transform: [{ translateY: briefLogoTranslateY }],
                  },
                ]}
              >
                <Text
                  style={[
                    styles.logoText,
                    {
                      fontSize: isCompact ? 32 : 38,
                      letterSpacing: isCompact ? 2 : 3,
                    },
                  ]}
                >
                  JANJARUKA
                </Text>
              </Animated.View>
              <Animated.View
                style={[
                  styles.briefButtonContainer,
                  {
                    bottom: isCompact ? 24 : 40,
                    opacity: briefButtonOpacity,
                    transform: [{ translateY: briefButtonTranslateY }],
                  },
                ]}
              >
                <TouchableOpacity
                  style={styles.briefButton}
                  onPress={handleContinueToLocale}
                  activeOpacity={0.8}
                >
                  <Text style={styles.briefButtonText}>Continue</Text>
                  <Text style={styles.briefArrow}>›</Text>
                </TouchableOpacity>
              </Animated.View>
            </>
          )}

          {/* --- AUTH FORM (mounted during animation to prevent blank gap) --- */}
          {(phase === "auth" || isAnimating) && (
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={{ height: 40 }} />
              <View
                style={{
                  paddingHorizontal: 30,
                  marginTop: 20,
                  paddingBottom: 40,
                }}
              >
                <Animated.Text
                  style={[styles.logoTextAuth, { opacity: authOpacity }]}
                >
                  JANJARUKA
                </Animated.Text>
                <Animated.View
                  style={{
                    opacity: authOpacity,
                    transform: [{ translateY: authTranslateY }],
                  }}
                  pointerEvents={isAnimating ? "none" : "auto"}
                >
                  <Text style={styles.formTitle}>
                    {isSignup
                      ? "Create a new account"
                      : "Sign in to your account"}
                  </Text>
                  {isSignup && (
                    <Animated.View
                      style={{
                        opacity: signupFade,
                        transform: [{ translateY: signupSlide }],
                      }}
                    >
                      <TextInput
                        style={[
                          styles.input,
                          errors.username && styles.inputError,
                        ]}
                        placeholder="Username"
                        placeholderTextColor="#aab3b6"
                        value={formData.username}
                        onChangeText={(text) =>
                          handleInputChange("username", text)
                        }
                      />
                      {errors.username && (
                        <Text style={styles.errorText}>{errors.username}</Text>
                      )}
                    </Animated.View>
                  )}
                  <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    placeholder="Email"
                    placeholderTextColor="#aab3b6"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={formData.email}
                    onChangeText={(text) => handleInputChange("email", text)}
                  />
                  {errors.email && (
                    <Text style={styles.errorText}>{errors.email}</Text>
                  )}
                  <View
                    style={[
                      styles.inputContainer,
                      errors.password && styles.inputError,
                    ]}
                  >
                    <TextInput
                      style={styles.inputWithIcon}
                      placeholder="Password"
                      placeholderTextColor="#aab3b6"
                      secureTextEntry={!showPassword}
                      value={formData.password}
                      onChangeText={(text) =>
                        handleInputChange("password", text)
                      }
                    />
                    <TouchableOpacity
                      style={styles.eyeButton}
                      onPress={() => setShowPassword(!showPassword)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={22}
                        color="#7f8c8d"
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password && (
                    <Text style={styles.errorText}>{errors.password}</Text>
                  )}
                  {isSignup && (
                    <Animated.View
                      style={{
                        opacity: signupFade,
                        transform: [{ translateY: signupSlide }],
                      }}
                    >
                      <View
                        style={[
                          styles.inputContainer,
                          errors.confirmPassword && styles.inputError,
                        ]}
                      >
                        <TextInput
                          style={styles.inputWithIcon}
                          placeholder="Confirm Password"
                          placeholderTextColor="#aab3b6"
                          secureTextEntry={!showConfirmPassword}
                          value={formData.confirmPassword}
                          onChangeText={(text) =>
                            handleInputChange("confirmPassword", text)
                          }
                        />
                        <TouchableOpacity
                          style={styles.eyeButton}
                          onPress={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name={
                              showConfirmPassword
                                ? "eye-off-outline"
                                : "eye-outline"
                            }
                            size={22}
                            color="#7f8c8d"
                          />
                        </TouchableOpacity>
                      </View>
                      {errors.confirmPassword && (
                        <Text style={styles.errorText}>
                          {errors.confirmPassword}
                        </Text>
                      )}
                      <TouchableOpacity
                        style={styles.checkboxRow}
                        onPress={() => setAgreedToTerms(!agreedToTerms)}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            agreedToTerms && styles.checkboxChecked,
                          ]}
                        >
                          {agreedToTerms && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </View>
                        <Text style={styles.checkboxText}>
                          Agree with terms
                        </Text>
                      </TouchableOpacity>
                    </Animated.View>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.authButton,
                      !DEV_BYPASS &&
                        isSignup &&
                        !agreedToTerms &&
                        styles.disabledButton,
                    ]}
                    onPress={handleAuth}
                    disabled={
                      (!DEV_BYPASS && isSignup && !agreedToTerms) || isAnimating
                    }
                    activeOpacity={0.8}
                  >
                    <Text style={styles.authButtonText}>
                      {isSignup ? "Sign up" : "Sign in"}
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.orText}>
                    {isSignup ? "or sign up with" : "or sign in with"}
                  </Text>
                  <View style={styles.socialRow}>
                    <TouchableOpacity
                      style={styles.socialBtn}
                      activeOpacity={0.7}
                      onPress={() => handleSocialAuth("Google")}
                    >
                      <Image
                        source={require("../assets/google.png")}
                        style={styles.socialIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.socialBtn}
                      activeOpacity={0.7}
                      onPress={() => handleSocialAuth("Facebook")}
                    >
                      <Image
                        source={require("../assets/facebook.png")}
                        style={styles.socialIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.socialBtn}
                      activeOpacity={0.7}
                      onPress={() => handleSocialAuth("X")}
                    >
                      <Image
                        source={require("../assets/x.png")}
                        style={styles.socialIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.toggleRow}>
                    <Text style={styles.toggleText}>
                      {isSignup
                        ? "Already have an account? "
                        : "Don't have an account? "}
                    </Text>
                    <TouchableOpacity onPress={() => setIsSignup(!isSignup)}>
                      <Text style={styles.toggleLink}>
                        {isSignup ? "Sign in" : "Create a new account"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  yellowBox: {
    position: "absolute",
    backgroundColor: "#ffd649",
    overflow: "hidden",
    shadowColor: "#003055",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  logoImage: {
    width: 130,
    height: 130,
    marginBottom: 30,
    shadowColor: "#003055",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
  logoText: {
    fontSize: 38,
    fontWeight: "900",
    color: "#003055",
    letterSpacing: 3,
    marginBottom: 8,
    textShadowColor: "rgba(0, 48, 85, 0.1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  taglineText: {
    fontSize: 14,
    color: "#003055",
    opacity: 0.8,
    fontWeight: "600",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#003055",
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#002140",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1,
  },
  logoTextAuth: {
    fontSize: 28,
    fontWeight: "900",
    color: "#003055",
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: "center",
  },
  formTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2c3e50",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    height: 55,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    paddingHorizontal: 25,
    marginBottom: 12,
    fontSize: 16,
    color: "#333",
    shadowColor: "#cfd8dc",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputContainer: {
    height: 55,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    paddingHorizontal: 25,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#cfd8dc",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputWithIcon: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: "#333",
    paddingVertical: 0,
  },
  eyeButton: { padding: 10, marginLeft: 10 },
  inputError: { borderColor: "#ff6b6b", backgroundColor: "#fff5f5" },
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 15,
    marginTop: -5,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 5,
    marginLeft: 5,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: "#17a39a",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: "#17a39a" },
  checkmark: { color: "#fff", fontSize: 16, fontWeight: "bold", top: 1 },
  checkboxText: { color: "#7f8c8d", fontSize: 15, fontWeight: "500" },
  authButton: {
    backgroundColor: "#ffd649",
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#ffd649",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  disabledButton: {
    opacity: 0.6,
    backgroundColor: "#e0e0e0",
    shadowOpacity: 0,
    elevation: 0,
  },
  authButtonText: {
    color: "#2c3e50",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  orText: {
    color: "#95a5a6",
    fontSize: 14,
    textAlign: "center",
    marginVertical: 24,
    fontWeight: "600",
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 25,
    marginBottom: 30,
  },
  socialBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#bdc3c7",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  socialIcon: { width: 28, height: 28 },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  toggleText: { color: "#7f8c8d", fontSize: 15 },
  toggleLink: {
    color: "#17a39a",
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 4,
  },
  briefLogoContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  briefTitle: {
    fontWeight: "800",
    color: "#003055",
    letterSpacing: 0.5,
  },
  briefText: {
    color: "#003055",
    opacity: 0.9,
  },
  highlight: { fontWeight: "800", opacity: 1 },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 48, 85, 0.15)",
  },
  briefButtonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 24,
    zIndex: 10,
  },
  briefButton: {
    backgroundColor: "#ffd649",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 20,
    shadowColor: "#003055",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    width: "100%",
    maxWidth: 320,
  },
  briefButtonText: {
    color: "#003055",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  briefArrow: {
    color: "#003055",
    fontSize: 26,
    marginLeft: 8,
    fontWeight: "400",
    lineHeight: 26,
  },
});
