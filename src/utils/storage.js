import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "@universe_splitter_history";

export async function loadHistory() {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn("Failed to load history", e);
    return [];
  }
}

export async function saveHistory(history) {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn("Failed to save history", e);
  }
}

export async function addHistoryEntry(entry) {
  const current = await loadHistory();
  const updated = [entry, ...current].slice(0, 200); // keep last 200 splits
  await saveHistory(updated);
  return updated;
}

export async function clearHistory() {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
