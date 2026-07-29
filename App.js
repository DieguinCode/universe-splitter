import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import HomeScreen from "./src/screens/HomeScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0a0518" }} edges={["top", "bottom"]}>
        <HomeScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
