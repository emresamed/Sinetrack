import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Movie, getPosterUrl } from "@/services/tmdb";

type Props = {
  movie: Movie;
  onRemove: (id: number) => void;
  showRemoveIcon?: boolean;
  rightIcon?: React.ReactNode;
};

export default function ArchiveMovieItem({ movie, onRemove, showRemoveIcon = true, rightIcon }: Props) {
  const colors = useColors();
  const router = useRouter();
  const posterUrl = getPosterUrl(movie.poster_path);
  const rating = Math.round(movie.vote_average * 10) / 10;
  const year = movie.release_date ? movie.release_date.substring(0, 4) : "";

  const handlePress = () => {
    router.push(`/movie/${movie.id}`);
  };

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRemove(movie.id);
  };

  return (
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
          <View style={[styles.ratingBadge, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
            <Ionicons name="star" size={9} color="#fff" />
            <Text style={styles.ratingText}>{rating}</Text>
          </View>
          {year ? <Text style={[styles.year, { color: colors.mutedForeground }]}>{year}</Text> : null}
        </View>
        <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
          {movie.overview}
        </Text>
      </View>

      {rightIcon || (showRemoveIcon && (
        <Pressable onPress={handleRemove} style={styles.removeBtn} hitSlop={8}>
          <Ionicons name="close" size={18} color={colors.mutedForeground} />
        </Pressable>
      ))}
    </Pressable>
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
  poster: {
    width: 72,
    height: 100,
  },
  noPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 12,
    paddingRight: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
    lineHeight: 20,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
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
  year: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  overview: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: "Inter_400Regular",
  },
  removeBtn: {
    padding: 12,
    alignSelf: "flex-start",
    marginTop: 4,
  },
});
