import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import OptionInput from "../components/OptionInput";
import UniverseSplitAnimation from "../components/UniverseSplitAnimation";
import HistoryPath from "../components/HistoryPath";
import { loadHistory, addHistoryEntry, clearHistory } from "../utils/storage";
import { fetchQuantumRandomIndex, QuantumRandomError } from "../utils/quantumRandom";

const MAX_OPTIONS = 8;

export default function HomeScreen() {
  const [options, setOptions] = useState(["", ""]);
  const [history, setHistory] = useState([]);
  const [splitting, setSplitting] = useState(false);
  const [winner, setWinner] = useState(null);
  const [fetchingQuantum, setFetchingQuantum] = useState(false);

  useEffect(() => {
    loadHistory().then(setHistory);
  }, []);

  const updateOption = (index, text) => {
    const next = [...options];
    next[index] = text;
    setOptions(next);
  };

  const addOption = () => {
    if (options.length >= MAX_OPTIONS) return;
    setOptions([...options, ""]);
  };

  const removeOption = (index) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSplit = async () => {
    const filled = options.map((o) => o.trim()).filter(Boolean);
    if (filled.length < 2) {
      Alert.alert("There is a lack of options", "Fill in at least two options to divide the universe.");
      return;
    }

    setFetchingQuantum(true);
    try {
      const index = await fetchQuantumRandomIndex(filled.length);
      setFetchingQuantum(false);
      setWinner(filled[index]);
      setSplitting(true);
    } catch (error) {
      setFetchingQuantum(false);
      const message =
        error instanceof QuantumRandomError
          ? error.message
          : "An unexpected error occurred while querying the quantum server.";

      Alert.alert(
        "It was not possible to split the universe.",
        message,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Try again", onPress: handleSplit },
        ]
      );
    }
  };

  const handleAnimationComplete = useCallback(async () => {
    setSplitting(false);
    const filled = options.map((o) => o.trim()).filter(Boolean);
    const entry = {
      id: Date.now().toString(),
      options: filled,
      winner,
      timestamp: Date.now(),
    };
    const updated = await addHistoryEntry(entry);
    setHistory(updated);
  }, [options, winner]);

  const handleClearHistory = () => {
    Alert.alert("Clear history", "Are you sure you want to delete all?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Universe Splitter by dcaracas</Text>
        <Text style={styles.subtitle}>
          Let Quantum Mechanics Choose For You!
        </Text>

        <View style={styles.card}>
          {options.map((opt, i) => (
            <OptionInput
              key={i}
              index={i}
              value={opt}
              onChange={(text) => updateOption(i, text)}
              onRemove={() => removeOption(i)}
              canRemove={options.length > 2}
            />
          ))}

          {options.length < MAX_OPTIONS && (
            <TouchableOpacity onPress={addOption} style={styles.addBtn}>
              <Text style={styles.addBtnText}>+ Add option</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.splitBtn, fetchingQuantum && styles.splitBtnDisabled]}
          onPress={handleSplit}
          activeOpacity={0.85}
          disabled={fetchingQuantum}
        >
          {fetchingQuantum ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.splitBtnText}>Consulting the quantum vacuum…</Text>
            </View>
          ) : (
            <Text style={styles.splitBtnText}>Split now</Text>
          )}
        </TouchableOpacity>

        <HistoryPath history={history} onClear={handleClearHistory} />
      </ScrollView>

      <UniverseSplitAnimation
        visible={splitting}
        winner={winner}
        onComplete={handleAnimationComplete}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#0a0518" },
  container: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 60,
  },
  title: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: "#8578ad",
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
    paddingHorizontal: 10,
  },
  card: {
    backgroundColor: "#120c24",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#231a42",
  },
  addBtn: {
    marginTop: 4,
    paddingVertical: 10,
    alignItems: "center",
  },
  addBtnText: {
    color: "#a08fd6",
    fontSize: 14,
    fontWeight: "600",
  },
  splitBtn: {
    marginTop: 22,
    backgroundColor: "#6c3ef5",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#6c3ef5",
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  splitBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  splitBtnDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
