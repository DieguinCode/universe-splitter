import React from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function OptionInput({ value, index, onChange, onRemove, canRemove }) {
  return (
    <View style={styles.row}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{index + 1}</Text>
      </View>
      <TextInput
        style={styles.input}
        placeholder={`Option ${index + 1}`}
        placeholderTextColor="#7a6f9c"
        value={value}
        onChangeText={onChange}
        maxLength={60}
      />
      {canRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.removeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.removeText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#2a1f4d",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  badgeText: {
    color: "#c9b8ff",
    fontSize: 12,
    fontWeight: "700",
  },
  input: {
    flex: 1,
    backgroundColor: "#1a1330",
    color: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#332457",
  },
  removeBtn: {
    marginLeft: 8,
    padding: 6,
  },
  removeText: {
    color: "#a08fd6",
    fontSize: 16,
    fontWeight: "700",
  },
});
