import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import GenreBar from "@/components/GenreBar";
import MovieCard from "@/components/MovieCard";
import RecommendationSection from "@/components/RecommendationSection";
import SurpriseModal from "@/components/SurpriseModal";
import { useColors } from "@/hooks/useColors";
import { GENRES, fetchMoviesByGenreId } from "@/services/tmdb";

export default function ExploreScreen() {
  const colors = useColors();
  const [selectedGenreId, setSelectedGenreId] = useState(GENRES[0].id);
  const [refreshing, setRefreshing] = useState(false);
  const [showSurprise, setShowSurprise] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["movies", selectedGenreId],
    queryFn: () => fetchMoviesByGenreId(selectedGenreId),
    staleTime: 5 * 60 * 1000,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={isLoading ? [] : (data?.movies ?? [])}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MovieCard movie={item} showArchiveButton={false} />}
        contentContainerStyle={[styles.list, { paddingTop: topPad + 16 }]}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <Text style={[styles.logo, { color: colors.foreground }]}>SINE</Text>
                <Text style={[styles.logoAccent, { color: colors.primary }]}>TRACK</Text>
              </View>
              <Pressable
                onPress={() => setShowSurprise(true)}
                style={[styles.surpriseBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="dice-outline" size={18} color={colors.primary} />
                <Text style={[styles.surpriseBtnText, { color: colors.primary }]}>Sürpriz</Text>
              </Pressable>
            </View>

            <RecommendationSection />

            <GenreBar selectedId={selectedGenreId} onChange={setSelectedGenreId} />
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          ) : isError ? (
            <View style={styles.center}>
              <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
                Filmler yüklenemedi.
              </Text>
              <Text
                style={[styles.retryText, { color: colors.primary }]}
                onPress={() => refetch()}
              >
                Tekrar Dene
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <SurpriseModal
        visible={showSurprise}
        onClose={() => setShowSurprise(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: {
    paddingBottom: Platform.OS === "web" ? 34 : 100,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  logoRow: { flexDirection: "row", alignItems: "center" },
  logo: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  logoAccent: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  surpriseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
  },
  surpriseBtnText: {
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  errorText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  retryText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
  },
});
