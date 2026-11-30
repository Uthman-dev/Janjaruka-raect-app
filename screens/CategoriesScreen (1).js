import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Dimensions,
  Animated,
  Easing,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import ByLawQuestsScreen from "./ByLawQuestsScreen";
import questData from "../data/bylawQuestsData.json";
import { useQuestProgress } from "./useQuestProgress";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const isSmallScreen = SCREEN_WIDTH < 380;
const cardWidth = isSmallScreen ? SCREEN_WIDTH - 40 : (SCREEN_WIDTH - 56) / 2;
const isSmallDevice = SCREEN_HEIGHT < 700;
const MENU_WIDTH = Math.min(SCREEN_WIDTH * 0.84, 340);

// ─── 60-30-10 palette ───
const C = {
  neutral: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceTint: "#F0F4F8",
  navy: "#003055",
  navySoft: "#94A3B8",
  border: "#F1F5F9",
  yellow: "#FFD649",
};

export default function CategoriesScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Quest progress drives the yellow card's dynamic footer (badges count).
  const progress = useQuestProgress(questData.quizzes);

  const backPressAnim = useRef(new Animated.Value(1)).current;
  const menuPressAnim = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const searchAnim = useRef(new Animated.Value(0)).current;
  const featuredAnim = useRef(new Animated.Value(0)).current;
  const gridAnim = useRef(new Animated.Value(0)).current;
  const detailTranslateX = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const detailOpacity = useRef(new Animated.Value(1)).current;
  const detailHeaderAnim = useRef(new Animated.Value(0)).current;
  const detailListAnim = useRef(new Animated.Value(0)).current;
  const detailInfoAnim = useRef(new Animated.Value(0)).current;
  const menuAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(searchAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(featuredAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(gridAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const slide = (v, dist = 18) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] });

  const animatePress = (animValue, onPress) => {
    Animated.sequence([
      Animated.timing(animValue, {
        toValue: 0.88,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(animValue, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  // ─── STEP 1: "General" removed; its 5 services reassigned ───
  //   County Emergency Lines  → Public Nuisance & Health (card)
  //   Payments & Land Rates   → Building Controls (card)
  //   Public Complaints       → civicServices (hamburger menu + search)
  //   Public Participation    → civicServices (hamburger menu + search)
  //   County Directory        → civicServices (hamburger menu + search)
  const categories = [
    {
      id: 2,
      name: "Hawking & Informal Trade",
      icon: "storefront-outline",
      description:
        "Regulates street vendors, open-air markets, and temporary setups.",
      services: [
        {
          name: "Designated Trading Zones",
          icon: "map-outline",
          desc: "Approved locations & hours",
        },
        {
          name: "Display & Storage Rules",
          icon: "cube-outline",
          desc: "Structure sizes & storage limits",
        },
        {
          name: "Impoundment & Recovery",
          icon: "alert-circle-outline",
          desc: "Reclaim seized goods (Kanjo)",
        },
        {
          name: "Market Stall Allocation",
          icon: "pricetag-outline",
          desc: "Rent & transfer market stalls",
        },
      ],
    },
    {
      id: 3,
      name: "Parking & Traffic",
      icon: "car-outline",
      description:
        "Covers vehicle movement, public transport rules, and road usage.",
      services: [
        {
          name: "Parking Fees",
          icon: "ticket-outline",
          desc: "Daily & seasonal rates",
        },
        {
          name: "Clamping & Towing",
          icon: "lock-closed-outline",
          desc: "Fines & release procedures",
        },
        {
          name: "Matatu & Boda-Boda",
          icon: "bus-outline",
          desc: "Routes, stages & safety rules",
        },
        {
          name: "Obstruction & Double Parking",
          icon: "warning-outline",
          desc: "Penalties for blocked access",
        },
      ],
    },
    {
      id: 4,
      name: "Solid Waste & Environment",
      icon: "trash-outline",
      description:
        "Governs cleanliness, waste disposal, and environmental conservation.",
      services: [
        {
          name: "Garbage Collection",
          icon: "calendar-outline",
          desc: "Segregation & pickup schedules",
        },
        {
          name: "Illegal Dumping",
          icon: "alert-outline",
          desc: "Report littering & debris",
        },
        {
          name: "Drainage & Riverbanks",
          icon: "water-outline",
          desc: "Storm drains & riparian rules",
        },
        {
          name: "Tree Felling Permits",
          icon: "leaf-outline",
          desc: "Cut mature trees & green spaces",
        },
      ],
    },
    {
      id: 5,
      name: "Public Nuisance & Health",
      icon: "medkit-outline",
      description:
        "Focuses on residential peace, sanitation, and community wellbeing.",
      services: [
        {
          name: "Noise Pollution",
          icon: "volume-high-outline",
          desc: "Curfew hours & decibel limits",
        },
        {
          name: "Food Handler Certificates",
          icon: "restaurant-outline",
          desc: "Hygiene testing & inspections",
        },
        {
          name: "Pet Licensing",
          icon: "paw-outline",
          desc: "Register pets & vaccinations",
        },
        {
          name: "Public Sanitation",
          icon: "sparkles-outline",
          desc: "Report unsanitary premises",
        },
        {
          // Reassigned from "General"
          name: "County Emergency Lines",
          icon: "call-outline",
          desc: "Fire, ambulance, disaster & hotlines",
        },
      ],
    },
    {
      id: 6,
      name: "Business Licensing",
      icon: "briefcase-outline",
      description:
        "Covers formal commercial operations, premises, and trade compliance.",
      services: [
        {
          name: "Single Business Permit",
          icon: "document-text-outline",
          desc: "Apply & renew SBP",
        },
        {
          name: "Liquor Licensing",
          icon: "wine-outline",
          desc: "Bars, wines & spirits",
        },
        {
          name: "Outdoor Signage",
          icon: "pricetag-outline",
          desc: "Banners, billboards & ads",
        },
        {
          name: "Fire Safety Inspections",
          icon: "flame-outline",
          desc: "Extinguishers & certificates",
        },
      ],
    },
    {
      id: 7,
      name: "Building Controls",
      icon: "construct-outline",
      description:
        "Regulates property development, construction, and land use.",
      services: [
        {
          name: "Building Plan Approval",
          icon: "clipboard-outline",
          desc: "Architectural submissions",
        },
        {
          name: "Occupation Certificates",
          icon: "checkmark-circle-outline",
          desc: "Post-construction clearance",
        },
        {
          name: "Change of User",
          icon: "swap-horizontal-outline",
          desc: "Residential to commercial",
        },
        {
          name: "Demolition & Safety",
          icon: "hammer-outline",
          desc: "Unsafe structures & audits",
        },
        {
          // Reassigned from "General"
          name: "Payments & Land Rates",
          icon: "card-outline",
          desc: "Unified county payments portal",
        },
      ],
    },
  ];

  // Civic, cross-cutting services formerly under "General" — surfaced in the
  // top-right hamburger menu and in search results.
  const civicServices = [
    {
      id: "complaints",
      name: "Public Complaints",
      icon: "megaphone-outline",
      desc: "Report service failures or corruption",
    },
    {
      id: "participation",
      name: "Public Participation",
      icon: "people-outline",
      desc: "Budget hearings & town halls",
    },
    {
      id: "directory",
      name: "County Directory",
      icon: "book-outline",
      desc: "Sub-county & ward contacts",
    },
  ];

  const filteredCategories = categories.filter((cat) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    if (cat.name.toLowerCase().includes(q)) return true;
    return cat.services.some(
      (s) =>
        s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
    );
  });

  const filteredCivicServices =
    searchQuery.length === 0
      ? []
      : civicServices.filter(
          (s) =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.desc.toLowerCase().includes(searchQuery.toLowerCase())
        );

  const gridCategories = filteredCategories;

  const openCategory = (category) => {
    setSelectedCategory(category);
    detailHeaderAnim.setValue(0);
    detailListAnim.setValue(0);
    detailInfoAnim.setValue(0);
    detailTranslateX.setValue(SCREEN_WIDTH);

    Animated.spring(detailTranslateX, {
      toValue: 0,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start(() => {
      Animated.sequence([
        Animated.timing(detailHeaderAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(detailListAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(detailInfoAnim, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const closeCategory = () => {
    Animated.timing(detailTranslateX, {
      toValue: SCREEN_WIDTH,
      duration: 320,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setSelectedCategory(null);
    });
  };

  // ─── By-Law Quests overlay ───
  const openQuests = () => setQuestsOpen(true);
  const closeQuests = () => {
    setQuestsOpen(false);
    // pull fresh progress so the yellow card footer updates immediately
    progress.refresh();
  };

  // "View Full By-Law" from a quiz → open the app's by-law section screen.
  // Replace "ByLawDetail" with your real route name and pass related_bylaw_id.
  const handleViewByLaw = (bylawId) => {
    if (navigation && navigation.navigate) {
      navigation.navigate("ByLawDetail", { bylawId });
    } else {
      console.log("View by-law:", bylawId);
    }
  };

  // ─── Hamburger menu drawer ───
  const openMenu = () => {
    setMenuOpen(true);
    menuAnim.setValue(SCREEN_WIDTH);
    backdropAnim.setValue(0);
    Animated.parallel([
      Animated.spring(menuAnim, {
        toValue: 0,
        tension: 70,
        friction: 12,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeMenu = (onClosed) => {
    Animated.parallel([
      Animated.timing(menuAnim, {
        toValue: SCREEN_WIDTH,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMenuOpen(false);
      if (onClosed) onClosed();
    });
  };

  const openCivicService = (svc) => {
    // Placeholder: wire to the relevant app screen, e.g.
    // navigation.navigate(svc.route). Each civic service lives here and in
    // search results so it stays prominent after "General" was removed.
    console.log(`Civic service: ${svc.name}`);
  };

  // Yellow card footer: dynamic user progress (Step 2).
  const dailyCount = questData.dailyChallenge.quizIds.length;
  const totalBadges = questData.questCategories.length;
  const questsFooterText = `${dailyCount} daily challenges • ${progress.badges.length}/${totalBadges} badges`;

  const renderCategoryDetail = () => {
    if (!selectedCategory) return null;

    if (isSmallDevice) {
      return (
        <Animated.View
          style={[
            styles.detailScreen,
            {
              opacity: detailOpacity,
              transform: [{ translateX: detailTranslateX }],
            },
          ]}
        >
          <StatusBar barStyle="light-content" backgroundColor={C.navy} />

          <Animated.View
            style={[
              styles.detailHeaderCompact,
              {
                opacity: detailHeaderAnim,
                transform: [{ translateY: slide(detailHeaderAnim, 12) }],
              },
            ]}
          >
            <View style={styles.detailTopRowCompact}>
              <TouchableOpacity
                style={styles.detailBackButtonCompact}
                onPress={closeCategory}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.detailPillCompact}>
                <Ionicons name="layers-outline" size={10} color={C.navy} />
                <Text style={styles.detailPillTextCompact}>
                  {selectedCategory.services.length}
                </Text>
              </View>
            </View>

            <View style={styles.detailTitleRowCompact}>
              <View style={styles.detailIconCompact}>
                <Ionicons
                  name={selectedCategory.icon}
                  size={16}
                  color={C.navy}
                />
              </View>
              <Text style={styles.detailTitleCompact} numberOfLines={1}>
                {selectedCategory.name}
              </Text>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.detailContentCompact,
              {
                opacity: detailListAnim,
                transform: [{ translateY: slide(detailListAnim, 12) }],
              },
            ]}
          >
            {selectedCategory.services.map((service, index) => (
              <TouchableOpacity
                key={index}
                style={styles.serviceRowCompact}
                activeOpacity={0.7}
                onPress={() => console.log(`Service: ${service.name}`)}
              >
                <View style={styles.serviceIconCompact}>
                  <Ionicons name={service.icon} size={16} color={C.navy} />
                </View>
                <View style={styles.serviceTextCompact}>
                  <Text style={styles.serviceNameCompact} numberOfLines={1}>
                    {service.name}
                  </Text>
                  <Text style={styles.serviceDescCompact} numberOfLines={1}>
                    {service.desc}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color="#CBD5E1" />
              </TouchableOpacity>
            ))}

            <Animated.View
              style={{
                opacity: detailInfoAnim,
                transform: [{ translateY: slide(detailInfoAnim, 10) }],
              }}
            >
              <TouchableOpacity
                style={styles.infoCardCompact}
                activeOpacity={0.85}
                onPress={() => console.log("Contact county support")}
              >
                <View style={styles.infoIconCompact}>
                  <Ionicons name="headset-outline" size={18} color={C.navy} />
                </View>
                <View style={styles.infoContentCompact}>
                  <Text style={styles.infoTitleCompact}>Need Help?</Text>
                  <Text style={styles.infoTextCompact} numberOfLines={1}>
                    Contact county support
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={14} color={C.navy} />
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      );
    }

    return (
      <Animated.View
        style={[
          styles.detailScreen,
          {
            opacity: detailOpacity,
            transform: [{ translateX: detailTranslateX }],
          },
        ]}
      >
        <StatusBar barStyle="light-content" backgroundColor={C.navy} />

        <Animated.View
          style={[
            styles.detailHeader,
            {
              opacity: detailHeaderAnim,
              transform: [{ translateY: slide(detailHeaderAnim, 16) }],
            },
          ]}
        >
          <View style={styles.detailTopRow}>
            <TouchableOpacity
              style={styles.detailBackButton}
              onPress={closeCategory}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.detailPill}>
              <Ionicons name="layers-outline" size={12} color={C.navy} />
              <Text style={styles.detailPillText}>
                {selectedCategory.services.length} SERVICES
              </Text>
            </View>
          </View>

          <View style={styles.detailIconRow}>
            <View style={styles.detailIconWrap}>
              <Ionicons name={selectedCategory.icon} size={22} color={C.navy} />
            </View>
            <View style={styles.detailAccentLine} />
          </View>

          <Text style={styles.detailTitle}>{selectedCategory.name}</Text>
          <Text style={styles.detailDescription} numberOfLines={2}>
            {selectedCategory.description}
          </Text>
        </Animated.View>

        <ScrollView
          style={styles.detailScroll}
          contentContainerStyle={styles.detailScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: detailListAnim,
              transform: [{ translateY: slide(detailListAnim, 16) }],
            }}
          >
            <View style={styles.detailSectionHeader}>
              <Text style={styles.detailSectionLabel}>Available Services</Text>
              <Text style={styles.detailSectionCount}>
                {selectedCategory.services.length}
              </Text>
            </View>

            {selectedCategory.services.map((service, index) => (
              <TouchableOpacity
                key={index}
                style={styles.serviceCard}
                activeOpacity={0.7}
                onPress={() => console.log(`Service: ${service.name}`)}
              >
                <View style={styles.serviceIconWrap}>
                  <Ionicons name={service.icon} size={22} color={C.navy} />
                </View>
                <View style={styles.serviceTextWrap}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDesc}>{service.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
              </TouchableOpacity>
            ))}
          </Animated.View>

          <Animated.View
            style={{
              opacity: detailInfoAnim,
              transform: [{ translateY: slide(detailInfoAnim, 16) }],
            }}
          >
            <TouchableOpacity
              style={styles.infoCard}
              activeOpacity={0.85}
              onPress={() => console.log("Contact county support")}
            >
              <View style={styles.infoIconWrap}>
                <Ionicons name="headset-outline" size={24} color={C.navy} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Need Help?</Text>
                <Text style={styles.infoText}>
                  Contact county support for assistance with this by-law.
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={C.navy} />
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </Animated.View>
    );
  };

  // ─── Hamburger menu drawer content ───
  const renderMenu = () => {
    if (!menuOpen) return null;
    return (
      <View style={styles.menuOverlay} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.menuBackdrop,
            { opacity: backdropAnim },
          ]}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => closeMenu()}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.menuDrawer,
            { width: MENU_WIDTH, transform: [{ translateX: menuAnim }] },
          ]}
        >
          <View style={styles.menuHeader}>
            <View>
              <Text style={styles.menuEyebrow}>Quick Menu</Text>
              <Text style={styles.menuTitle}>Civic Services</Text>
            </View>
            <TouchableOpacity
              style={styles.menuCloseBtn}
              activeOpacity={0.7}
              onPress={() => closeMenu()}
            >
              <Ionicons name="close" size={20} color={C.navy} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.menuScroll}
            contentContainerStyle={styles.menuScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* By-Law Quests highlight */}
            <TouchableOpacity
              style={styles.menuQuestRow}
              activeOpacity={0.85}
              onPress={() => closeMenu(openQuests)}
            >
              <View style={styles.menuQuestIcon}>
                <Ionicons name="trophy-outline" size={20} color={C.navy} />
              </View>
              <View style={styles.menuQuestText}>
                <Text style={styles.menuQuestTitle}>By-Law Quests</Text>
                <Text style={styles.menuQuestSub}>
                  {progress.badges.length}/{totalBadges} badges earned
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color={C.navy} />
            </TouchableOpacity>

            <Text style={styles.menuSectionLabel}>Civic Services</Text>
            {civicServices.map((svc) => (
              <TouchableOpacity
                key={svc.id}
                style={styles.menuRow}
                activeOpacity={0.7}
                onPress={() => closeMenu(() => openCivicService(svc))}
              >
                <View style={styles.menuRowIcon}>
                  <Ionicons name={svc.icon} size={18} color={C.navy} />
                </View>
                <View style={styles.menuRowText}>
                  <Text style={styles.menuRowName}>{svc.name}</Text>
                  <Text style={styles.menuRowDesc} numberOfLines={1}>
                    {svc.desc}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color="#CBD5E1" />
              </TouchableOpacity>
            ))}

            <Text style={[styles.menuSectionLabel, { marginTop: 18 }]}>
              By-Law Categories
            </Text>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.menuRow}
                activeOpacity={0.7}
                onPress={() => closeMenu(() => openCategory(cat))}
              >
                <View style={styles.menuRowIcon}>
                  <Ionicons name={cat.icon} size={18} color={C.navy} />
                </View>
                <View style={styles.menuRowText}>
                  <Text style={styles.menuRowName}>{cat.name}</Text>
                  <Text style={styles.menuRowDesc}>
                    {cat.services.length} services
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color="#CBD5E1" />
              </TouchableOpacity>
            ))}

            <View style={{ height: 24 }} />
          </ScrollView>
        </Animated.View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [{ translateY: slide(headerAnim) }],
            },
          ]}
        >
          <Animated.View style={{ transform: [{ scale: backPressAnim }] }}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() =>
                animatePress(backPressAnim, () => navigation.goBack())
              }
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={20} color={C.navy} />
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.headerCenter}>
            <Text style={styles.headerEyebrow}>Explore</Text>
            <Text style={styles.headerTitle}>By-Law Categories</Text>
          </View>

          <Animated.View style={{ transform: [{ scale: menuPressAnim }] }}>
            <TouchableOpacity
              style={styles.iconButton}
              activeOpacity={0.7}
              onPress={() => animatePress(menuPressAnim, openMenu)}
            >
              <Ionicons name="menu-outline" size={20} color={C.navy} />
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.searchContainer,
              {
                opacity: searchAnim,
                transform: [{ translateY: slide(searchAnim, 14) }],
              },
            ]}
          >
            <View
              style={[
                styles.searchBar,
                isSearchFocused && styles.searchBarFocused,
              ]}
            >
              <Ionicons
                name={isSearchFocused ? "search" : "search-outline"}
                size={20}
                color={isSearchFocused ? C.navy : C.navySoft}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by-laws or services..."
                placeholderTextColor={C.navySoft}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery("")}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close-circle" size={18} color="#CBD5E1" />
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>

          {/* ─── STEP 2: redesigned yellow card = By-Law Quests entry ─── */}
          {searchQuery.length === 0 && (
            <Animated.View
              style={[
                styles.featuredContainer,
                {
                  opacity: featuredAnim,
                  transform: [
                    { translateY: slide(featuredAnim, 24) },
                    {
                      scale: featuredAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.96, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.featuredCard}
                activeOpacity={0.9}
                onPress={openQuests}
              >
                <View style={styles.featuredContent}>
                  <View style={styles.featuredTextWrap}>
                    <Text style={styles.featuredEyebrow}>Play & Learn</Text>
                    <Text style={styles.featuredTitle}>By-Law Quests</Text>
                    <Text style={styles.featuredSubtitle} numberOfLines={2}>
                      Test your by-law knowledge with 60-second scenarios and
                      earn civic badges.
                    </Text>
                  </View>
                  <View style={styles.featuredIconWrap}>
                    <Ionicons name="trophy-outline" size={34} color={C.navy} />
                  </View>
                </View>
                <View style={styles.featuredFooter}>
                  <Ionicons name="trophy-outline" size={15} color={C.navy} />
                  <Text style={styles.featuredFooterText}>
                    {questsFooterText}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color={C.navy} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Civic service matches (search only) — keeps former General
              services prominent when users search for them. */}
          {filteredCivicServices.length > 0 && (
            <View style={styles.civicSection}>
              <Text style={styles.sectionLabel}>Quick Services</Text>
              {filteredCivicServices.map((svc) => (
                <TouchableOpacity
                  key={svc.id}
                  style={styles.civicRow}
                  activeOpacity={0.7}
                  onPress={() => openCivicService(svc)}
                >
                  <View style={styles.civicIconWrap}>
                    <Ionicons name={svc.icon} size={20} color={C.navy} />
                  </View>
                  <View style={styles.civicTextWrap}>
                    <Text style={styles.civicName}>{svc.name}</Text>
                    <Text style={styles.civicDesc} numberOfLines={1}>
                      {svc.desc}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {gridCategories.length > 0 && (
            <Animated.View
              style={[
                styles.sectionHeader,
                {
                  opacity: gridAnim,
                  transform: [{ translateY: slide(gridAnim, 12) }],
                },
              ]}
            >
              <Text style={styles.sectionLabel}>
                {searchQuery.length > 0 ? "Results" : "All Categories"}
              </Text>
              <View style={styles.sectionCountBadge}>
                <Text style={styles.sectionCount}>{gridCategories.length}</Text>
              </View>
            </Animated.View>
          )}

          <Animated.View
            style={[
              styles.grid,
              {
                opacity: gridAnim,
                transform: [{ translateY: slide(gridAnim, 16) }],
              },
            ]}
          >
            {gridCategories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryCard, { width: cardWidth }]}
                activeOpacity={0.85}
                onPress={() => openCategory(cat)}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.iconContainer}>
                    <Ionicons name={cat.icon} size={28} color={C.navy} />
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.categoryName} numberOfLines={2}>
                    {cat.name}
                  </Text>
                  <Text style={styles.categorySubtext}>
                    {cat.services.length} services
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {filteredCategories.length === 0 &&
            filteredCivicServices.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons name="search-outline" size={36} color={C.navy} />
                </View>
                <Text style={styles.emptyTitle}>No categories found</Text>
                <Text style={styles.emptyText}>
                  Try a different keyword or clear your search
                </Text>
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={() => setSearchQuery("")}
                  activeOpacity={0.8}
                >
                  <Text style={styles.clearButtonText}>Clear search</Text>
                </TouchableOpacity>
              </View>
            )}
        </ScrollView>
      </SafeAreaView>

      {selectedCategory && renderCategoryDetail()}
      {renderMenu()}
      {questsOpen && (
        <ByLawQuestsScreen
          onClose={closeQuests}
          onViewByLaw={handleViewByLaw}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.neutral },
  safeArea: { flex: 1 },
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
  headerCenter: { alignItems: "center" },
  headerEyebrow: {
    fontSize: 11,
    fontWeight: "600",
    color: C.navySoft,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.4,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  searchContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  searchBarFocused: {
    borderColor: C.navy,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#1E293B",
    fontWeight: "500",
    paddingVertical: 0,
  },
  featuredContainer: { paddingHorizontal: 20, paddingTop: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  sectionCountBadge: {
    backgroundColor: C.surfaceTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sectionCount: { fontSize: 12, fontWeight: "600", color: C.navySoft },

  // Featured: the one yellow card — now the By-Law Quests entry
  featuredCard: {
    backgroundColor: C.yellow,
    borderRadius: 24,
    padding: 22,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  featuredContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredTextWrap: { flex: 1, paddingRight: 12 },
  featuredEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navy,
    opacity: 0.7,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  featuredSubtitle: {
    fontSize: 13,
    color: C.navy,
    opacity: 0.75,
    lineHeight: 18,
    fontWeight: "500",
  },
  featuredIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 48, 85, 0.15)",
  },
  featuredFooterText: {
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    marginLeft: 8,
    marginRight: 8,
    flex: 1,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: isSmallScreen ? "center" : "space-between",
    paddingHorizontal: 20,
  },
  categoryCard: {
    backgroundColor: C.surface,
    borderRadius: 20,
    marginBottom: 14,
    padding: 18,
    minHeight: 150,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  cardBottom: { marginTop: 12 },
  categoryName: {
    fontSize: 15,
    fontWeight: "700",
    color: C.navy,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  categorySubtext: {
    fontSize: 12,
    color: C.navySoft,
    marginTop: 4,
    fontWeight: "500",
  },

  // civic services (search results)
  civicSection: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  civicRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  civicIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  civicTextWrap: { flex: 1 },
  civicName: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  civicDesc: { fontSize: 12, color: C.navySoft, fontWeight: "500" },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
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
    marginBottom: 20,
  },
  clearButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: C.navy,
    borderRadius: 12,
  },
  clearButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },

  // ─── PREMIUM DETAIL ───
  detailScreen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.neutral,
    zIndex: 9999,
  },
  detailHeader: {
    backgroundColor: C.navy,
    paddingTop: Platform.OS === "ios" ? 56 : 24,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  detailTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  detailBackButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  detailPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  detailPillText: {
    fontSize: 11,
    fontWeight: "800",
    color: C.navy,
    marginLeft: 6,
    letterSpacing: 0.8,
  },
  detailIconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  detailIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  detailAccentLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255, 214, 73, 0.25)",
    marginLeft: 14,
  },
  detailTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.8,
    marginBottom: 10,
    lineHeight: 34,
  },
  detailDescription: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.7,
    lineHeight: 20,
    fontWeight: "500",
    paddingRight: 40,
  },
  detailScroll: { flex: 1 },
  detailScrollContent: { padding: 20, paddingBottom: 60 },
  detailSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    marginTop: 8,
  },
  detailSectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  detailSectionCount: {
    fontSize: 12,
    fontWeight: "600",
    color: C.navySoft,
    backgroundColor: C.surfaceTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  serviceIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  serviceTextWrap: { flex: 1 },
  serviceName: {
    fontSize: 15,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 3,
    letterSpacing: -0.1,
  },
  serviceDesc: { fontSize: 12, color: C.navySoft, fontWeight: "500" },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 20,
    padding: 18,
    marginTop: 16,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  infoIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  infoContent: { flex: 1 },
  infoTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.navy,
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  infoText: {
    fontSize: 13,
    color: C.navy,
    opacity: 0.75,
    lineHeight: 17,
    fontWeight: "500",
  },

  // ─── COMPACT DETAIL ───
  detailHeaderCompact: {
    backgroundColor: C.navy,
    paddingTop: Platform.OS === "ios" ? 44 : 16,
    paddingBottom: 14,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  detailTopRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailBackButtonCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  detailPillCompact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  detailPillTextCompact: {
    fontSize: 11,
    fontWeight: "800",
    color: C.navy,
    marginLeft: 5,
    letterSpacing: 0.3,
  },
  detailTitleRowCompact: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailIconCompact: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  detailTitleCompact: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.4,
    flex: 1,
  },
  detailContentCompact: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  serviceRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  serviceIconCompact: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  serviceTextCompact: { flex: 1 },
  serviceNameCompact: {
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 1,
    letterSpacing: -0.1,
  },
  serviceDescCompact: {
    fontSize: 11,
    color: C.navySoft,
    fontWeight: "500",
  },
  infoCardCompact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  infoIconCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoContentCompact: { flex: 1 },
  infoTitleCompact: {
    fontSize: 13,
    fontWeight: "800",
    color: C.navy,
    marginBottom: 1,
    letterSpacing: -0.1,
  },
  infoTextCompact: {
    fontSize: 11,
    color: C.navy,
    opacity: 0.75,
    fontWeight: "500",
  },

  // ─── HAMBURGER MENU ───
  menuOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9998,
  },
  menuBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 48, 85, 0.45)",
  },
  menuDrawer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.surface,
    shadowColor: C.navy,
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10,
  },
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.navy,
    paddingTop: Platform.OS === "ios" ? 52 : 24,
    paddingBottom: 22,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
  },
  menuEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    color: C.yellow,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.4,
  },
  menuCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  menuScroll: { flex: 1 },
  menuScrollContent: { padding: 16, paddingBottom: 32 },
  menuQuestRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
  },
  menuQuestIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  menuQuestText: { flex: 1 },
  menuQuestTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.navy,
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  menuQuestSub: { fontSize: 12, color: C.navy, opacity: 0.75, fontWeight: "600" },
  menuSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navySoft,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  menuRowIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuRowText: { flex: 1 },
  menuRowName: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  menuRowDesc: { fontSize: 11, color: C.navySoft, fontWeight: "500" },
});
