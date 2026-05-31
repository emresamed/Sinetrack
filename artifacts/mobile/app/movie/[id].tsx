import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { fetchMovieDetail, getBackdropUrl, getPosterUrl } from "@/services/tmdb";
import { useWatchlist } from "@/context/WatchlistContext";

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, moveToArchive, isInArchive, watchlist, archive } =
    useWatchlist();

  const movieId = Number(id);
  const inWatchlist = isInWatchlist(movieId);
  const inArchive = isInArchive(movieId);

  const { data: movie, isLoading, isError } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => fetchMovieDetail(movieId),
    enabled: !!movieId,
  });

  const backdropUrl = getBackdropUrl(movie?.backdrop_path ?? null);
  const posterUrl = getPosterUrl(movie?.poster_path ?? null);
  const rating = movie ? Math.round(movie.vote_average * 10) / 10 : 0;
  const year = movie?.release_date ? movie.release_date.substring(0, 4) : "";
  const hours = movie?.runtime ? Math.floor(movie.runtime / 60) : 0;
  const mins = movie?.runtime ? movie.runtime % 60 : 0;

  const handleWatchlistToggle = () => {
    if (!movie) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (inWatchlist) {
      removeFromWatchlist(movie.id);
    } else {
      const movieBase = watchlist.find(m => m.id === movie.id) ?? {
        id: movie.id,
        title: movie.title,
        overview: movie.overview,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        release_date: movie.release_date,
        genre_ids: movie.genres.map(g => g.id),
      };
      addToWatchlist(movieBase);
    }
  };

  const handleArchive = () => {
    if (!movie) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const movieBase = {
      id: movie.id,
      title: movie.title,
      overview: movie.overview,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      vote_average: movie.vote_average,
      vote_count: movie.vote_count,
      release_date: movie.release_date,
      genre_ids: movie.genres.map(g => g.id),
    };
    moveToArchive(movieBase);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Pressable
        onPress={() => router.back()}
        style={[styles.backBtn, { top: topPad + 8, backgroundColor: "rgba(0,0,0,0.6)" }]}
      >
        <Ionicons name="arrow-back" size={22} color="#fff" />
      </Pressable>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : isError || !movie ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
            Film yüklenemedi.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {backdropUrl ? (
            <Image
              source={{ uri: backdropUrl }}
              style={[styles.backdrop, { paddingTop: topPad }]}
              resizeMode="cover"
            />
          ) : posterUrl ? (
            <Image
              source={{ uri: posterUrl }}
              style={[styles.backdrop, { paddingTop: topPad }]}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.backdrop, styles.noBackdrop, { backgroundColor: colors.secondary }]} />
          )}

          <View style={[styles.content, { backgroundColor: colors.background }]}>
            <View style={styles.titleRow}>
              <View style={styles.titleCol}>
                <Text style={[styles.title, { color: colors.foreground }]}>{movie.title}</Text>
                {movie.tagline ? (
                  <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
                    "{movie.tagline}"
                  </Text>
                ) : null}
              </View>
              {posterUrl && (
                <Image source={{ uri: posterUrl }} style={styles.posterThumb} resizeMode="cover" />
              )}
            </View>

            <View style={styles.metaRow}>
              <View style={[styles.ratingBadge, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
                <Ionicons name="star" size={12} color="#fff" />
                <Text style={styles.ratingText}>{rating}</Text>
              </View>
              {year ? <Text style={[styles.metaChip, { color: colors.mutedForeground, backgroundColor: colors.secondary }]}>{year}</Text> : null}
              {movie.runtime > 0 ? (
                <Text style={[styles.metaChip, { color: colors.mutedForeground, backgroundColor: colors.secondary }]}>
                  {hours > 0 ? `${hours}s ` : ""}{mins}d
                </Text>
              ) : null}
            </View>

            {movie.genres.length > 0 && (
              <View style={styles.genres}>
                {movie.genres.map((g) => (
                  <View key={g.id} style={[styles.genreTag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.genreText, { color: colors.mutedForeground }]}>{g.name}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={[styles.overview, { color: colors.foreground }]}>{movie.overview}</Text>

            <View style={styles.actions}>
              {!inArchive && (
                <Pressable
                  onPress={handleWatchlistToggle}
                  style={[
                    styles.mainBtn,
                    {
                      backgroundColor: inWatchlist ? colors.secondary : colors.primary,
                      borderWidth: inWatchlist ? 1 : 0,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={inWatchlist ? "bookmark" : "bookmark-outline"}
                    size={20}
                    color={inWatchlist ? colors.primary : "#fff"}
                  />
                  <Text style={[styles.mainBtnText, { color: inWatchlist ? colors.primary : "#fff" }]}>
                    {inWatchlist ? "Listede" : "İzleneceklere Ekle"}
                  </Text>
                </Pressable>
              )}

              {(inWatchlist || inArchive) && !inArchive && (
                <Pressable
                  onPress={handleArchive}
                  style={[styles.mainBtn, { backgroundColor: colors.accent }]}
                >
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={[styles.mainBtnText, { color: "#fff" }]}>İzledim</Text>
                </Pressable>
              )}

              {inArchive && (
                <View style={[styles.archivedBadge, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
                  <Text style={[styles.archivedText, { color: colors.accent }]}>Arşivde</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  backBtn: {
    position: "absolute",
    left: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    width: "100%",
    height: 280,
  },
  noBackdrop: {
    height: 280,
  },
  content: {
    padding: 20,
    paddingTop: 24,
  },
  titleRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  titleCol: { flex: 1 },
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
    marginBottom: 6,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    lineHeight: 20,
  },
  posterThumb: {
    width: 72,
    height: 104,
    borderRadius: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  ratingText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  metaChip: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  genres: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },
  genreTag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  genreText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
  },
  overview: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    marginBottom: 28,
  },
  actions: {
    flexDirection: "column",
    gap: 10,
    paddingBottom: 40,
  },
  mainBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  mainBtnText: {
    fontSize: 16,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  archivedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  archivedText: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  errorText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
