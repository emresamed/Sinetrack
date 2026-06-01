import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Movie, getPosterUrl } from "@/services/tmdb";
import { MovieLabel, useWatchlist } from "@/context/WatchlistContext";
import LabelModal from "@/components/LabelModal";
import GroupPickerModal from "@/components/GroupPickerModal";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32;

type Props = {
  movie: Movie;
  showArchiveButton?: boolean;
};

export default function MovieCard({ movie, showArchiveButton = false }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, moveToArchive, isInArchive } =
    useWatchlist();
  const [showLabel, setShowLabel] = useState(false);
  const [showGroup, setShowGroup] = useState(false);
  const posterUrl = getPosterUrl(movie.poster_path);
  const inWatchlist = isInWatchlist(movie.id);
  const inArchive = isInArchive(movie.id);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => router.push(`/movie/${movie.id}`);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  };

  const handleWatchlistToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (inWatchlist) removeFromWatchlist(movie.id);
    else addToWatchlist(movie);
  };

  const handleArchivePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowLabel(true);
  };

  const handleLabelSelect = (label: MovieLabel, rating?: number) => {
    setShowLabel(false);
    moveToArchive(movie, label, rating);
  };

  const rating = Math.round(movie.vote_average * 10) / 10;
  const year = movie.release_date ? movie.release_date.substring(0, 4) : "";

  return (
    <>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {posterUrl ? (
            <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
          ) : (
            <View style={[styles.poster, styles.noPoster, { backgroundColor: colors.secondary }]}>
              <Ionicons name="film-outline" size={48} color={colors.mutedForeground} />
            </View>
          )}

          <View style={styles.info}>
            <View style={styles.topRow}>
              <View style={[styles.ratingBadge, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
                <Ionicons name="star" size={10} color="#fff" />
                <Text style={styles.ratingText}>{rating}</Text>
              </View>
              {year ? <Text style={[styles.year, { color: colors.mutedForeground }]}>{year}</Text> : null}
            </View>

            <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
              {movie.title}
            </Text>

            <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={3}>
              {movie.overview}
            </Text>

            <View style={styles.actions}>
              {showArchiveButton && !inArchive ? (
                <Pressable
                  onPress={handleArchivePress}
                  style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                >
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.actionBtnText}>İzledim</Text>
                </Pressable>
              ) : inArchive ? (
                <View style={[styles.actionBtn, { backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }]}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.accent} />
                  <Text style={[styles.actionBtnText, { color: colors.accent }]}>Arşivde</Text>
                </View>
              ) : (
                <Pressable
                  onPress={handleWatchlistToggle}
                  style={[
                    styles.actionBtn,
                    {
                      backgroundColor: inWatchlist ? colors.secondary : colors.primary,
                      borderWidth: inWatchlist ? 1 : 0,
                      borderColor: inWatchlist ? colors.border : "transparent",
                    },
                  ]}
                >
                  <Ionicons
                    name={inWatchlist ? "bookmark" : "bookmark-outline"}
                    size={16}
                    color={inWatchlist ? colors.primary : "#fff"}
                  />
                  <Text style={[styles.actionBtnText, { color: inWatchlist ? colors.primary : "#fff" }]}>
                    {inWatchlist ? "Listede" : "Listeye Ekle"}
                  </Text>
                </Pressable>
              )}

              {showArchiveButton && (
                <Pressable
                  onPress={() => setShowGroup(true)}
                  style={[styles.detailBtn, { borderColor: colors.border }]}
                >
                  <Ionicons name="layers-outline" size={18} color={colors.mutedForeground} />
                </Pressable>
              )}

              <Pressable onPress={handlePress} style={[styles.detailBtn, { borderColor: colors.border }]}>
                <Ionicons name="information-circle-outline" size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Animated.View>

      <LabelModal
        visible={showLabel}
        movieTitle={movie.title}
        onSelect={handleLabelSelect}
        onDismiss={() => setShowLabel(false)}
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
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: "hidden",
    marginHorizontal: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  poster: { width: "100%", height: 320 },
  noPoster: { alignItems: "center", justifyContent: "center" },
  info: { padding: 16, paddingTop: 12 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  ratingText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  year: { fontSize: 13, fontFamily: "Inter_400Regular" },
  title: {
    fontSize: 20,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
    lineHeight: 26,
  },
  overview: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  actions: { flexDirection: "row", gap: 10, alignItems: "center" },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  detailBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
