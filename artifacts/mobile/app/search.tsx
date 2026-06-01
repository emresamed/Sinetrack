import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Movie, getPosterUrl, searchMovies } from "@/services/tmdb";
import { useWatchlist } from "@/context/WatchlistContext";

function SearchResultCard({ movie }: { movie: Movie }) {
  const colors = useColors();
  const router = useRouter();
  const { isInWatchlist, addToWatchlist, isInArchive } = useWatchlist();
  const inWatchlist = isInWatchlist(movie.id);
  const inArchive = isInArchive(movie.id);
  const posterUrl = getPosterUrl(movie.poster_path);
  const year = movie.release_date?.substring(0, 4) ?? "";
  const rating = Math.round(movie.vote_average * 10) / 10;

  return (
    <Pressable
      onPress={() => router.push(`/movie/${movie.id}`)}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.noPoster, { backgroundColor: colors.secondary }]}>
          <Ionicons name="film-outline" size={28} color={colors.mutedForeground} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
          {movie.title}
        </Text>

        <View style={styles.metaRow}>
          {year ? (
            <Text style={[styles.year, { color: colors.mutedForeground }]}>{year}</Text>
          ) : null}
          {rating > 0 && (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={11} color="#F59E0B" />
              <Text style={[styles.ratingText, { color: "#F59E0B" }]}>{rating}</Text>
            </View>
          )}
        </View>

        {movie.overview ? (
          <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
            {movie.overview}
          </Text>
        ) : null}

        <View style={styles.actions}>
          {inArchive ? (
            <View style={[styles.actionChip, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <Ionicons name="archive" size={13} color={colors.mutedForeground} />
              <Text style={[styles.actionText, { color: colors.mutedForeground }]}>Arşivde</Text>
            </View>
          ) : (
            <Pressable
              onPress={() => !inWatchlist && addToWatchlist(movie)}
              style={[
                styles.actionChip,
                {
                  backgroundColor: inWatchlist ? colors.secondary : colors.primary + "18",
                  borderColor: inWatchlist ? colors.border : colors.primary + "66",
                },
              ]}
            >
              <Ionicons
                name={inWatchlist ? "bookmark" : "bookmark-outline"}
                size={13}
                color={inWatchlist ? colors.mutedForeground : colors.primary}
              />
              <Text
                style={[
                  styles.actionText,
                  { color: inWatchlist ? colors.mutedForeground : colors.primary },
                ]}
              >
                {inWatchlist ? "Listede" : "Listeye Ekle"}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => router.push(`/movie/${movie.id}`)}
            style={[styles.detailBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.detailBtnText, { color: colors.mutedForeground }]}>
              Detay
            </Text>
            <Ionicons name="chevron-forward" size={13} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

export default function SearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  const doSearch = useCallback(async (q: string, p = 1) => {
    if (!q.trim() || q.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    if (p === 1) {
      setIsLoading(true);
      setResults([]);
    } else {
      setLoadingMore(true);
    }
    try {
      const { movies, totalPages: tp } = await searchMovies(q, p);
      setResults((prev) => (p === 1 ? movies : [...prev, ...movies]));
      setTotalPages(tp);
      setPage(p);
      setHasSearched(true);
    } catch {
      setHasSearched(true);
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const handleChange = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(text), 400);
  };

  const handleSubmit = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    doSearch(query);
    Keyboard.dismiss();
  };

  const handleLoadMore = () => {
    if (!loadingMore && page < totalPages && query.trim()) {
      doSearch(query, page + 1);
    }
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setHasSearched(false);
    inputRef.current?.focus();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>

        <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleChange}
            onSubmitEditing={handleSubmit}
            placeholder="Film ara..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground }]}
            returnKeyType="search"
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClear} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>Aranıyor…</Text>
        </View>
      ) : hasSearched && results.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="film-outline" size={52} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Sonuç Bulunamadı</Text>
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            "{query}" için herhangi bir film yok
          </Text>
        </View>
      ) : !hasSearched ? (
        <View style={styles.center}>
          <Ionicons name="search" size={52} color={colors.mutedForeground + "66"} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Film Ara</Text>
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            En az 2 karakter yaz
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <SearchResultCard movie={item} />}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.loadMore}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    padding: 0,
    margin: 0,
  },
  list: {
    padding: 16,
    gap: 12,
    paddingBottom: Platform.OS === "web" ? 40 : 110,
  },
  card: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    gap: 0,
  },
  poster: {
    width: 90,
    height: 130,
  },
  noPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  year: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  overview: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  detailBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  detailBtnText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  hint: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  loadMore: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
