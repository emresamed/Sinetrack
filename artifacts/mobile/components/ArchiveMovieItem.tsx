import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { ArchivedMovie, MovieLabel, useWatchlist } from "@/context/WatchlistContext";
import { getPosterUrl } from "@/services/tmdb";
import LabelModal from "@/components/LabelModal";
import GroupPickerModal from "@/components/GroupPickerModal";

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

type Props = {
  entry: ArchivedMovie;
  onRemove: (id: number) => void;
  compact?: boolean;
};

export default function ArchiveMovieItem({ entry, onRemove, compact = false }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { updateArchiveEntry } = useWatchlist();
  const { movie, label, userRating } = entry;
  const posterUrl = getPosterUrl(movie.poster_path);
  const year = movie.release_date ? movie.release_date.substring(0, 4) : "";
  const labelColor = LABEL_COLORS[label];
  const labelIcon = LABEL_ICONS[label];
  const [showEdit, setShowEdit] = useState(false);
  const [showGroup, setShowGroup] = useState(false);

  const handlePress = () => router.push(`/movie/${movie.id}`);

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRemove(movie.id);
  };

  const handleEdit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowEdit(true);
  };

  const handleEditSave = (newLabel: MovieLabel, newRating?: number) => {
    setShowEdit(false);
    updateArchiveEntry(movie.id, newLabel, newRating);
  };

  return (
    <>
      <Pressable
        onPress={handlePress}
        style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.noPoster, { backgroundColor: colors.secondary }]}>
            <Ionicons name="film-outline" size={24} color={colors.mutedForeground} />
          </View>
        )}

        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
            {movie.title}
          </Text>

          <View style={styles.meta}>
            {userRating !== undefined ? (
              <View style={[styles.ratingBadge, { backgroundColor: labelColor }]}>
                <Ionicons name="star" size={9} color="#fff" />
                <Text style={styles.ratingText}>{userRating}/10</Text>
              </View>
            ) : null}
            {year ? <Text style={[styles.year, { color: colors.mutedForeground }]}>{year}</Text> : null}
          </View>

          {!compact && (
            <View style={[styles.labelChip, { backgroundColor: labelColor + "22", borderColor: labelColor }]}>
              <Ionicons name={labelIcon as any} size={11} color={labelColor} />
              <Text style={[styles.labelText, { color: labelColor }]}>{label}</Text>
            </View>
          )}

          <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
            {movie.overview}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowGroup(true); }} style={styles.actionBtn} hitSlop={8}>
            <Ionicons name="layers-outline" size={16} color={colors.mutedForeground} />
          </Pressable>
          <Pressable onPress={handleEdit} style={styles.actionBtn} hitSlop={8}>
            <Ionicons name="pencil-outline" size={16} color={colors.mutedForeground} />
          </Pressable>
          <Pressable onPress={handleRemove} style={styles.actionBtn} hitSlop={8}>
            <Ionicons name="close" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </Pressable>

      <LabelModal
        visible={showEdit}
        movieTitle={movie.title}
        onSelect={handleEditSave}
        onDismiss={() => setShowEdit(false)}
      />
      <GroupPickerModal
        visible={showGroup}
        movieId={movie.id}
        movieTitle={movie.title}
        onDismiss={() => setShowGroup(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    alignItems: "center",
  },
  poster: { width: 72, height: 110 },
  noPoster: { alignItems: "center", justifyContent: "center" },
  content: { flex: 1, padding: 12, paddingRight: 6, gap: 5 },
  title: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  meta: { flexDirection: "row", alignItems: "center", gap: 8 },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 20,
  },
  ratingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  year: { fontSize: 12, fontFamily: "Inter_400Regular" },
  labelChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  labelText: {
    fontSize: 11,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  overview: { fontSize: 12, lineHeight: 17, fontFamily: "Inter_400Regular" },
  actions: {
    paddingRight: 4,
    paddingTop: 4,
    alignSelf: "flex-start",
    alignItems: "center",
    gap: 2,
  },
  actionBtn: {
    padding: 8,
  },
});
