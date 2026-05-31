import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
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
  {
    label: "Yüksek Tempo",
    icon: "flame",
    color: "#FF6200",
    desc: "Nefes kesen aksiyon",
  },
  {
    label: "Derin Etki",
    icon: "heart",
    color: "#E53935",
    desc: "Duygusal sarsıntı",
  },
  {
    label: "Zihin Açıcı",
    icon: "bulb",
    color: "#3B82F6",
    desc: "Düşündürücü ve derin",
  },
  {
    label: "Vakit Kaybı",
    icon: "trash-outline",
    color: "#666666",
    desc: "Beklentiyi karşılamadı",
  },
];

type Props = {
  visible: boolean;
  movieTitle: string;
  onSelect: (label: MovieLabel) => void;
  onDismiss: () => void;
};

export default function LabelModal({ visible, movieTitle, onSelect, onDismiss }: Props) {
  const colors = useColors();

  const handleSelect = (label: MovieLabel) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSelect(label);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handle} />

          <Text style={[styles.title, { color: colors.foreground }]}>
            Nasıldı?
          </Text>
          <Text style={[styles.movieTitle, { color: colors.mutedForeground }]} numberOfLines={1}>
            {movieTitle}
          </Text>

          <View style={styles.grid}>
            {LABELS.map((opt) => (
              <Pressable
                key={opt.label}
                onPress={() => handleSelect(opt.label)}
                style={[
                  styles.labelBtn,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.iconCircle, { backgroundColor: opt.color + "22" }]}>
                  <Ionicons name={opt.icon as any} size={22} color={opt.color} />
                </View>
                <Text style={[styles.labelName, { color: colors.foreground }]}>
                  {opt.label}
                </Text>
                <Text style={[styles.labelDesc, { color: colors.mutedForeground }]}>
                  {opt.desc}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onDismiss} style={styles.dismissBtn}>
            <Text style={[styles.dismissText, { color: colors.mutedForeground }]}>
              İptal
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export const LABEL_COLORS: Record<MovieLabel, string> = {
  "Yüksek Tempo": "#FF6200",
  "Derin Etki": "#E53935",
  "Zihin Açıcı": "#3B82F6",
  "Vakit Kaybı": "#666666",
};

export const LABEL_ICONS: Record<MovieLabel, string> = {
  "Yüksek Tempo": "flame",
  "Derin Etki": "heart",
  "Zihin Açıcı": "bulb",
  "Vakit Kaybı": "trash-outline",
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
  dismissBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
  dismissText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
