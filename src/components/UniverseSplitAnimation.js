import React, { useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet, Dimensions, Easing } from "react-native";

const { width } = Dimensions.get("window");

export default function UniverseSplitAnimation({ visible, winner, onComplete }) {
  const leftX = useRef(new Animated.Value(0)).current;
  const rightX = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const resultOpacity = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    if (!visible) return;

    leftX.setValue(0);
    rightX.setValue(0);
    flash.setValue(0);
    resultOpacity.setValue(0);
    resultScale.setValue(0.7);

    Animated.sequence([
      // brief flash as the universe "forks"
      Animated.timing(flash, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(flash, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(leftX, {
          toValue: -width,
          duration: 650,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(rightX, {
          toValue: width,
          duration: 650,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(resultOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.spring(resultScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      if (onComplete) onComplete();
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View style={[styles.half, styles.halfLeft, { transform: [{ translateX: leftX }] }]} />
      <Animated.View style={[styles.half, styles.halfRight, { transform: [{ translateX: rightX }] }]} />
      <Animated.View style={[styles.flash, { opacity: flash }]} />
      <Animated.View
        style={[
          styles.resultBox,
          { opacity: resultOpacity, transform: [{ scale: resultScale }] },
        ]}
      >
        <Text style={styles.resultLabel}>Este universo escolheu:</Text>
        <Text style={styles.resultText}>{winner}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  half: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "50%",
    backgroundColor: "#0a0518",
  },
  halfLeft: { left: 0 },
  halfRight: { right: 0 },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#ffffff",
  },
  resultBox: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  resultLabel: {
    color: "#a08fd6",
    fontSize: 14,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  resultText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
  },
});
