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
  Linking,
  BackHandler,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import ByLawQuestsScreen from "./ByLawQuestsScreen";
import questData from "../data/bylawQuestsData.json";
import localBylawLibrary from "../data/nairobiBylaws.json";
import { useQuestProgress } from "./useQuestProgress";
import { supabase } from "../lib/supabase";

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

// Public, official Nairobi County sources. Summaries are practical guidance;
// the linked legislation remains the authoritative text.
const INLINE_BYLAW_LIBRARY = {
  "Designated Trading Zones": {
    title: "Trading zones and hawking",
    source: "Nairobi City County Trade Licensing Act, 2019",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    rules: ["Street trading requires a valid hawker or street vendor licence.", "Trade only in places lawfully designated by the County.", "Carry and renew the licence as required; an unlicensed trader may face penalties."],
  },
  "Display & Storage Rules": {
    title: "Display and storage requirements",
    source: "Nairobi City County Trade Licensing Act, 2019",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    rules: ["Goods must not obstruct roads, pedestrian paths or emergency access.", "Premises and trading structures must be kept orderly and hygienic.", "Use approved storage areas and do not abandon materials on public land."],
  },
  "Impoundment & Recovery": {
    title: "Impoundment and recovery",
    source: "Nairobi City County Public Nuisance Act, 2021",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    rules: ["Unlawfully placed goods or structures may be removed or seized by authorised officers.", "Request an itemised seizure/release procedure from the relevant county office.", "Keep proof of ownership and any payment receipts when recovering goods."],
  },
  "Market Stall Allocation": {
    title: "Market stall allocation",
    source: "Nairobi City County Trade Licensing Act, 2019",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    rules: ["Apply through the county market or trade licensing office.", "The stall or licence may have conditions on use, transfer and renewal.", "Pay only through an authorised county payment channel."],
  },
  "Parking Fees": {
    title: "Parking fees and controls",
    source: "Nairobi City County Transport Act, 2020",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    rules: ["Pay the applicable county parking fee before leaving the vehicle in a controlled zone.", "Observe signs, bays and periods where parking restrictions apply.", "Keep your payment or receipt available for verification."],
  },
  "Clamping & Towing": {
    title: "Clamping and towing",
    source: "Nairobi City County Transport Act, 2020",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    rules: ["Unauthorised or improperly parked vehicles may be clamped or towed.", "Contact the county transport office shown on the notice to confirm release requirements.", "Obtain a receipt for fines and towing or release charges."],
  },
  "Matatu & Boda-Boda": {
    title: "Public transport stages and safety",
    source: "Nairobi City County Transport Act, 2020",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    rules: ["Public transport operators must use designated stages and routes.", "Vehicles and riders must follow county and national road safety requirements.", "Passengers should use authorised stages and report unsafe conduct."],
  },
  "Obstruction & Double Parking": {
    title: "Obstruction and double parking",
    source: "Nairobi City County Public Nuisance Act, 2021",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    rules: ["Do not block a road, pavement, driveway, drain or emergency route.", "Keep clear of bus stops, junctions and marked loading or waiting zones.", "An offence may attract removal of the vehicle and a fine."],
  },
  "Garbage Collection": {
    title: "Waste separation and collection",
    source: "Nairobi City County Waste Management By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Use a clean, covered waste container suitable for the premises.", "Separate recyclable waste and hazardous or clinical waste as required.", "Place waste only in approved collection areas and at notified collection times."],
  },
  "Illegal Dumping": {
    title: "Illegal dumping",
    source: "Nairobi City County Waste Management By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Do not dump waste on roadsides, drains, rivers or vacant land.", "Use an approved disposal facility or licensed waste service.", "Report dumping with a location, photo and time where possible."],
  },
  "Drainage & Riverbanks": {
    title: "Drainage and riparian land",
    source: "Nairobi City County Public Nuisance Act, 2021",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    rules: ["Do not deposit soil, refuse or building material in drains or waterways.", "Keep drainage paths clear and obtain approval before work near riparian land.", "Report blocked drains or riverbank dumping to the county."],
  },
  "Tree Felling Permits": {
    title: "Tree felling and green spaces",
    source: "Nairobi City County Environmental By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Seek the required county permission before cutting mature or protected trees.", "Provide replanting, arborist or safety information when requested.", "Unauthorised felling may attract county enforcement and restoration requirements."],
  },
  "Noise Pollution": {
    title: "Noise and public peace",
    source: "Nairobi City County Public Nuisance Act, 2021",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    rules: ["Avoid unnecessary or excessive noise that disturbs neighbours or users of public space.", "Events and amplified sound may require county approval.", "Observe approved operating hours and noise conditions."],
  },
  "Food Handler Certificates": {
    title: "Food handler and hygiene requirements",
    source: "Nairobi City County Public Health By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Food handlers may need medical screening and a valid county certificate.", "Food premises must meet cleanliness, storage and water-supply requirements.", "Cooperate with public-health inspections and retain certificates."],
  },
  "Pet Licensing": {
    title: "Pet licensing and responsible ownership",
    source: "Nairobi City County Public Nuisance Act, 2021",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    rules: ["Register or licence pets where the county requires it.", "Keep animals under control and prevent dangerous or unsanitary conditions.", "Clean waste immediately and keep vaccinations or veterinary records current."],
  },
  "Public Sanitation": {
    title: "Public sanitation and premises hygiene",
    source: "Nairobi City County Public Health By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Premises must be kept free from harmful waste and unsanitary conditions.", "Owners and occupiers must maintain toilets, drains and waste storage.", "Failure to remedy a notice may lead to inspection or enforcement action."],
  },
  "County Emergency Lines": {
    title: "Emergency and disaster contacts",
    source: "Nairobi County emergency services",
    url: "https://nairobi.go.ke",
    rules: ["Call 999 or 112 for immediate police, fire or medical emergencies.", "Use 0800 221 991 or 0800 722 019 for county service concerns where applicable.", "Share the exact location, nature of emergency and caller details clearly."],
  },
  "Single Business Permit": {
    title: "Trade and business permits",
    source: "Nairobi City County Trade Licensing Act, 2019",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    rules: ["Every person trading or operating a business must obtain the required trade licence.", "Licences must be renewed; operating after expiry can lead to fines or prosecution.", "The permit depends on the business type, premises and approved land use."],
  },
  "Liquor Licensing": {
    title: "Liquor premises licence",
    source: "Nairobi City County Acts and by-laws",
    url: "https://nairobi.go.ke/nairobi-city-county-acts",
    rules: ["Liquor premises require the relevant county licence and an approved operating location.", "Comply with operating hours, zoning, public safety and neighbour-notice conditions.", "Do not sell to prohibited persons or continue operating after licence expiry."],
  },
  "Outdoor Signage": {
    title: "Outdoor signage and advertisements",
    source: "Nairobi City County Outdoor Advertising By-Laws",
    url: "https://nairobi.go.ke/download/city-bylaws",
    rules: ["Outdoor advertisements require the required county approval and licence.", "Keep signs structurally safe, well maintained and clear of traffic sight-lines.", "Unauthorised signs may be removed and the owner charged recovery or removal costs."],
  },
  "Fire Safety Inspections": {
    title: "Fire safety and inspection",
    source: "Nairobi County public safety regulations",
    url: "https://nairobi.go.ke",
    rules: ["Maintain approved extinguishers, exits, alarms and fire-separation measures.", "Keep access routes and hydrants clear for emergency vehicles.", "Cooperate with inspections and remedy compliance notices promptly."],
  },
  "Building Plan Approval": {
    title: "Building plan approval",
    source: "Nairobi County planning and development framework",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    rules: ["Approved plans are required before construction or significant alteration.", "Submit drawings, ownership documents and the required professional approvals.", "Do not rely on a neighbour's or previous approval for a new or altered development."],
  },
  "Occupation Certificates": {
    title: "Occupation and completion certificates",
    source: "Nairobi County planning and development framework",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    rules: ["Obtain completion and occupation clearance before use where required.", "Inspection may cover structure, fire safety, sanitation and approved use.", "Keep the certificate and approved drawings with the property records."],
  },
  "Change of User": {
    title: "Change of building use",
    source: "Nairobi County planning and development framework",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    rules: ["Changing residential use to commercial or another use may require planning approval.", "Check zoning, parking, environmental and public-health requirements.", "Approval conditions must remain in force throughout the use."],
  },
  "Demolition & Safety": {
    title: "Demolition and unsafe structures",
    source: "Nairobi County planning and development framework",
    url: "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    rules: ["Unsafe buildings may require inspection and a compliance or vacation notice.", "Demolition should use approved methods and protect neighbouring properties.", "Report a dangerous structure through the county construction or planning office."],
  },
  "Payments & Land Rates": {
    title: "County payments and land rates",
    source: "Nairobi County Finance and Revenue Services",
    url: "https://nairobi.go.ke/nairobi-city-county-acts",
    rules: ["Verify the bill, account number and amount before payment.", "Use official Nairobi County or eCitizen payment channels.", "Keep the payment reference and receipt for reconciliation or disputes."],
  },
};

const BYLAW_LIBRARY = {
  ...INLINE_BYLAW_LIBRARY,
  ...localBylawLibrary,
};

export default function CategoriesScreen({ navigation, route }) {
  const { countyId, countyName } = route.params || {};
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBylaw, setSelectedBylaw] = useState(null);
  const [countySources, setCountySources] = useState([]);
  const [bylawLoading, setBylawLoading] = useState(false);
  const [bylawError, setBylawError] = useState(null);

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
  const bylawRequest = useRef(0);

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

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (selectedService) {
        closeByLaw();
        return true;
      }
      if (questsOpen) {
        closeQuests();
        return true;
      }
      if (menuOpen) {
        closeMenu();
        return true;
      }
      if (selectedCategory) {
        closeCategory();
        return true;
      }
      return false;
    });

    return () => subscription.remove();
  }, [selectedService, selectedCategory, questsOpen, menuOpen]);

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
    setSelectedService(null);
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
      setSelectedService(null);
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
    console.log(`Civic service: ${svc.name}`);
  };

  const openService = async (service) => {
    const requestId = ++bylawRequest.current;
    setSelectedService(service);
    setSelectedBylaw(null);
    setCountySources([]);
    setBylawError(null);
    setBylawLoading(true);

    if (!countyId) {
      setBylawError("Choose a county to view its published by-laws.");
      setBylawLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("provisions")
      .select("id, title, original_text, summary, sort_order, bylaw_documents!inner(title, source_url, county_id, status)")
      .eq("category", service.name)
      .eq("bylaw_documents.county_id", countyId)
      .in("bylaw_documents.status", ["published", "needs_review"])
      .order("sort_order", { ascending: true });

    if (requestId !== bylawRequest.current) return;

    const localNairobiBylaw = countyId === "047" ? BYLAW_LIBRARY[service.name] : null;

    if (error && localNairobiBylaw) {
      setSelectedBylaw({ ...localNairobiBylaw, isLocalDemo: true });
    } else if (error) {
      setBylawError("Could not load this county's by-laws. Check your connection and try again.");
    } else if (data?.length) {
      const document = data[0].bylaw_documents;
      setSelectedBylaw({
        title: document.title,
        source: document.title,
        url: document.source_url,
        rules: data.map((provision) => provision.summary || provision.original_text).filter(Boolean),
      });
    } else if (localNairobiBylaw) {
      setSelectedBylaw({ ...localNairobiBylaw, isLocalDemo: true });
    }

    if (!data?.length) {
      const { data: sourceDocuments, error: sourceError } = await supabase
        .from("bylaw_documents")
        .select("id, title, source_url, status")
        .eq("county_id", countyId)
        .eq("status", "needs_review")
        .order("title", { ascending: true })
        .limit(100);

      if (requestId !== bylawRequest.current) return;
      if (!sourceError) setCountySources(sourceDocuments || []);
    }

    setBylawLoading(false);
  };

  const closeByLaw = () => {
    bylawRequest.current += 1;
    setSelectedService(null);
    setSelectedBylaw(null);
    setCountySources([]);
    setBylawError(null);
  };

  const openOfficialSource = async (url) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.log("Unable to open official source:", error);
    }
  };

  const renderByLawPage = () => {
    if (!selectedService) return null;

    return (
      <View style={styles.byLawOverlay} pointerEvents="auto">
        <SafeAreaView style={styles.byLawSafeArea}>
          <View style={styles.byLawHeader}>
            <TouchableOpacity
              style={styles.byLawBackButton}
              onPress={closeByLaw}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={21} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.byLawHeaderText}>
              <Text style={styles.byLawEyebrow}>
                {countyName ? `${countyName} County` : "County"} By-Law Guide
              </Text>
              <Text style={styles.byLawHeaderTitle} numberOfLines={2}>
                {selectedBylaw?.title || selectedService.name}
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.byLawScroll}
            contentContainerStyle={styles.byLawScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.byLawIconCard}>
              <View style={styles.byLawIconWrap}>
                <Ionicons name={selectedService.icon} size={26} color={C.navy} />
              </View>
              <View style={styles.byLawIntroText}>
                <Text style={styles.byLawName}>{selectedService.name}</Text>
                <Text style={styles.byLawDesc}>{selectedService.desc}</Text>
              </View>
            </View>

            {bylawLoading ? (
              <Text style={styles.byLawRuleText}>Loading verified county by-laws...</Text>
            ) : bylawError ? (
              <Text style={styles.byLawRuleText}>{bylawError}</Text>
            ) : selectedBylaw ? (
              <>
                {selectedBylaw.isLocalDemo ? (
                  <Text style={styles.byLawDisclaimer}>
                     Existing reference content. It is not yet loaded as reviewed records in Supabase.
                  </Text>
                ) : null}
                <Text style={styles.byLawSectionTitle}>What the law requires</Text>
                {selectedBylaw.rules.map((rule, index) => (
                  <View key={`${selectedBylaw.title}-${index}`} style={styles.byLawRuleRow}>
                    <View style={styles.byLawRuleNumber}>
                      <Text style={styles.byLawRuleNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.byLawRuleText}>{rule}</Text>
                  </View>
                ))}

                <View style={styles.byLawSourceCard}>
                  <Ionicons name="document-text-outline" size={22} color={C.navy} />
                  <View style={styles.byLawSourceText}>
                    <Text style={styles.byLawSourceLabel}>
                      {selectedBylaw.isLocalDemo ? "Listed source to verify" : "Official source"}
                    </Text>
                    <Text style={styles.byLawSourceName}>{selectedBylaw.source}</Text>
                  </View>
                </View>

                {selectedBylaw.url ? (
                  <TouchableOpacity
                    style={styles.byLawSourceButton}
                    activeOpacity={0.85}
                    onPress={() => openOfficialSource(selectedBylaw.url)}
                  >
                    <Text style={styles.byLawSourceButtonText}>Read official document</Text>
                    <Ionicons name="open-outline" size={18} color={C.navy} />
                  </TouchableOpacity>
                ) : null}
              </>
            ) : (
              <Text style={styles.byLawRuleText}>
                No reviewed guidance is mapped to this category yet.
              </Text>
            )}

            {!bylawLoading && countySources.length > 0 ? (
              <View style={styles.countySourceList}>
                <Text style={styles.byLawSectionTitle}>County Acts in review</Text>
                <Text style={styles.byLawDisclaimer}>
                  These source documents are awaiting review and may not address this category.
                </Text>
                {countySources.slice(0, 8).map((document) => (
                  <TouchableOpacity
                    key={document.id}
                    style={styles.countySourceRow}
                    activeOpacity={0.75}
                    onPress={() => openOfficialSource(document.source_url)}
                  >
                    <Ionicons name="document-text-outline" size={18} color={C.navy} />
                    <Text style={styles.countySourceTitle}>{document.title}</Text>
                    <Ionicons name="open-outline" size={16} color={C.navySoft} />
                  </TouchableOpacity>
                ))}
                {countySources.length > 8 ? (
                  <Text style={styles.byLawDisclaimer}>
                    Showing 8 of {countySources.length} source documents.
                  </Text>
                ) : null}
              </View>
            ) : null}

            <Text style={styles.byLawDisclaimer}>
              {selectedBylaw?.isLocalDemo
                ? "For presentation and reference only. Confirm the current enacted law and Gazette status before relying on this summary."
                : "Guidance is for general information only. Check the linked document and confirm with the County for the current rules and fees."}
            </Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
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
                onPress={() => openService(service)}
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
                onPress={() => openService(service)}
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
              onPress={() =>
                animatePress(menuPressAnim, () => navigation.navigate("Menu"))
              }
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

      {selectedCategory && !selectedService && renderCategoryDetail()}
      {renderByLawPage()}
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
  byLawOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 100,
    backgroundColor: C.neutral,
  },
  byLawSafeArea: { flex: 1 },
  byLawHeader: {
    minHeight: 118,
    backgroundColor: C.navy,
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  byLawBackButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    marginBottom: 1,
  },
  byLawHeaderText: { flex: 1, marginLeft: 12 },
  byLawEyebrow: { color: C.yellow, fontSize: 11, fontWeight: "700", marginBottom: 3 },
  byLawHeaderTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  byLawScroll: { flex: 1 },
  byLawScrollContent: { padding: 20, paddingBottom: 40 },
  byLawIconCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 22,
  },
  byLawIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },
  byLawIntroText: { flex: 1, marginLeft: 14 },
  byLawName: { color: C.navy, fontSize: 17, fontWeight: "800", marginBottom: 4 },
  byLawDesc: { color: C.navySoft, fontSize: 13, lineHeight: 18 },
  byLawSectionTitle: { color: C.navy, fontSize: 15, fontWeight: "800", marginBottom: 12 },
  byLawRuleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 13,
    marginBottom: 8,
  },
  byLawRuleNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
  },
  byLawRuleNumberText: { color: C.navy, fontSize: 12, fontWeight: "800" },
  byLawRuleText: { flex: 1, color: C.navy, fontSize: 14, lineHeight: 20, marginLeft: 10 },
  byLawSourceCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    padding: 14,
    borderRadius: 12,
    backgroundColor: C.surfaceTint,
  },
  byLawSourceText: { flex: 1, marginLeft: 10 },
  byLawSourceLabel: { color: C.navySoft, fontSize: 11, fontWeight: "700" },
  byLawSourceName: { color: C.navy, fontSize: 13, fontWeight: "700", marginTop: 2 },
  byLawSourceButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.navy,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  byLawSourceButtonText: { color: C.navy, fontSize: 14, fontWeight: "800", marginRight: 8 },
  byLawDisclaimer: { color: C.navySoft, fontSize: 11, lineHeight: 16, textAlign: "center", marginTop: 16 },
  countySourceList: { marginTop: 22 },
  countySourceRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  countySourceTitle: { flex: 1, color: C.navy, fontSize: 13, lineHeight: 18, fontWeight: "700", marginHorizontal: 10 },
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
