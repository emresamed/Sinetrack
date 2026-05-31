import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { GenreInfo, GENRES } from "@/services/tmdb";

type Props = {
  selectedId: number;
  onChange: (genreId: number) => void;
};

function GenreChip({
  genre,
  selected,
  onPress,
}: {
  genre: GenreInfo;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.card,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Ionicons
        name={genre.ionicon as any}
        size={14}
        color={selected ? "#fff" : colors.mutedForeground}
      />
      <Text
        style={[
          styles.chipText,
          { color: selected ? "#fff" : colors.mutedForeground },
        ]}
      >
        {genre.name}
      </Text>
    </Pressable>
  );
}

export default function GenreBar({ selectedId, onChange }: Props) {
  const scrollRef = useRef<ScrollView>(null);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scroll}
    >
      {GENRES.map((genre) => (
        <GenreChip
          key={genre.id}
          genre={genre}
          selected={selectedId === genre.id}
          onPress={() => onChange(genre.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  container: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
});
