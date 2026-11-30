import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Animated,
  Easing,
  StatusBar,
  Platform,
  Keyboard,
  useWindowDimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useFocusEffect } from "@react-navigation/native";

const ALL_COUNTIES = [
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita/Taveta",
  "Garissa", "Wajir", "Mandera", "Marsabit", "Isiolo", "Meru",
  "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua",
  "Nyeri", "Kirinyaga", "Murang'a", "Kiambu", "Turkana", "West Pokot",
  "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo/Marakwet", "Nandi",
  "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho",
  "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia", "Siaya",
  "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi",
];

const PREVIOUS_LOCATIONS = ["Embu", "Nairobi", "Kiambu"];

const normalize = (s) =>
  (s || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[()'`,.\/\-]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim();

// ─── Layout knobs ───
const MAP_PADDING_V = 4;
const MAP_MAX_ASPECT = 1.15;
const ROW_HEIGHT = 76;
const ROW_GAP = 12;
const LIST_BREATHING = 8;

const INITIAL_LAYOUT = { screen: 0, header: 140, section: 40, footer: 104 };

export default function LocaleScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const [searchText, setSearchText] = useState("");
  const [selectedCounty, setSelectedCounty] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [layout, setLayout] = useState(INITIAL_LAYOUT);

  // Entrance stagger
  const headerAnim = useRef(new Animated.Value(0)).current;
  const mapAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  // Map height (search collapse)
  const mapHeightAnim = useRef(new Animated.Value(1)).current;

  // ─── Exit animation values ───
  const exitAnim = useRef(new Animated.Value(0)).current;   // 0 → 1 on select
  const mapRotate = useRef(new Animated.Value(0)).current;  // 0 → 1 spin
  const mapScaleUp = useRef(new Animated.Value(1)).current; // 1 → 1.3 zoom
  const mapFadeOut = useRef(new Animated.Value(1)).current; // 1 → 0
  const isNavigating = useRef(false);

  useEffect(() => {
    Animated.stagger(60, [
      Animated.timing(headerAnim, {
        toValue: 1, duration: 450,
        easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
      Animated.timing(mapAnim, {
        toValue: 1, duration: 450,
        easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
      Animated.timing(listAnim, {
        toValue: 1, duration: 450,
        easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
      Animated.timing(footerAnim, {
        toValue: 1, duration: 450,
        easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Reset exit state whenever Locale regains focus (e.g. back from Categories)
  useFocusEffect(
    useCallback(() => {
      isNavigating.current = false;
      exitAnim.setValue(0);
      mapRotate.setValue(0);
      mapScaleUp.setValue(1);
      mapFadeOut.setValue(1);
    }, [])
  );

  const isSearching = searchText.length > 0;

  const measure = useCallback(
    (key) => (e) => {
      const h = Math.round(e.nativeEvent.layout.height);
      setLayout((prev) => (prev[key] === h ? prev : { ...prev, [key]: h }));
    },
    []
  );

  const rowsHeight = PREVIOUS_LOCATIONS.length * (ROW_HEIGHT + ROW_GAP);
  const contentHeight = layout.screen || height;
  const freeForMap =
    contentHeight -
    layout.header -
    layout.section -
    layout.footer -
    rowsHeight -
    LIST_BREATHING;

  const maxMapHeight = (width - 48) * MAP_MAX_ASPECT + MAP_PADDING_V * 2;
  const mapHeight = Math.max(0, Math.min(freeForMap, maxMapHeight));

  useEffect(() => {
    Animated.timing(mapHeightAnim, {
      toValue: isSearching ? 0 : 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isSearching]);

  const slide = (v, dist = 16) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] });

  // ─── Content exit (header, list, footer): fade + lift ───
  const contentFade = exitAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const contentSlide = exitAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30],
  });

  const headerStyle = {
    opacity: Animated.multiply(headerAnim, contentFade),
    transform: [{ translateY: Animated.add(slide(headerAnim), contentSlide) }],
  };
  const listStyle = {
    opacity: Animated.multiply(listAnim, contentFade),
    transform: [{ translateY: Animated.add(slide(listAnim), contentSlide) }],
  };
  const footerStyle = {
    opacity: Animated.multiply(footerAnim, contentFade),
    transform: [
      { translateY: Animated.add(slide(footerAnim, 24), contentSlide) },
    ],
  };

  // ─── Map: entrance + exit (spin / zoom / fade) ───
  const mapStyle = {
    opacity: Animated.multiply(mapAnim, mapFadeOut),
    transform: [
      { translateY: slide(mapAnim, 20) },
      {
        scale: Animated.multiply(
          mapAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }),
          mapScaleUp
        ),
      },
      {
        rotate: mapRotate.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", "30deg"],
        }),
      },
    ],
  };
  const mapWrapperStyle = {
    height: mapHeightAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, mapHeight],
    }),
    opacity: mapHeightAnim,
    overflow: "hidden",
  };

  const sourceList = isSearching ? ALL_COUNTIES : PREVIOUS_LOCATIONS;
  const filteredCounties = sourceList.filter((county) =>
    normalize(county).includes(normalize(searchText))
  );

  const clearSearch = () => setSearchText("");

  // ─── Smooth exit: map spins + zooms + fades, content lifts away ───
  const handleSelect = () => {
    if (isNavigating.current || !selectedCounty) return;
    isNavigating.current = true;

    Animated.parallel([
      Animated.timing(exitAnim, {
        toValue: 1,
        duration: 350,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(mapRotate, {
        toValue: 1,
        duration: 500,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(mapScaleUp, {
        toValue: 1.3,
        duration: 500,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(mapFadeOut, {
        toValue: 0,
        duration: 400,
        delay: 80,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        Keyboard.dismiss();
        navigation.navigate("Categories", {
          countyId: String(ALL_COUNTIES.indexOf(selectedCounty) + 1).padStart(3, "0"),
          countyName: selectedCounty,
        });
      }
    });
  };

  const renderItem = ({ item }) => {
    const isSelected = selectedCounty === item;
    return (
      <TouchableOpacity
        style={[styles.locationItem, isSelected && styles.selectedItem]}
        onPress={() => setSelectedCounty(item)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${item} County`}
      >
        <View
          style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}
        >
          <Ionicons
            name={isSelected ? "location" : "location-outline"}
            size={22}
            color={isSelected ? "#003055" : "#8E9A9F"}
          />
        </View>
        <View style={styles.textContainer}>
          <Text
            style={[styles.locationName, isSelected && styles.locationNameSelected]}
            numberOfLines={1}
          >
            {item} County
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} onLayout={measure("screen")}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ─── Header ─── */}
      <Animated.View style={[styles.header, headerStyle]} onLayout={measure("header")}>
        <Text style={styles.title}>Select your region</Text>
        <View style={styles.searchContainer}>
          <TextInput
            style={[styles.searchInput, isSearchFocused && styles.searchInputFocused]}
            placeholder="Search a region"
            placeholderTextColor="#A0AAB5"
            value={searchText}
            onChangeText={setSearchText}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            returnKeyType="search"
            blurOnSubmit
            onSubmitEditing={() => Keyboard.dismiss()}
            autoCorrect={false}
            autoCapitalize="words"
            accessibilityLabel="Search a region"
          />
          {isSearching ? (
            <TouchableOpacity
              style={styles.searchIconContainer}
              onPress={clearSearch}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={22} color="#A0AAB5" />
            </TouchableOpacity>
          ) : (
            <View style={styles.searchIconContainer} pointerEvents="none">
              <Ionicons
                name={isSearchFocused ? "search" : "search-outline"}
                size={22}
                color={isSearchFocused ? "#003055" : "#A0AAB5"}
              />
            </View>
          )}
        </View>
      </Animated.View>

      {/* ─── Map ─── */}
      <Animated.View
        style={mapWrapperStyle}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View style={[styles.mapContainer, { height: mapHeight }, mapStyle]}>
          <Image
            source={require("../assets/kenyan-map.png")}
            style={styles.mapImage}
            resizeMode="contain"
            onError={() => console.log("Map image failed to load")}
          />
        </Animated.View>
      </Animated.View>

      {/* ─── Section header ─── */}
      <Animated.View
        style={[styles.sectionHeader, headerStyle]}
        onLayout={measure("section")}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons
            name={isSearching ? "search" : "location"}
            size={18}
            color="#003055"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.sectionTitle}>
            {isSearching
              ? `Search Results (${filteredCounties.length})`
              : "Previous Locations"}
          </Text>
        </View>
      </Animated.View>

      {/* ─── List ─── */}
      <Animated.View style={[styles.listWrapper, listStyle]}>
        <FlatList
          data={filteredCounties}
          keyExtractor={(item) => item}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: layout.footer + 16 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          scrollEnabled={isSearching}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color="#D1D9E6" />
              <Text style={styles.emptyText}>No matching regions found</Text>
              <Text style={styles.emptySubtext}>Try adjusting your search term</Text>
              <TouchableOpacity
                style={styles.clearSearchButton}
                onPress={clearSearch}
                activeOpacity={0.7}
              >
                <Text style={styles.clearSearchText}>Clear search</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </Animated.View>

      {/* ─── Footer ─── */}
      <Animated.View
        style={[styles.buttonContainer, footerStyle]}
        onLayout={measure("footer")}
      >
        <TouchableOpacity
          style={[styles.selectButton, !selectedCounty && styles.disabledButton]}
          disabled={!selectedCounty}
          onPress={handleSelect}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityState={{ disabled: !selectedCounty }}
        >
          <Text style={styles.selectButtonText} numberOfLines={1}>
            {selectedCounty ? `Select ${selectedCounty}` : "Select Region"}
          </Text>
          <Ionicons
            name="arrow-forward"
            size={22}
            color={selectedCounty ? "#1A2C3E" : "#FFFFFF"}
            style={{ marginLeft: 8 }}
          />
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },

  // ─── Header ───
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 16 : 8,
    paddingBottom: 12,
  },
  title: {
    textAlign: "center",
    color: "#003055",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  searchContainer: { position: "relative" },
  searchInput: {
    height: 56,
    backgroundColor: "#F5F7FA",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingRight: 56,
    fontSize: 16,
    color: "#1A2C3E",
    fontWeight: "500",
    borderWidth: 1.5,
    borderColor: "#E9EDF2",
  },
  searchInputFocused: {
    backgroundColor: "#FFFFFF",
    borderColor: "#003055",
    shadowColor: "#003055",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIconContainer: {
    position: "absolute",
    right: 20,
    top: "50%",
    marginTop: -11,
  },

  // ─── Map ───
  mapContainer: {
    paddingHorizontal: 24,
    paddingVertical: MAP_PADDING_V,
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },

  // ─── Section header ───
  sectionHeader: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 10,
  },
  sectionHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    color: "#003055",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },

  // ─── List ───
  listWrapper: { flex: 1 },
  listContainer: {
    paddingHorizontal: 20,
    flexGrow: 1,
  },
  locationItem: {
    height: ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginHorizontal: 4,
    marginBottom: ROW_GAP,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0F2F5",
  },
  selectedItem: {
    backgroundColor: "#F0F4F8",
    borderColor: "#003055",
    borderWidth: 1.5,
    shadowColor: "#003055",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  iconContainerSelected: {
    backgroundColor: "#E1EBF5",
  },
  textContainer: { flex: 1 },
  locationName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2A3E",
  },
  locationNameSelected: {
    color: "#003055",
    fontWeight: "700",
  },

  // ─── Empty ───
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: "center",
    color: "#1F2A3E",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    textAlign: "center",
    color: "#A5B3C4",
    fontSize: 14,
    marginTop: 6,
  },
  clearSearchButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#F5F7FA",
  },
  clearSearchText: {
    color: "#003055",
    fontSize: 14,
    fontWeight: "700",
  },

  // ─── Footer ───
  buttonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    paddingTop: 20,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#F0F2F5",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 12,
  },
  selectButton: {
    backgroundColor: "#FFD64A",
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    shadowColor: "#FFD64A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: "#E9EDF2",
    shadowOpacity: 0,
    elevation: 0,
  },
  selectButtonText: {
    color: "#1A2C3E",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.2,
    flexShrink: 1,
  },
});