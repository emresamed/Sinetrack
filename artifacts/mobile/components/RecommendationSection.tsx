import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useRecommendations } from "@/hooks/useRecommendations";
import { Movie, getPosterUrl } from "@/services/tmdb";
import { MovieLabel } from "@/context/WatchlistContext";
import { useWatchlist } from "@/context/WatchlistContext";

const LABEL_REASON: Record<Exclude<MovieLabel, "Vakit Kaybı">, string> = {
  "Yüksek Tempo": "Aksiyon & Macera",
  "Derin Etki": "Dram & Romantik",
  "Zihin Açıcı": "Gizem & Gerilim",
};

function MiniMovieCard({ movie }: { movie: Movie }) {
  const colors = useColors();
  const router = useRouter();
  const { isInWatchlist, addToWatchlist } = useWatchlist();
  const posterUrl = getPosterUrl(movie.poster_path);
  const inWatchlist = isInWatchlist(movie.id);
  const rating = Math.round(movie.vote_average * 10) / 10;

  return (
    <Pressable
      onPress={() => router.push(`/movie/${movie.id}`)}
      style={[styles.miniCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.miniPoster} resizeMode="cover" />
      ) : (
        <View style={[styles.miniPoster, styles.noPoster, { backgroundColor: colors.secondary }]}>
          <Ionicons name="film-outline" size={20} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.miniInfo}>
        <Text style={[styles.miniTitle, { color: colors.foreground }]} numberOfLines={2}>
          {movie.title}
        </Text>
        <View style={styles.miniMeta}>
          <View style={[styles.miniRating, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
            <Ionicons name="star" size={9} color="#fff" />
            <Text style={styles.miniRatingText}>{rating}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => !inWatchlist && addToWatchlist(movie)}
          style={[
            styles.miniBtn,
            { backgroundColor: inWatchlist ? colors.secondary : colors.primary + "22", borderColor: inWatchlist ? colors.border : colors.primary },
          ]}
        >
          <Ionicons
            name={inWatchlist ? "bookmark" : "bookmark-outline"}
            size={12}
            color={inWatchlist ? colors.mutedForeground : colors.primary}
          />
          <Text style={[styles.miniBtnText, { color: inWatchlist ? colors.mutedForeground : colors.primary }]}>
            {inWatchlist ? "Listede" : "Ekle"}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

export default function RecommendationSection() {
  const colors = useColors();
  const { movies, isLoading, dominantLabel, hasData } = useRecommendations();

  if (!hasData) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Senin İçin Seçilenler
          </Text>
          {dominantLabel && (
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
              Zevkin: {LABEL_REASON[dominantLabel as Exclude<MovieLabel, "Vakit Kaybı">]}
            </Text>
          )}
        </View>
        <View style={[styles.aiChip, { backgroundColor: colors.primary + "22", borderColor: colors.primary }]}>
          <Ionicons name="sparkles" size={12} color={colors.primary} />
          <Text style={[styles.aiText, { color: colors.primary }]}>AI</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <MiniMovieCard movie={item} />}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  aiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  aiText: {
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  loading: {
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: 16,
    gap: 10,
  },
  miniCard: {
    width: 140,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
  },
  miniPoster: {
    width: "100%",
    height: 190,
  },
  noPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  miniInfo: {
    padding: 10,
    gap: 6,
  },
  miniTitle: {
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 17,
  },
  miniMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  miniRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  miniRatingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  miniBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  miniBtnText: {
    fontSize: 11,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
});
