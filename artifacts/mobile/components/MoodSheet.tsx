import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { getMoodLabel } from "@/services/tmdb";

type Props = {
  visible: boolean;
  tempo: number;
  zihinselYuk: number;
  onChangeTempo: (v: number) => void;
  onChangeYuk: (v: number) => void;
  onApply: () => void;
  onReset: () => void;
  onDismiss: () => void;
};

type SliderProps = {
  value: number;
  onChange: (v: number) => void;
  leftLabel: string;
  rightLabel: string;
  accentColor: string;
};

function MoodSlider({ value, onChange, leftLabel, rightLabel, accentColor }: SliderProps) {
  const colors = useColors();
  const [trackWidth, setTrackWidth] = useState(0);
  const trackWidthRef = useRef(0);
  const valueRef = useRef(value);
  const startValueRef = useRef(value);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        startValueRef.current = valueRef.current;
        if (trackWidthRef.current > 0) {
          const ratio = Math.max(0, Math.min(1, e.nativeEvent.locationX / trackWidthRef.current));
          const newVal = Math.round(ratio * 100);
          onChange(newVal);
          Haptics.selectionAsync();
        }
      },
      onPanResponderMove: (_e, gs) => {
        if (trackWidthRef.current > 0) {
          const startRatio = startValueRef.current / 100;
          const delta = gs.dx / trackWidthRef.current;
          const newRatio = Math.max(0, Math.min(1, startRatio + delta));
          onChange(Math.round(newRatio * 100));
        }
      },
    })
  ).current;

  const fillPercent = `${value}%` as `${number}%`;
  const thumbLeft = trackWidth > 0 ? (trackWidth - 24) * (value / 100) : 0;

  return (
    <View style={styles.sliderContainer}>
      <View
        style={[styles.track, { backgroundColor: colors.secondary }]}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          trackWidthRef.current = w;
          setTrackWidth(w);
        }}
        {...panResponder.panHandlers}
      >
        <View style={[styles.fill, { width: fillPercent, backgroundColor: accentColor }]} />
        <View
          style={[
            styles.thumb,
            {
              left: thumbLeft,
              backgroundColor: accentColor,
              borderColor: colors.background,
            },
          ]}
        />
      </View>
      <View style={styles.sliderLabels}>
        <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>{leftLabel}</Text>
        <Text style={[styles.sliderValue, { color: accentColor }]}>{value}%</Text>
        <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>{rightLabel}</Text>
      </View>
    </View>
  );
}

export default function MoodSheet({
  visible,
  tempo,
  zihinselYuk,
  onChangeTempo,
  onChangeYuk,
  onApply,
  onReset,
  onDismiss,
}: Props) {
  const colors = useColors();
  const moodLabel = getMoodLabel(tempo, zihinselYuk);

  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4,
        speed: 14,
      }).start();
    } else {
      slideAnim.setValue(300);
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Animated.View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Pressable onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />

            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
                  Ruh Halini Seç
                </Text>
                <View style={styles.moodRow}>
                  <Ionicons name="sparkles" size={12} color={colors.primary} />
                  <Text style={[styles.moodLabel, { color: colors.primary }]}>{moodLabel}</Text>
                </View>
              </View>
              <Pressable onPress={onDismiss}>
                <Ionicons name="close" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="flash-outline" size={16} color="#FF6200" />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tempo</Text>
              </View>
              <View style={styles.sectionLabels}>
                <Text style={[styles.extremeLabel, { color: colors.mutedForeground }]}>Sakin</Text>
                <Text style={[styles.extremeLabel, { color: colors.mutedForeground }]}>Adrenalin</Text>
              </View>
              <MoodSlider
                value={tempo}
                onChange={onChangeTempo}
                leftLabel="Düşük"
                rightLabel="Yüksek"
                accentColor="#FF6200"
              />
            </View>

            <View style={[styles.section, styles.sectionBorder, { borderTopColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Ionicons name="bulb-outline" size={16} color="#3B82F6" />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Zihinsel Yük</Text>
              </View>
              <View style={styles.sectionLabels}>
                <Text style={[styles.extremeLabel, { color: colors.mutedForeground }]}>Hafif</Text>
                <Text style={[styles.extremeLabel, { color: colors.mutedForeground }]}>Beyin Yakan</Text>
              </View>
              <MoodSlider
                value={zihinselYuk}
                onChange={onChangeYuk}
                leftLabel="Kafa Boşaltmalık"
                rightLabel="Ağır"
                accentColor="#3B82F6"
              />
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={() => { onReset(); onDismiss(); }}
                style={[styles.resetBtn, { borderColor: colors.border }]}
              >
                <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Sıfırla</Text>
              </Pressable>
              <Pressable
                onPress={() => { onApply(); onDismiss(); }}
                style={[styles.applyBtn, { backgroundColor: colors.primary }]}
              >
                <Ionicons name="checkmark" size={16} color="#fff" />
                <Text style={styles.applyText}>Uygula</Text>
              </Pressable>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  moodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  moodLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionBorder: {
    borderTopWidth: 1,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  sectionLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  extremeLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
  },
  sliderContainer: {
    gap: 8,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "visible",
    position: "relative",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
  thumb: {
    position: "absolute",
    top: -9,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  sliderLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  sliderValue: {
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  resetText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  applyText: {
    fontSize: 15,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
