import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";

import IntroScreen from "./screens/Intro";
import LocaleScreen from "./screens/LocaleScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import MenuScreen from "./screens/MenuScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Landing"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen
            name="Landing"
            component={IntroScreen}
            options={{
              animation: "none",
              cardStyle: { backgroundColor: "#f7fbfb" },
            }}
          />
          <Stack.Screen
            name="Locale"
            component={LocaleScreen}
            options={{
              animation: "fade",
              animationDuration: 400,
              cardStyle: { backgroundColor: "#FFFFFF" },
            }}
          />
          <Stack.Screen
            name="Categories"
            component={CategoriesScreen}
            options={{
              animation: "fade",
              animationDuration: 350,
              cardStyle: { backgroundColor: "#F8FAFC" },
            }}
          />
          <Stack.Screen name="Menu" component={MenuScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
