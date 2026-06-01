import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { MovieLabel } from "@/context/WatchlistContext";

type LabelOption = {
  label: MovieLabel;
  icon: string;
  color: string;
  desc: string;
};

const LABELS: LabelOption[] = [
  { label: "Yüksek Tempo", icon: "flame",         color: "#FF6200", desc: "Nefes kesen aksiyon" },
  { label: "Derin Etki",   icon: "heart",          color: "#E53935", desc: "Duygusal sarsıntı" },
  { label: "Zihin Açıcı",  icon: "bulb",           color: "#3B82F6", desc: "Düşündürücü ve derin" },
  { label: "Vakit Kaybı",  icon: "trash-outline",  color: "#666666", desc: "Beklentiyi karşılamadı" },
];

type Props = {
  visible: boolean;
  movieTitle: string;
  onSelect: (label: MovieLabel, rating?: number) => void;
  onDismiss: () => void;
};

export default function LabelModal({ visible, movieTitle, onSelect, onDismiss }: Props) {
  const colors = useColors();
  const [step, setStep] = useState<"label" | "rating">("label");
  const [chosenLabel, setChosenLabel] = useState<MovieLabel | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const handleLabelSelect = (label: MovieLabel) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setChosenLabel(label);
    setStep("rating");
  };

  const handleRating = (rating: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (chosenLabel) onSelect(chosenLabel, rating);
    reset();
  };

  const handleSkip = () => {
    if (chosenLabel) onSelect(chosenLabel, undefined);
    reset();
  };

  const reset = () => {
    setStep("label");
    setChosenLabel(null);
    setHovered(null);
  };

  const handleDismiss = () => {
    reset();
    onDismiss();
  };

  const labelColor = chosenLabel
    ? LABELS.find((l) => l.label === chosenLabel)?.color ?? colors.primary
    : colors.primary;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleDismiss}>
      <Pressable style={styles.overlay} onPress={handleDismiss}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handle} />

          {step === "label" ? (
            <>
              <Text style={[styles.title, { color: colors.foreground }]}>Nasıldı?</Text>
              <Text style={[styles.movieTitle, { color: colors.mutedForeground }]} numberOfLines={1}>
                {movieTitle}
              </Text>

              <View style={styles.grid}>
                {LABELS.map((opt) => (
                  <Pressable
                    key={opt.label}
                    onPress={() => handleLabelSelect(opt.label)}
                    style={[styles.labelBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                  >
                    <View style={[styles.iconCircle, { backgroundColor: opt.color + "22" }]}>
                      <Ionicons name={opt.icon as any} size={22} color={opt.color} />
                    </View>
                    <Text style={[styles.labelName, { color: colors.foreground }]}>{opt.label}</Text>
                    <Text style={[styles.labelDesc, { color: colors.mutedForeground }]}>{opt.desc}</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable onPress={handleDismiss} style={styles.dismissBtn}>
                <Text style={[styles.dismissText, { color: colors.mutedForeground }]}>İptal</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.foreground }]}>Puanın?</Text>
              <Text style={[styles.movieTitle, { color: colors.mutedForeground }]} numberOfLines={1}>
                {movieTitle}
              </Text>

              <View style={styles.starsWrap}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                  const active = hovered !== null ? n <= hovered : false;
                  return (
                    <Pressable
                      key={n}
                      onPressIn={() => setHovered(n)}
                      onPressOut={() => setHovered(null)}
                      onPress={() => handleRating(n)}
                      style={styles.starBtn}
                      hitSlop={6}
                    >
                      <Ionicons
                        name={active ? "star" : "star-outline"}
                        size={28}
                        color={active ? labelColor : colors.border}
                      />
                      <Text style={[styles.starNum, { color: active ? labelColor : colors.mutedForeground }]}>
                        {n}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.ratingHint}>
                <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
                  {hovered === null
                    ? "Bir puan seç"
                    : hovered <= 3
                    ? "Çok kötü"
                    : hovered <= 5
                    ? "Fena değil"
                    : hovered <= 7
                    ? "İyi"
                    : hovered <= 9
                    ? "Harika"
                    : "Mükemmel!"}
                </Text>
              </View>

              <Pressable onPress={handleSkip} style={styles.dismissBtn}>
                <Text style={[styles.dismissText, { color: colors.mutedForeground }]}>
                  Puanlamadan geç
                </Text>
              </Pressable>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export const LABEL_COLORS: Record<MovieLabel, string> = {
  "Yüksek Tempo": "#FF6200",
  "Derin Etki":   "#E53935",
  "Zihin Açıcı":  "#3B82F6",
  "Vakit Kaybı":  "#666666",
};

export const LABEL_ICONS: Record<MovieLabel, string> = {
  "Yüksek Tempo": "flame",
  "Derin Etki":   "heart",
  "Zihin Açıcı":  "bulb",
  "Vakit Kaybı":  "trash-outline",
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#444",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
    textAlign: "center",
  },
  movieTitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginBottom: 24,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  labelBtn: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
    alignItems: "flex-start",
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  labelName: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
  },
  labelDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  starsWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  starBtn: {
    alignItems: "center",
    gap: 4,
  },
  starNum: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
  },
  ratingHint: {
    alignItems: "center",
    marginBottom: 20,
    height: 20,
  },
  hintText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  dismissBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
  dismissText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
