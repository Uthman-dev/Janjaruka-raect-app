import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  FlatList,
  TextInput,
  Switch,
  Image,
  Animated,
  Easing,
  BackHandler,
  Linking,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const C = {
  neutral: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceTint: "#F0F4F8",
  navy: "#003055",
  navySoft: "#94A3B8",
  border: "#F1F5F9",
  yellow: "#FFD649",
  emergency: "#E63946",
  payBills: "#2A9D8F",
  report: "#F4A261",
};

const INITIAL_NOTIFICATIONS = [
  {
    id: "1",
    type: "alert",
    title: "Emergency alert in your area",
    body: "Flooding reported along Nairobi River. Avoid the area until further notice.",
    timestamp: "2 min ago",
    read: false,
  },
  {
    id: "2",
    type: "update",
    title: "New by-law passed",
    body: "Nairobi County Assembly passed the Business Licensing Amendment 2025.",
    timestamp: "1 hour ago",
    read: false,
  },
  {
    id: "3",
    type: "reminder",
    title: "Single Business Permit renewal",
    body: "Your SBP expires in 14 days. Renew to avoid penalties.",
    timestamp: "3 hours ago",
    read: false,
  },
  {
    id: "4",
    type: "system",
    title: "Welcome to Janjaruka",
    body: "Start exploring by-laws in your region today.",
    timestamp: "Yesterday",
    read: true,
  },
  {
    id: "5",
    type: "social",
    title: "Community post liked",
    body: "3 people found your comment on the waste management by-law helpful.",
    timestamp: "2 days ago",
    read: true,
  },
];
const NOTIF_ICONS = {
  alert: "warning-outline",
  update: "document-text-outline",
  reminder: "time-outline",
  system: "information-circle-outline",
  social: "people-outline",
};

const INITIAL_FAVOURITES = [
  {
    id: "1",
    name: "Business Licensing",
    icon: "briefcase-outline",
    subtitle: "4 services",
    description:
      "Formal commercial operations, premises, and trade compliance.",
  },
  {
    id: "2",
    name: "Parking & Traffic",
    icon: "car-outline",
    subtitle: "4 services",
    description: "Vehicle movement, public transport rules, and road usage.",
  },
  {
    id: "3",
    name: "Garbage Collection",
    icon: "trash-outline",
    subtitle: "Service · Solid Waste",
    description: "Segregation & pickup schedules",
  },
];

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or using Janjaruka, you agree to be bound by these Terms of Use. If you do not agree, please discontinue use of the platform immediately.",
  },
  {
    title: "2. Description of Service",
    body: "Janjaruka is a civic information platform that aggregates, simplifies, and presents county by-laws and regulatory guidance from Kenyan county assemblies. We are a reference tool — not a substitute for legal advice.",
  },
  {
    title: "3. User Responsibilities",
    body: "You agree to use Janjaruka only for lawful purposes, to provide accurate registration information, and not to submit false reports, impersonate officials, or attempt to disrupt the platform.",
  },
  {
    title: "4. Content Accuracy",
    body: "While we work closely with county officials to keep content current, by-laws are frequently amended. Always confirm critical information with the relevant county office.",
  },
  {
    title: "5. Privacy",
    body: "We collect minimal data required to operate the service: your region preferences, favourites, and optional profile details. We do not sell user data.",
  },
  {
    title: "6. Intellectual Property",
    body: "The Janjaruka name, logo, and design are protected. County by-laws themselves are public documents.",
  },
  {
    title: "7. Third-Party Links",
    body: "The platform may link to external county portals, payment gateways, or emergency services. We are not responsible for the content or practices of these third parties.",
  },
  {
    title: "8. Limitation of Liability",
    body: "To the maximum extent permitted by law, Janjaruka and its team shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform.",
  },
  {
    title: "9. Changes to Terms",
    body: "We may update these terms from time to time. Continued use after changes take effect constitutes acceptance.",
  },
  {
    title: "10. Contact",
    body: "Questions about these terms? Reach us at legal@janjaruka.co.ke.",
  },
];

const EMERGENCY_CONTACTS = [
  {
    id: "1",
    label: "Police Emergency",
    number: "999",
    icon: "shield-outline",
    desc: "24/7 nationwide",
  },
  {
    id: "2",
    label: "Ambulance",
    number: "999",
    icon: "medkit-outline",
    desc: "St John / Red Cross",
  },
  {
    id: "3",
    label: "Fire Brigade",
    number: "999",
    icon: "flame-outline",
    desc: "County fire service",
  },
  {
    id: "4",
    label: "County Hotline",
    number: "+254700000000",
    icon: "call-outline",
    desc: "Nairobi County",
  },
  {
    id: "5",
    label: "Gender Violence Hotline",
    number: "1195",
    icon: "heart-outline",
    desc: "GVRC free line",
  },
  {
    id: "6",
    label: "Childline Kenya",
    number: "116",
    icon: "people-outline",
    desc: "Child protection",
  },
];

const PAY_BILL_PORTALS = [
  {
    id: "1",
    label: "Land Rates",
    url: "https://ecitizen.go.ke",
    icon: "home-outline",
    desc: "Pay annual land rates",
  },
  {
    id: "2",
    label: "Single Business Permit",
    url: "https://ecitizen.go.ke",
    icon: "briefcase-outline",
    desc: "Renew SBP",
  },
  {
    id: "3",
    label: "Parking Fees",
    url: "https://ecitizen.go.ke",
    icon: "car-outline",
    desc: "Daily & seasonal",
  },
  {
    id: "4",
    label: "Water & Sewerage",
    url: "https://ecitizen.go.ke",
    icon: "water-outline",
    desc: "County water utility",
  },
  {
    id: "5",
    label: "Market Stall Rent",
    url: "https://ecitizen.go.ke",
    icon: "pricetag-outline",
    desc: "Monthly stall fee",
  },
];

const REPORT_CATEGORIES = [
  "Bribery & corruption",
  "Illegal dumping",
  "Broken streetlight",
  "Pothole / road damage",
  "Water leak",
  "Noise complaint",
  "Stray animals",
  "Building violation",
  "Other",
];

export default function MenuScreen({ navigation }) {
  const [phase, setPhase] = useState("menu");
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [favourites, setFavourites] = useState(INITIAL_FAVOURITES);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [locationServices, setLocationServices] = useState(true);
  const [biometricLogin, setBiometricLogin] = useState(false);

  // Profile form
  const [profileName, setProfileName] = useState("Empire_nyss");
  const [profileEmail, setProfileEmail] = useState("empire@janjaruka.co.ke");
  const [profilePhone, setProfilePhone] = useState("+254 700 000 000");

  // Report form
  const [reportCategory, setReportCategory] = useState(null);
  const [reportDescription, setReportDescription] = useState("");

  const headerAnim = useRef(new Animated.Value(0)).current;
  const profileAnim = useRef(new Animated.Value(0)).current;
  const quickActionsAnim = useRef(new Animated.Value(0)).current;
  const section1Anim = useRef(new Animated.Value(0)).current;
  const section2Anim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  const subTranslateX = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const subContentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(profileAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(quickActionsAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(section1Anim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(section2Anim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(footerAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const slide = (v, dist = 18) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] });

  const openSub = (route) => {
    setPhase(route);
    subTranslateX.setValue(SCREEN_WIDTH);
    subContentAnim.setValue(0);
    Animated.parallel([
      Animated.spring(subTranslateX, {
        toValue: 0,
        tension: 70,
        friction: 12,
        useNativeDriver: true,
      }),
      Animated.timing(subContentAnim, {
        toValue: 1,
        duration: 380,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeSub = useCallback(() => {
    Animated.parallel([
      Animated.timing(subTranslateX, {
        toValue: SCREEN_WIDTH,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(subContentAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setPhase("menu");
    });
  }, []);

  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phase !== "menu") {
        closeSub();
        return true;
      }
      return false;
    });
    return () => handler.remove();
  }, [phase, closeSub]);

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  const removeFavourite = (id) =>
    setFavourites((prev) => prev.filter((f) => f.id !== id));

  const closeSubAndNavigate = (routeName) => {
    Animated.parallel([
      Animated.timing(subTranslateX, {
        toValue: SCREEN_WIDTH,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(subContentAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setPhase("menu");
        navigation.navigate(routeName);
      }
    });
  };

  const dial = (number) => Linking.openURL(`tel:${number}`).catch(() => {});
  const openUrl = (url) => Linking.openURL(url).catch(() => {});

  const SubHeader = ({
    title,
    subtitle,
    rightAction,
    rightLabel,
    disabled,
  }) => (
    <View style={styles.subHeader}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={closeSub}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={24} color={C.navy} />
      </TouchableOpacity>
      <View style={styles.subTitleContainer}>
        <Text style={styles.subTitle}>{title}</Text>
        {subtitle ? <Text style={styles.subSubtitle}>{subtitle}</Text> : null}
      </View>
      {rightAction ? (
        <TouchableOpacity
          style={styles.headerAction}
          onPress={rightAction}
          activeOpacity={0.7}
          disabled={disabled}
        >
          <Text
            style={[
              styles.headerActionText,
              disabled && styles.headerActionTextDisabled,
            ]}
          >
            {rightLabel}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );

  // ─── Notifications ───
  const renderNotifications = () => {
    const unreadCount = notifications.filter((n) => !n.read).length;
    return (
      <>
        <SubHeader
          title="Notifications"
          subtitle={unreadCount > 0 ? `${unreadCount} unread` : undefined}
          rightAction={markAllRead}
          rightLabel="Read all"
          disabled={unreadCount === 0}
        />
        <Animated.View
          style={{
            flex: 1,
            opacity: subContentAnim,
            transform: [{ translateY: slide(subContentAnim, 16) }],
          }}
        >
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.notifCard, !item.read && styles.notifCardUnread]}
                activeOpacity={0.75}
                onPress={() => markRead(item.id)}
              >
                <View
                  style={[
                    styles.notifIconWrap,
                    item.type === "alert" && styles.notifIconWrapAlert,
                  ]}
                >
                  <Ionicons
                    name={NOTIF_ICONS[item.type]}
                    size={20}
                    color={C.navy}
                  />
                </View>
                <View style={styles.notifBody}>
                  <View style={styles.notifHeaderRow}>
                    <Text style={styles.notifTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {!item.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notifText} numberOfLines={2}>
                    {item.body}
                  </Text>
                  <Text style={styles.notifTimestamp}>{item.timestamp}</Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name="notifications-off-outline"
                    size={36}
                    color={C.navy}
                  />
                </View>
                <Text style={styles.emptyTitle}>You're all caught up</Text>
                <Text style={styles.emptyText}>
                  New alerts, updates and community activity will appear here.
                </Text>
              </View>
            }
          />
        </Animated.View>
      </>
    );
  };

  // ─── Favourites ───
  const renderFavourites = () => (
    <>
      <SubHeader
        title="Favourites"
        subtitle={
          favourites.length > 0 ? `${favourites.length} saved` : undefined
        }
      />
      <Animated.View
        style={{
          flex: 1,
          opacity: subContentAnim,
          transform: [{ translateY: slide(subContentAnim, 16) }],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {favourites.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="star-outline" size={36} color={C.navy} />
              </View>
              <Text style={styles.emptyTitle}>No favourites yet</Text>
              <Text style={styles.emptyText}>
                Star the by-laws and services you use most and they'll show up
                here.
              </Text>
              <TouchableOpacity
                style={styles.emptyCta}
                onPress={() => closeSubAndNavigate("Categories")}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyCtaText}>Browse Categories</Text>
                <Ionicons name="arrow-forward" size={18} color={C.navy} />
              </TouchableOpacity>
            </View>
          ) : (
            favourites.map((fav) => (
              <TouchableOpacity
                key={fav.id}
                style={styles.favCard}
                activeOpacity={0.85}
                onPress={() => closeSubAndNavigate("Categories")}
              >
                <View style={styles.favIconWrap}>
                  <Ionicons name={fav.icon} size={22} color={C.navy} />
                </View>
                <View style={styles.favBody}>
                  <Text style={styles.favTitle} numberOfLines={1}>
                    {fav.name}
                  </Text>
                  <Text style={styles.favSubtitle} numberOfLines={1}>
                    {fav.subtitle}
                  </Text>
                  <Text style={styles.favDesc} numberOfLines={2}>
                    {fav.description}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.starButton}
                  onPress={() => removeFavourite(fav.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="star" size={22} color={C.yellow} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </Animated.View>
    </>
  );

  // ─── Settings ───
  const renderSettings = () => {
    const ToggleRow = ({ label, description, value, onChange, isLast }) => (
      <View style={[styles.settingsRow, !isLast && styles.settingsRowBorder]}>
        <View style={styles.settingsBody}>
          <Text style={styles.settingsLabel}>{label}</Text>
          {description && (
            <Text style={styles.settingsDesc}>{description}</Text>
          )}
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: "#E2E8F0", true: C.yellow }}
          thumbColor={value ? C.navy : "#FFFFFF"}
          ios_backgroundColor="#E2E8F0"
        />
      </View>
    );
    const LinkRow = ({ label, icon, destructive, isLast }) => (
      <TouchableOpacity
        style={[styles.settingsRow, !isLast && styles.settingsRowBorder]}
        activeOpacity={0.6}
        onPress={() =>
          Alert.alert(label, `This would open the "${label}" flow.`)
        }
      >
        <View style={styles.settingsLinkIcon}>
          <Ionicons
            name={icon}
            size={20}
            color={destructive ? "#DC2626" : C.navy}
          />
        </View>
        <Text
          style={[
            styles.settingsLabel,
            destructive && { color: "#DC2626" },
            { flex: 1 },
          ]}
        >
          {label}
        </Text>
        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
      </TouchableOpacity>
    );
    return (
      <>
        <SubHeader title="Settings" />
        <Animated.View
          style={{
            flex: 1,
            opacity: subContentAnim,
            transform: [{ translateY: slide(subContentAnim, 16) }],
          }}
        >
          <ScrollView
            contentContainerStyle={styles.settingsContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionLabel}>Notifications</Text>
            <View style={styles.settingsCard}>
              <ToggleRow
                label="Push notifications"
                description="Alerts, updates and reminders"
                value={pushNotifications}
                onChange={setPushNotifications}
              />
              <ToggleRow
                label="Email notifications"
                description="Weekly digests and account activity"
                value={emailNotifications}
                onChange={setEmailNotifications}
                isLast
              />
            </View>
            <Text style={styles.sectionLabel}>Privacy & Security</Text>
            <View style={styles.settingsCard}>
              <ToggleRow
                label="Location services"
                description="Show by-laws near you"
                value={locationServices}
                onChange={setLocationServices}
              />
              <ToggleRow
                label="Biometric login"
                description="Use fingerprint or Face ID to sign in"
                value={biometricLogin}
                onChange={setBiometricLogin}
                isLast
              />
            </View>
            <Text style={styles.sectionLabel}>Account</Text>
            <View style={styles.settingsCard}>
              <LinkRow label="Change email" icon="mail-outline" />
              <LinkRow label="Change password" icon="key-outline" />
              <LinkRow
                label="Delete account"
                icon="trash-outline"
                destructive
                isLast
              />
            </View>
            <Text style={styles.footerVersion}>Janjaruka v1.0.0</Text>
          </ScrollView>
        </Animated.View>
      </>
    );
  };

  // ─── Terms ───
  const renderTerms = () => (
    <>
      <SubHeader title="Terms of Use" />
      <Animated.View
        style={{
          flex: 1,
          opacity: subContentAnim,
          transform: [{ translateY: slide(subContentAnim, 16) }],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.termsContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.termsMetaCard}>
            <View style={styles.termsMetaIcon}>
              <Ionicons name="document-text-outline" size={20} color={C.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.termsMetaTitle}>Last updated</Text>
              <Text style={styles.termsMetaDate}>14 November 2025</Text>
            </View>
          </View>
          {TERMS_SECTIONS.map((section, i) => (
            <View key={i} style={styles.termsSection}>
              <Text style={styles.termsSectionTitle}>{section.title}</Text>
              <Text style={styles.termsSectionBody}>{section.body}</Text>
            </View>
          ))}
          <View style={styles.agreeNote}>
            <Ionicons name="checkmark-circle" size={20} color={C.navy} />
            <Text style={styles.agreeText}>
              By continuing to use Janjaruka you accept these terms.
            </Text>
          </View>
        </ScrollView>
      </Animated.View>
    </>
  );

  // ─── About ───
  const renderAbout = () => {
    const values = [
      {
        icon: "bulb-outline",
        label: "Clarity",
        text: "Complex regulations, plain language.",
      },
      {
        icon: "people-outline",
        label: "Community",
        text: "Built with citizens, for citizens.",
      },
      {
        icon: "shield-checkmark-outline",
        label: "Trust",
        text: "Verified by county partners.",
      },
    ];
    const links = [
      {
        icon: "globe-outline",
        label: "janjaruka.co.ke",
        url: "https://janjaruka.co.ke",
      },
      {
        icon: "mail-outline",
        label: "hello@janjaruka.co.ke",
        url: "mailto:hello@janjaruka.co.ke",
      },
      {
        icon: "logo-twitter",
        label: "@janjaruka",
        url: "https://twitter.com/janjaruka",
      },
    ];
    return (
      <>
        <SubHeader title="About" />
        <Animated.View
          style={{
            flex: 1,
            opacity: subContentAnim,
            transform: [{ translateY: slide(subContentAnim, 16) }],
          }}
        >
          <ScrollView
            contentContainerStyle={styles.aboutContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.aboutHero}>
              <View style={styles.aboutHeroIconWrap}>
                <Image
                  source={require("../assets/janjaruka-icon.png")}
                  style={styles.aboutHeroIcon}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.aboutHeroTitle}>JANJARUKA</Text>
              <Text style={styles.aboutHeroTagline}>
                Your Journey Starts Here
              </Text>
              <View style={styles.versionBadge}>
                <Text style={styles.versionBadgeText}>v1.0.0</Text>
              </View>
            </View>
            <Text style={styles.sectionLabel}>Our Mission</Text>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutCardText}>
                Janjaruka makes Kenyan county by-laws accessible,
                understandable, and actionable — closing the gap between complex
                legal language and everyday civic life. We believe informed
                communities build stronger counties.
              </Text>
            </View>
            <Text style={styles.sectionLabel}>What We Value</Text>
            <View style={styles.aboutCard}>
              {values.map((v, i) => (
                <View
                  key={i}
                  style={[
                    styles.aboutValueRow,
                    i !== values.length - 1 && styles.aboutValueRowBorder,
                  ]}
                >
                  <View style={styles.aboutValueIcon}>
                    <Ionicons name={v.icon} size={20} color={C.navy} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.aboutValueLabel}>{v.label}</Text>
                    <Text style={styles.aboutValueText}>{v.text}</Text>
                  </View>
                </View>
              ))}
            </View>
            <Text style={styles.sectionLabel}>Connect</Text>
            <View style={styles.aboutCard}>
              {links.map((link, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.aboutLinkRow,
                    i !== links.length - 1 && styles.aboutValueRowBorder,
                  ]}
                  activeOpacity={0.6}
                  onPress={() => openUrl(link.url)}
                >
                  <View style={styles.aboutValueIcon}>
                    <Ionicons name={link.icon} size={20} color={C.navy} />
                  </View>
                  <Text style={styles.aboutLinkText}>{link.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.footerVersion}>Made with care in Nairobi</Text>
          </ScrollView>
        </Animated.View>
      </>
    );
  };

  // ─── Profile ───
  const renderProfile = () => (
    <>
      <SubHeader title="Profile" />
      <Animated.View
        style={{
          flex: 1,
          opacity: subContentAnim,
          transform: [{ translateY: slide(subContentAnim, 16) }],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.profileSubHero}>
            <View style={styles.profileSubAvatar}>
              <Ionicons name="person" size={44} color={C.navy} />
            </View>
            <Text style={styles.profileSubName}>{profileName}</Text>
            <Text style={styles.profileSubEmail}>{profileEmail}</Text>
          </View>

          <Text style={styles.sectionLabel}>Personal Information</Text>
          <View style={styles.profileFormCard}>
            <View style={styles.profileFormRow}>
              <Text style={styles.profileFormLabel}>Username</Text>
              <TextInput
                style={styles.profileFormInput}
                value={profileName}
                onChangeText={setProfileName}
                placeholderTextColor={C.navySoft}
              />
            </View>
            <View style={[styles.profileFormRow, styles.profileFormRowBorder]}>
              <Text style={styles.profileFormLabel}>Email</Text>
              <TextInput
                style={styles.profileFormInput}
                value={profileEmail}
                onChangeText={setProfileEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={C.navySoft}
              />
            </View>
            <View style={[styles.profileFormRow, styles.profileFormRowBorder]}>
              <Text style={styles.profileFormLabel}>Phone</Text>
              <TextInput
                style={styles.profileFormInput}
                value={profilePhone}
                onChangeText={setProfilePhone}
                keyboardType="phone-pad"
                placeholderTextColor={C.navySoft}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                "Profile saved",
                "Your profile details have been updated.",
              )
            }
          >
            <Text style={styles.primaryBtnText}>Save changes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert("Change avatar", "Photo picker would open here.")
            }
          >
            <Ionicons name="camera-outline" size={18} color={C.navy} />
            <Text style={styles.secondaryBtnText}>Change avatar</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </>
  );

  // ─── Emergency ───
  const renderEmergency = () => (
    <>
      <SubHeader title="Emergency" />
      <Animated.View
        style={{
          flex: 1,
          opacity: subContentAnim,
          transform: [{ translateY: slide(subContentAnim, 16) }],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emergencyBanner}>
            <View style={styles.emergencyBannerIcon}>
              <Ionicons name="warning" size={28} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencyBannerTitle}>
                In danger? Call now
              </Text>
              <Text style={styles.emergencyBannerText}>
                Tap any contact below to dial immediately
              </Text>
            </View>
          </View>

          {EMERGENCY_CONTACTS.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              style={styles.emergencyCard}
              activeOpacity={0.8}
              onPress={() => dial(contact.number)}
            >
              <View style={styles.emergencyIconWrap}>
                <Ionicons name={contact.icon} size={22} color="#FFFFFF" />
              </View>
              <View style={styles.emergencyBody}>
                <Text style={styles.emergencyLabel}>{contact.label}</Text>
                <Text style={styles.emergencyDesc}>{contact.desc}</Text>
              </View>
              <View style={styles.emergencyNumberBadge}>
                <Ionicons name="call" size={16} color={C.navy} />
                <Text style={styles.emergencyNumber}>{contact.number}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <Text style={styles.footerVersion}>
            All calls are free from any Kenyan network
          </Text>
        </ScrollView>
      </Animated.View>
    </>
  );

  // ─── Pay Bills ───
  const renderPayBills = () => (
    <>
      <SubHeader title="Pay Bills" />
      <Animated.View
        style={{
          flex: 1,
          opacity: subContentAnim,
          transform: [{ translateY: slide(subContentAnim, 16) }],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.payBillsBanner}>
            <View style={styles.payBillsBannerIcon}>
              <Ionicons name="card" size={26} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.payBillsBannerTitle}>County Payments</Text>
              <Text style={styles.payBillsBannerText}>
                Securely pay via eCitizen or county portals
              </Text>
            </View>
          </View>

          {PAY_BILL_PORTALS.map((portal) => (
            <TouchableOpacity
              key={portal.id}
              style={styles.payBillCard}
              activeOpacity={0.8}
              onPress={() => openUrl(portal.url)}
            >
              <View style={styles.payBillIconWrap}>
                <Ionicons name={portal.icon} size={22} color={C.navy} />
              </View>
              <View style={styles.payBillBody}>
                <Text style={styles.payBillLabel}>{portal.label}</Text>
                <Text style={styles.payBillDesc}>{portal.desc}</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={C.navySoft} />
            </TouchableOpacity>
          ))}

          <View style={styles.payBillsNote}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={C.navy}
            />
            <Text style={styles.payBillsNoteText}>
              Payments are handled by official county portals. Janjaruka never
              stores your card details.
            </Text>
          </View>
        </ScrollView>
      </Animated.View>
    </>
  );

  // ─── Report ───
  const renderReport = () => {
    const canSubmit = reportCategory && reportDescription.trim().length > 10;
    const submit = () => {
      Alert.alert(
        "Report submitted",
        `Category: ${reportCategory}\n\nThank you — your report has been sent to the county. You'll receive an update in Notifications.`,
        [
          {
            text: "OK",
            onPress: () => {
              setReportCategory(null);
              setReportDescription("");
              closeSub();
            },
          },
        ],
      );
    };
    return (
      <>
        <SubHeader title="Report an Issue" />
        <Animated.View
          style={{
            flex: 1,
            opacity: subContentAnim,
            transform: [{ translateY: slide(subContentAnim, 16) }],
          }}
        >
          <ScrollView
            contentContainerStyle={styles.reportContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.sectionLabel}>What's the issue?</Text>
            <View style={styles.reportCategoryGrid}>
              {REPORT_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.reportCategoryChip,
                    reportCategory === cat && styles.reportCategoryChipActive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setReportCategory(cat)}
                >
                  <Text
                    style={[
                      styles.reportCategoryText,
                      reportCategory === cat && styles.reportCategoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Description</Text>
            <View style={styles.reportTextareaWrap}>
              <TextInput
                style={styles.reportTextarea}
                value={reportDescription}
                onChangeText={setReportDescription}
                placeholder="Describe what you saw, where it happened, and any details that could help the county act."
                placeholderTextColor={C.navySoft}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>
            <Text style={styles.reportCharCount}>
              {reportDescription.length} characters (min 11)
            </Text>

            <TouchableOpacity
              style={styles.reportPhotoBtn}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert("Attach photo", "Camera picker would open here.")
              }
            >
              <Ionicons name="camera-outline" size={20} color={C.navy} />
              <Text style={styles.reportPhotoText}>
                Attach a photo (optional)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                !canSubmit && styles.primaryBtnDisabled,
              ]}
              activeOpacity={0.85}
              disabled={!canSubmit}
              onPress={submit}
            >
              <Text style={styles.primaryBtnText}>Submit report</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </>
    );
  };

  const renderSubScreen = () => {
    switch (phase) {
      case "notifications":
        return renderNotifications();
      case "favourites":
        return renderFavourites();
      case "settings":
        return renderSettings();
      case "terms":
        return renderTerms();
      case "about":
        return renderAbout();
      case "profile":
        return renderProfile();
      case "emergency":
        return renderEmergency();
      case "payBills":
        return renderPayBills();
      case "report":
        return renderReport();
      default:
        return null;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const favouritesCount = favourites.length;

  const menuItems = [
    {
      id: 1,
      name: "Notifications",
      icon: "notifications-outline",
      badge: unreadCount || undefined,
      route: "notifications",
    },
    {
      id: 2,
      name: "Favourites",
      icon: "star-outline",
      badge: favouritesCount || undefined,
      route: "favourites",
    },
    { id: 3, name: "Settings", icon: "settings-outline", route: "settings" },
  ];
  const bottomItems = [
    {
      id: 5,
      name: "Terms of use",
      icon: "document-text-outline",
      route: "terms",
    },
    {
      id: 6,
      name: "About",
      icon: "information-circle-outline",
      route: "about",
    },
  ];
  const quickActions = [
    {
      id: 1,
      name: "Emergency",
      icon: "call-outline",
      color: C.emergency,
      route: "emergency",
    },
    {
      id: 2,
      name: "Pay Bills",
      icon: "card-outline",
      color: C.payBills,
      route: "payBills",
    },
    {
      id: 3,
      name: "Report",
      icon: "megaphone-outline",
      color: C.report,
      route: "report",
    },
  ];

  const MenuItem = ({ item, isLast }) => (
    <TouchableOpacity
      style={[styles.menuItem, !isLast && styles.menuItemBorder]}
      activeOpacity={0.6}
      onPress={() => openSub(item.route)}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={item.icon} size={22} color={C.navy} />
      </View>
      <Text style={styles.menuText}>{item.name}</Text>
      {item.badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
      )}
      <Ionicons
        name="chevron-forward"
        size={18}
        color="#CBD5E1"
        style={{ marginLeft: "auto" }}
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <SafeAreaView style={styles.container}>
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [{ translateY: slide(headerAnim) }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={24} color={C.navy} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.menuTitle}>MENU</Text>
          </View>
          <View style={styles.spacer} />
        </Animated.View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.profileSection,
              {
                opacity: profileAnim,
                transform: [
                  { translateY: slide(profileAnim, 24) },
                  {
                    scale: profileAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.96, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.profileCard}
              activeOpacity={0.9}
              onPress={() => openSub("profile")}
            >
              <View style={styles.avatar}>
                <Ionicons name="person" size={32} color={C.navy} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileGreeting}>Welcome back</Text>
                <Text style={styles.profileName}>{profileName}</Text>
                <Text style={styles.profileSub}>Manage your account</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={C.navy}
                style={{ opacity: 0.6 }}
              />
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            style={[
              styles.quickActionsSection,
              {
                opacity: quickActionsAnim,
                transform: [{ translateY: slide(quickActionsAnim, 16) }],
              },
            ]}
          >
            <Text style={styles.sectionLabel}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  style={[
                    styles.quickActionCard,
                    {
                      backgroundColor: action.color,
                      shadowColor: action.color,
                    },
                  ]}
                  activeOpacity={0.85}
                  onPress={() => openSub(action.route)}
                >
                  <View style={styles.quickActionIconWrap}>
                    <Ionicons name={action.icon} size={26} color={C.navy} />
                  </View>
                  <Text style={styles.quickActionText}>{action.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.section,
              {
                opacity: section1Anim,
                transform: [{ translateY: slide(section1Anim, 16) }],
              },
            ]}
          >
            <Text style={styles.sectionLabel}>Account</Text>
            <View style={styles.listCard}>
              {menuItems.map((item, idx) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  isLast={idx === menuItems.length - 1}
                />
              ))}
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.section,
              {
                opacity: section2Anim,
                transform: [{ translateY: slide(section2Anim, 16) }],
              },
            ]}
          >
            <Text style={styles.sectionLabel}>Support</Text>
            <View style={styles.listCard}>
              {bottomItems.map((item, idx) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  isLast={idx === bottomItems.length - 1}
                />
              ))}
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.footer,
              {
                opacity: footerAnim,
                transform: [{ translateY: slide(footerAnim, 12) }],
              },
            ]}
          >
            <View style={styles.footerDivider} />
            <Text style={styles.versionText}>Version 1.0.0</Text>
            <Text style={styles.footerSubtext}>Built with care</Text>
            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialIcon} activeOpacity={0.7}>
                <Ionicons name="logo-twitter" size={18} color={C.navySoft} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialIcon} activeOpacity={0.7}>
                <Ionicons name="logo-facebook" size={18} color={C.navySoft} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialIcon} activeOpacity={0.7}>
                <Ionicons name="logo-instagram" size={18} color={C.navySoft} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {phase !== "menu" && (
        <Animated.View
          style={[
            styles.subOverlay,
            { transform: [{ translateX: subTranslateX }] },
          ]}
        >
          <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={{ flex: 1 }}
            >
              {renderSubScreen()}
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.neutral },
  container: { flex: 1, backgroundColor: C.neutral },
  subOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.neutral,
  },

  // Headers
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: { flex: 1, alignItems: "center" },
  subTitleContainer: { flex: 1, alignItems: "center" },
  menuTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  subTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.3,
  },
  subSubtitle: {
    fontSize: 11,
    color: C.navySoft,
    fontWeight: "600",
    marginTop: 2,
  },
  spacer: { width: 40 },
  headerAction: { width: 60, alignItems: "flex-end", paddingVertical: 8 },
  headerActionText: { fontSize: 13, fontWeight: "700", color: C.navy },
  headerActionTextDisabled: { color: "#CBD5E1" },

  // Menu
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  profileSection: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 22,
    padding: 18,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  profileInfo: { flex: 1 },
  profileGreeting: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navy,
    opacity: 0.7,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  profileSub: { fontSize: 12, color: C.navy, opacity: 0.7, fontWeight: "500" },
  quickActionsSection: { paddingHorizontal: 20, paddingTop: 24 },
  quickActionsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  quickActionCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: -0.2,
  },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 10,
    marginLeft: 4,
  },
  listCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  menuText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
    letterSpacing: -0.1,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    marginLeft: 8,
    backgroundColor: C.yellow,
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: C.navy },
  footer: { alignItems: "center", paddingTop: 32, paddingHorizontal: 20 },
  footerDivider: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.yellow,
    marginBottom: 16,
  },
  versionText: {
    fontSize: 13,
    color: C.navySoft,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  footerSubtext: {
    fontSize: 11,
    color: "#CBD5E1",
    marginTop: 4,
    fontWeight: "500",
    marginBottom: 16,
  },
  socialRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  socialIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },

  // Common
  listContent: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyCta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyCtaText: {
    fontSize: 14,
    fontWeight: "800",
    color: C.navy,
    marginRight: 8,
  },

  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.yellow,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 24,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.surface,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    marginLeft: 8,
  },

  // Notifications
  notifCard: {
    flexDirection: "row",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  notifCardUnread: { borderLeftWidth: 3, borderLeftColor: C.yellow },
  notifIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notifIconWrapAlert: { backgroundColor: "rgba(255, 214, 73, 0.35)" },
  notifBody: { flex: 1 },
  notifHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    flex: 1,
    letterSpacing: -0.1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.yellow,
    marginLeft: 8,
  },
  notifText: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 18,
    marginBottom: 6,
  },
  notifTimestamp: { fontSize: 11, color: C.navySoft, fontWeight: "600" },

  // Favourites
  favCard: {
    flexDirection: "row",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  favIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  favBody: { flex: 1, marginRight: 8 },
  favTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: -0.1,
  },
  favSubtitle: {
    fontSize: 11,
    color: C.navySoft,
    fontWeight: "600",
    marginTop: 2,
  },
  favDesc: { fontSize: 12, color: "#64748B", lineHeight: 16, marginTop: 4 },
  starButton: { padding: 4 },

  // Settings
  settingsContent: { padding: 20, paddingBottom: 40 },
  settingsCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 24,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  settingsRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  settingsBody: { flex: 1, marginRight: 12 },
  settingsLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
    letterSpacing: -0.1,
  },
  settingsDesc: {
    fontSize: 12,
    color: C.navySoft,
    fontWeight: "500",
    marginTop: 2,
  },
  settingsLinkIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  footerVersion: {
    fontSize: 12,
    color: C.navySoft,
    textAlign: "center",
    fontWeight: "600",
    marginTop: 8,
  },

  // Terms
  termsContent: { padding: 20, paddingBottom: 40 },
  termsMetaCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 16,
    padding: 14,
    marginBottom: 24,
  },
  termsMetaIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  termsMetaTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navy,
    opacity: 0.7,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  termsMetaDate: { fontSize: 15, fontWeight: "800", color: C.navy },
  termsSection: { marginBottom: 24 },
  termsSectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.2,
    marginBottom: 8,
  },
  termsSectionBody: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    fontWeight: "500",
  },
  agreeNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surfaceTint,
    borderRadius: 14,
    padding: 14,
    marginTop: 8,
  },
  agreeText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: C.navy,
    fontWeight: "600",
    lineHeight: 18,
  },

  // About
  aboutContent: { padding: 20, paddingBottom: 40 },
  aboutHero: {
    backgroundColor: C.yellow,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    marginBottom: 28,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  aboutHeroIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  aboutHeroIcon: { width: 56, height: 56 },
  aboutHeroTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: C.navy,
    letterSpacing: 3,
    marginBottom: 6,
  },
  aboutHeroTagline: {
    fontSize: 12,
    color: C.navy,
    opacity: 0.7,
    fontWeight: "600",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  versionBadge: {
    backgroundColor: "rgba(0, 48, 85, 0.12)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  versionBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: 0.3,
  },
  aboutCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 24,
  },
  aboutCardText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    fontWeight: "500",
    padding: 18,
  },
  aboutValueRow: { flexDirection: "row", alignItems: "center", padding: 16 },
  aboutValueRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  aboutValueIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  aboutValueLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 2,
  },
  aboutValueText: { fontSize: 12, color: C.navySoft, fontWeight: "500" },
  aboutLinkRow: { flexDirection: "row", alignItems: "center", padding: 16 },
  aboutLinkText: { flex: 1, fontSize: 14, fontWeight: "600", color: "#1E293B" },

  // Profile
  profileSubHero: {
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 22,
    padding: 24,
    marginBottom: 24,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  profileSubAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  profileSubName: {
    fontSize: 20,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.3,
  },
  profileSubEmail: {
    fontSize: 13,
    color: C.navy,
    opacity: 0.7,
    fontWeight: "500",
    marginTop: 4,
  },
  profileFormCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
  },
  profileFormRow: { paddingVertical: 14, paddingHorizontal: 18 },
  profileFormRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
  },
  profileFormLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navySoft,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  profileFormInput: {
    fontSize: 15,
    fontWeight: "600",
    color: C.navy,
    paddingVertical: 4,
  },

  // Emergency
  emergencyBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.emergency,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    shadowColor: C.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  emergencyBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  emergencyBannerTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  emergencyBannerText: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.85,
    fontWeight: "500",
  },
  emergencyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  emergencyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.emergency,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  emergencyBody: { flex: 1 },
  emergencyLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: -0.1,
  },
  emergencyDesc: {
    fontSize: 12,
    color: C.navySoft,
    fontWeight: "500",
    marginTop: 2,
  },
  emergencyNumberBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  emergencyNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: C.navy,
    marginLeft: 4,
  },

  // Pay Bills
  payBillsBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.payBills,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    shadowColor: C.payBills,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  payBillsBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  payBillsBannerTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  payBillsBannerText: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.85,
    fontWeight: "500",
  },
  payBillCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  payBillIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  payBillBody: { flex: 1 },
  payBillLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: -0.1,
  },
  payBillDesc: {
    fontSize: 12,
    color: C.navySoft,
    fontWeight: "500",
    marginTop: 2,
  },
  payBillsNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surfaceTint,
    borderRadius: 14,
    padding: 14,
    marginTop: 8,
  },
  payBillsNoteText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 12,
    color: C.navy,
    fontWeight: "500",
    lineHeight: 17,
  },

  // Report
  reportContent: { padding: 20, paddingBottom: 40 },
  reportCategoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  reportCategoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  reportCategoryChipActive: {
    backgroundColor: C.yellow,
    borderColor: C.yellow,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  reportCategoryText: { fontSize: 13, fontWeight: "600", color: "#475569" },
  reportCategoryTextActive: { color: C.navy, fontWeight: "800" },
  reportTextareaWrap: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 6,
  },
  reportTextarea: {
    minHeight: 110,
    fontSize: 14,
    color: C.navy,
    fontWeight: "500",
    lineHeight: 20,
  },
  reportCharCount: {
    fontSize: 11,
    color: C.navySoft,
    fontWeight: "600",
    textAlign: "right",
    marginBottom: 20,
  },
  reportPhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    marginBottom: 8,
  },
  reportPhotoText: {
    fontSize: 13,
    fontWeight: "600",
    color: C.navy,
    marginLeft: 8,
  },
});
