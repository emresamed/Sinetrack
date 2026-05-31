import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { MOOD_TILES, MoodTile } from "@/data/moodTiles";
import { Movie, fetchMoviesByGenreId, getPosterUrl } from "@/services/tmdb";
import { useWatchlist } from "@/context/WatchlistContext";

function WaveformBars({ active, color }: { active: boolean; color: string }) {
  const anims = useRef(
    Array.from({ length: 5 }, () => new Animated.Value(0.25))
  ).current;
  const loops = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    loops.current.forEach((l) => l.stop());
    loops.current = [];
    if (active) {
      loops.current = anims.map((anim, i) => {
        const duration = 220 + i * 60;
        const loop = Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 1,
              duration,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0.15,
              duration,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ])
        );
        loop.start();
        return loop;
      });
    } else {
      anims.forEach((a) =>
        Animated.timing(a, {
          toValue: 0.25,
          duration: 200,
          useNativeDriver: true,
        }).start()
      );
    }
    return () => loops.current.forEach((l) => l.stop());
  }, [active]);

  return (
    <View style={styles.waveform}>
      {anims.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.waveBar,
            { backgroundColor: color, transform: [{ scaleY: anim }] },
          ]}
        />
      ))}
    </View>
  );
}

function MoodCard({
  tile,
  selected,
  onPress,
}: {
  tile: MoodTile;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.93,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        bounciness: 8,
        speed: 20,
      }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], flex: 1 }}>
      <Pressable
        onPress={handlePress}
        style={[
          styles.moodCard,
          {
            backgroundColor: selected
              ? tile.accentColor + "20"
              : colors.card,
            borderColor: selected ? tile.accentColor : colors.border,
            borderWidth: selected ? 1.5 : 1,
          },
        ]}
      >
        <View style={styles.moodCardTop}>
          <View
            style={[
              styles.moodIconWrap,
              { backgroundColor: tile.accentColor + "25" },
            ]}
          >
            <Ionicons
              name={tile.icon as any}
              size={22}
              color={tile.accentColor}
            />
          </View>
          {selected && (
            <WaveformBars active={selected} color={tile.accentColor} />
          )}
        </View>
        <Text
          style={[
            styles.moodLabel,
            { color: selected ? tile.accentColor : colors.foreground },
          ]}
        >
          {tile.label}
        </Text>
        <Text
          style={[styles.moodDesc, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {tile.desc}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function MovieResult({
  movie,
  accentColor,
}: {
  movie: Movie;
  accentColor: string;
}) {
  const colors = useColors();
  const { addToWatchlist, isInWatchlist } = useWatchlist();
  const posterUrl = getPosterUrl(movie.poster_path);
  const rating = Math.round(movie.vote_average * 10) / 10;
  const year = movie.release_date ? movie.release_date.substring(0, 4) : "";
  const inList = isInWatchlist(movie.id);

  return (
    <View
      style={[
        styles.movieResult,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {posterUrl ? (
        <Image
          source={{ uri: posterUrl }}
          style={styles.moviePoster}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.moviePoster,
            { backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" },
          ]}
        >
          <Ionicons name="film-outline" size={28} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.movieInfo}>
        <Text
          style={[styles.movieTitle, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {movie.title}
        </Text>
        <View style={styles.movieMeta}>
          <View
            style={[
              styles.ratingBadge,
              { backgroundColor: rating >= 7 ? accentColor : colors.secondary },
            ]}
          >
            <Ionicons name="star" size={10} color="#fff" />
            <Text style={styles.ratingText}>{rating}</Text>
          </View>
          {year ? (
            <Text style={[styles.yearText, { color: colors.mutedForeground }]}>
              {year}
            </Text>
          ) : null}
        </View>
        <Text
          style={[styles.movieOverview, { color: colors.mutedForeground }]}
          numberOfLines={3}
        >
          {movie.overview}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          addToWatchlist(movie);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        style={[
          styles.addBtn,
          {
            backgroundColor: inList ? colors.secondary : accentColor,
            borderWidth: inList ? 1 : 0,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons
          name={inList ? "bookmark" : "bookmark-outline"}
          size={16}
          color={inList ? accentColor : "#fff"}
        />
      </Pressable>
    </View>
  );
}

export default function SoundtrackScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [songText, setSongText] = useState("");
  const [selectedTile, setSelectedTile] = useState<MoodTile | null>(null);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const { data: movies, isLoading } = useQuery<Movie[]>({
    queryKey: ["soundtrack-movies", selectedTile?.id],
    queryFn: async () => {
      if (!selectedTile) return [];
      const results = await Promise.all(
        selectedTile.genreIds.map((id) => fetchMoviesByGenreId(id))
      );
      const all = results.flatMap((r) => r.movies);
      const seen = new Set<number>();
      return all
        .filter((m) => {
          if (seen.has(m.id) || !m.poster_path || !m.overview) return false;
          seen.add(m.id);
          return true;
        })
        .sort((a, b) => b.vote_average - a.vote_average)
        .slice(0, 3);
    },
    enabled: !!selectedTile,
    staleTime: 5 * 60 * 1000,
  });

  const rows: MoodTile[][] = [];
  for (let i = 0; i < MOOD_TILES.length; i += 2) {
    rows.push(MOOD_TILES.slice(i, i + 2));
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 40 : 110 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Şarkıdan Filme
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Dinlediğinin ruhuna göre film bul
          </Text>
        </View>
        <View style={[styles.headIcon, { backgroundColor: colors.primary + "18" }]}>
          <Ionicons name="musical-notes-outline" size={28} color={colors.primary} />
        </View>
      </View>

      <View
        style={[
          styles.inputWrap,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
        <TextInput
          style={[styles.input, { color: colors.foreground }]}
          placeholder="Şu an ne dinliyorsun?"
          placeholderTextColor={colors.mutedForeground}
          value={songText}
          onChangeText={setSongText}
          maxLength={80}
          returnKeyType="done"
        />
        {songText.length > 0 && (
          <Pressable onPress={() => setSongText("")}>
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        O ŞARKI SANA NASIL HİSSETTİRİYOR?
      </Text>

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((tile) => (
              <MoodCard
                key={tile.id}
                tile={tile}
                selected={selectedTile?.id === tile.id}
                onPress={() =>
                  setSelectedTile((prev) =>
                    prev?.id === tile.id ? null : tile
                  )
                }
              />
            ))}
            {row.length === 1 && <View style={{ flex: 1 }} />}
          </View>
        ))}
      </View>

      {selectedTile && (
        <View style={styles.resultsSection}>
          <View style={styles.resultsHeader}>
            <View
              style={[
                styles.resultsDivider,
                { backgroundColor: selectedTile.accentColor },
              ]}
            />
            <View style={styles.resultsTitleWrap}>
              {songText.trim() ? (
                <Text
                  style={[styles.resultsTitle, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  <Text style={{ color: selectedTile.accentColor }}>
                    "{songText}"
                  </Text>
                  {" "}için Sinematik Karşılık
                </Text>
              ) : (
                <Text style={[styles.resultsTitle, { color: colors.foreground }]}>
                  <Text style={{ color: selectedTile.accentColor }}>
                    {selectedTile.label}
                  </Text>
                  {" "}Ruhundaki Filmler
                </Text>
              )}
              <Text style={[styles.resultsSub, { color: colors.mutedForeground }]}>
                En yüksek puanlı 3 film
              </Text>
            </View>
          </View>

          {isLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={selectedTile.accentColor} size="large" />
            </View>
          ) : (
            <View style={styles.movieList}>
              {(movies ?? []).map((movie) => (
                <MovieResult
                  key={movie.id}
                  movie={movie}
                  accentColor={selectedTile.accentColor}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  headIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    outlineStyle: "none" as any,
    paddingVertical: 0,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  grid: { gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  moodCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    minHeight: 110,
  },
  moodCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  moodIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  waveform: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 24,
  },
  waveBar: {
    width: 3,
    height: 20,
    borderRadius: 2,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  moodDesc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    lineHeight: 15,
  },
  resultsSection: { marginTop: 28 },
  resultsHeader: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
    alignItems: "flex-start",
  },
  resultsDivider: {
    width: 3,
    borderRadius: 2,
    minHeight: 40,
    marginTop: 2,
  },
  resultsTitleWrap: { flex: 1, gap: 3 },
  resultsTitle: {
    fontSize: 17,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 22,
  },
  resultsSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: "center",
  },
  movieList: { gap: 12 },
  movieResult: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
  },
  moviePoster: { width: 86, height: 128 },
  movieInfo: { flex: 1, padding: 12, gap: 6 },
  movieTitle: {
    fontSize: 14,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 19,
  },
  movieMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ratingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  yearText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  movieOverview: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: "Inter_400Regular",
  },
  addBtn: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 0,
  },
});
