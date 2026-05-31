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
import { useRecommendations, LabelRecommendation } from "@/hooks/useRecommendations";
import { Movie, getPosterUrl } from "@/services/tmdb";
import { MovieLabel } from "@/context/WatchlistContext";
import { useWatchlist } from "@/context/WatchlistContext";

const LABEL_COLORS: Record<Exclude<MovieLabel, "Vakit Kaybı">, string> = {
  "Yüksek Tempo": "#FF6200",
  "Derin Etki": "#E53935",
  "Zihin Açıcı": "#3B82F6",
};

const LABEL_ICONS: Record<Exclude<MovieLabel, "Vakit Kaybı">, string> = {
  "Yüksek Tempo": "flame",
  "Derin Etki": "heart",
  "Zihin Açıcı": "bulb",
};

const LABEL_TITLES: Record<Exclude<MovieLabel, "Vakit Kaybı">, string> = {
  "Yüksek Tempo": "Tempo Sevenler İçin",
  "Derin Etki": "Derin Etki Arayanlar İçin",
  "Zihin Açıcı": "Zihin Açıcı Seçimler",
};

function MiniMovieCard({
  movie,
  accentColor,
}: {
  movie: Movie;
  accentColor: string;
}) {
  const colors = useColors();
  const router = useRouter();
  const { isInWatchlist, addToWatchlist } = useWatchlist();
  const posterUrl = getPosterUrl(movie.poster_path);
  const inWatchlist = isInWatchlist(movie.id);
  const rating = Math.round(movie.vote_average * 10) / 10;

  return (
    <Pressable
      onPress={() => router.push(`/movie/${movie.id}`)}
      style={[
        styles.miniCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {posterUrl ? (
        <Image
          source={{ uri: posterUrl }}
          style={styles.miniPoster}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.miniPoster,
            styles.noPoster,
            { backgroundColor: colors.secondary },
          ]}
        >
          <Ionicons name="film-outline" size={20} color={colors.mutedForeground} />
        </View>
      )}
      <View
        style={[
          styles.accentLine,
          { backgroundColor: accentColor },
        ]}
      />
      <View style={styles.miniInfo}>
        <Text
          style={[styles.miniTitle, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {movie.title}
        </Text>
        <View style={styles.miniMeta}>
          <View
            style={[
              styles.miniRating,
              {
                backgroundColor:
                  rating >= 7 ? accentColor : colors.secondary,
              },
            ]}
          >
            <Ionicons name="star" size={9} color="#fff" />
            <Text style={styles.miniRatingText}>{rating}</Text>
          </View>
          {movie.release_date ? (
            <Text style={[styles.miniYear, { color: colors.mutedForeground }]}>
              {movie.release_date.substring(0, 4)}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={() => !inWatchlist && addToWatchlist(movie)}
          style={[
            styles.miniBtn,
            {
              backgroundColor: inWatchlist
                ? colors.secondary
                : accentColor + "22",
              borderColor: inWatchlist ? colors.border : accentColor,
            },
          ]}
        >
          <Ionicons
            name={inWatchlist ? "bookmark" : "bookmark-outline"}
            size={12}
            color={inWatchlist ? colors.mutedForeground : accentColor}
          />
          <Text
            style={[
              styles.miniBtnText,
              {
                color: inWatchlist ? colors.mutedForeground : accentColor,
              },
            ]}
          >
            {inWatchlist ? "Listede" : "Ekle"}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

function LabelSection({ section }: { section: LabelRecommendation }) {
  const colors = useColors();
  const label = section.label as Exclude<MovieLabel, "Vakit Kaybı">;
  const color = LABEL_COLORS[label];
  const icon = LABEL_ICONS[label];
  const title = LABEL_TITLES[label];

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <View
            style={[styles.labelIcon, { backgroundColor: color + "22" }]}
          >
            <Ionicons name={icon as any} size={14} color={color} />
          </View>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {title}
            </Text>
            <Text
              style={[styles.sectionSub, { color: colors.mutedForeground }]}
            >
              {section.reason} · {section.count} film izledin
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.aiChip,
            {
              backgroundColor: color + "18",
              borderColor: color + "55",
            },
          ]}
        >
          <Ionicons name="sparkles" size={11} color={color} />
          <Text style={[styles.aiText, { color }]}>Sana Özel</Text>
        </View>
      </View>

      <FlatList
        data={section.movies}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MiniMovieCard movie={item} accentColor={color} />
        )}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

export default function RecommendationSection() {
  const colors = useColors();
  const { sections, isLoading, hasData } = useRecommendations();

  if (!hasData) return null;

  if (isLoading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Öneriler hazırlanıyor…
        </Text>
      </View>
    );
  }

  if (sections.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      {sections.map((section) => (
        <LabelSection key={section.label} section={section} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 8 },
  section: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  labelIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  aiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  aiText: {
    fontSize: 11,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  loadingWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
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
  accentLine: {
    height: 2,
    width: "100%",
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
    gap: 6,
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
  miniYear: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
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
