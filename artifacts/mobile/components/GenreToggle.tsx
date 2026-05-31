import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Genre } from "@/services/tmdb";

type Props = {
  selected: Genre;
  onChange: (genre: Genre) => void;
};

export default function GenreToggle({ selected, onChange }: Props) {
  const colors = useColors();

  const actionScale = useRef(new Animated.Value(1)).current;
  const dramaScale = useRef(new Animated.Value(1)).current;

  const animate = (anim: Animated.Value, to: number) => {
    Animated.spring(anim, {
      toValue: to,
      useNativeDriver: true,
      speed: 60,
      bounciness: 4,
    }).start();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
      <Animated.View style={{ flex: 1, transform: [{ scale: actionScale }] }}>
        <Pressable
          onPress={() => onChange("action")}
          onPressIn={() => animate(actionScale, 0.95)}
          onPressOut={() => animate(actionScale, 1)}
          style={[
            styles.tab,
            selected === "action" && [styles.activeTab, { backgroundColor: colors.primary }],
          ]}
        >
          <Text
            style={[
              styles.tabText,
              { color: selected === "action" ? "#fff" : colors.mutedForeground },
            ]}
          >
            Yüksek Tempo
          </Text>
          <Text
            style={[
              styles.tabSubtext,
              { color: selected === "action" ? "rgba(255,255,255,0.7)" : colors.mutedForeground },
            ]}
          >
            Aksiyon
          </Text>
        </Pressable>
      </Animated.View>

      <Animated.View style={{ flex: 1, transform: [{ scale: dramaScale }] }}>
        <Pressable
          onPress={() => onChange("drama")}
          onPressIn={() => animate(dramaScale, 0.95)}
          onPressOut={() => animate(dramaScale, 1)}
          style={[
            styles.tab,
            selected === "drama" && [styles.activeTab, { backgroundColor: colors.accent }],
          ]}
        >
          <Text
            style={[
              styles.tabText,
              { color: selected === "drama" ? "#fff" : colors.mutedForeground },
            ]}
          >
            Derin Etki
          </Text>
          <Text
            style={[
              styles.tabSubtext,
              { color: selected === "drama" ? "rgba(255,255,255,0.7)" : colors.mutedForeground },
            ]}
          >
            Dram
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 11,
    alignItems: "center",
  },
  activeTab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  tabSubtext: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
});
