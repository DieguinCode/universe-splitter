import React, { useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  useWindowDimensions,
} from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

const ROW_HEIGHT = 96;
const TOP_PAD = 34;
const BOTTOM_PAD = 24;
const MAX_NODES = 40; // limita a trilha visual
const HORIZONTAL_PADDING = 40; // deve casar com o padding do container no HomeScreen

function formatShortDate(ts) {
  const d = new Date(ts);
  return (
    d.toLocaleDateString([], { day: "2-digit", month: "2-digit" }) +
    " · " +
    d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
}

function PulsingGlow({ x, y }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 2.4,
          duration: 1500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 1500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: x - 13,
        top: y - 13,
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: "#ffd166",
        opacity,
        transform: [{ scale }],
      }}
    />
  );
}

export default function HistoryPath({ history, onClear }) {
  const { width } = useWindowDimensions();
  const containerWidth = Math.max(width - HORIZONTAL_PADDING, 240);
  const centerX = containerWidth / 2;
  const offsetX = Math.min(containerWidth * 0.27, 100);
  const nodeWidth = Math.max(containerWidth / 2 - offsetX - 30, 96);
  const dotGap = 14;

  // a trilha é lida de baixo pra cima
  const chronological = useMemo(() => {
    return [...history].reverse().slice(-MAX_NODES);
  }, [history]);

  if (!chronological.length) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>
          No split yet. Make your first choice above.
        </Text>
      </View>
    );
  }

  const points = chronological.map((item, i) => {
    const isLeftSide = i % 2 === 0;
    return {
      x: centerX + (isLeftSide ? -offsetX : offsetX),
      y: TOP_PAD + i * ROW_HEIGHT,
      item,
      isLeftSide,
      isLatest: i === chronological.length - 1,
    };
  });

  const svgHeight = TOP_PAD + (chronological.length - 1) * ROW_HEIGHT + BOTTOM_PAD;

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const latest = points[points.length - 1];

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Your path through the multiverse</Text>
        <TouchableOpacity onPress={onClear}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <View style={{ width: containerWidth, height: svgHeight, alignSelf: "center" }}>
        <Svg width={containerWidth} height={svgHeight} style={StyleSheet.absoluteFill}>
          <Path d={pathD} stroke="#3b2c66" strokeWidth={2} strokeDasharray="6,7" fill="none" />
          {points.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={p.isLatest ? 7 : 5}
              fill={p.isLatest ? "#ffd166" : "#8f7fd9"}
              stroke={p.isLatest ? "#ffe8a3" : "#4a3a80"}
              strokeWidth={p.isLatest ? 2 : 0}
            />
          ))}
        </Svg>

        <PulsingGlow x={latest.x} y={latest.y} />

        {points.map((p, i) => (
          <View
            key={p.item.id ?? i}
            style={[
              styles.nodeWrap,
              {
                top: p.y - (p.isLatest ? 34 : 24),
                width: nodeWidth,
                left: p.isLeftSide ? p.x - dotGap - nodeWidth : p.x + dotGap,
                alignItems: p.isLeftSide ? "flex-end" : "flex-start",
              },
            ]}
          >
            {p.isLatest && (
              <View style={styles.hereTag}>
                <Text style={styles.hereTagText}>YOU ARE HERE!</Text>
              </View>
            )}
            <View
              style={[
                styles.nodeCard,
                p.isLatest && styles.nodeCardLatest,
              ]}
            >
              <Text
                style={[styles.nodeWinner, p.isLatest && styles.nodeWinnerLatest]}
                numberOfLines={2}
              >
                {p.item.winner}
              </Text>
              <Text style={styles.nodeDate}>{formatShortDate(p.item.timestamp)}</Text>
            </View>
          </View>
        ))}
      </View>

      {history.length > MAX_NODES && (
        <Text style={styles.truncatedNote}>
          Showing the {MAX_NODES} most recent splits out of {history.length}.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 28 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { color: "#fff", fontSize: 16, fontWeight: "700" },
  clearText: { color: "#a08fd6", fontSize: 13 },
  emptyBox: {
    marginTop: 32,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#150f28",
    borderWidth: 1,
    borderColor: "#2a1f4d",
  },
  emptyText: { color: "#8578ad", textAlign: "center", fontSize: 13, lineHeight: 19 },
  nodeWrap: {
    position: "absolute",
  },
  hereTag: {
    backgroundColor: "#ffd166",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 5,
  },
  hereTagText: {
    color: "#2a1a00",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  nodeCard: {
    backgroundColor: "#150f28",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#2a1f4d",
    maxWidth: "100%",
  },
  nodeCardLatest: {
    borderColor: "#ffd166",
    backgroundColor: "#241a0f",
    shadowColor: "#ffd166",
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  nodeWinner: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  nodeWinnerLatest: {
    color: "#ffe8a3",
  },
  nodeDate: {
    color: "#6f6390",
    fontSize: 10,
    marginTop: 2,
  },
  truncatedNote: {
    color: "#6f6390",
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
  },
});
