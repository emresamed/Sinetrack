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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GenreBar from "@/components/GenreBar";
import MoodSheet from "@/components/MoodSheet";
import MovieCard from "@/components/MovieCard";
import RecommendationSection from "@/components/RecommendationSection";
import SurpriseModal from "@/components/SurpriseModal";
import { useColors } from "@/hooks/useColors";
import { useRouter } from "expo-router";
import { GENRES, fetchMoviesByGenreId, getMoodGenreId, getMoodLabel } from "@/services/tmdb";

type MoodState = { active: boolean; tempo: number; yuk: number };
const DEFAULT_MOOD: MoodState = { active: false, tempo: 50, yuk: 50 };

export default function ExploreScreen() {
  const colors = useColors();
  const router = useRouter();
  const [selectedGenreId, setSelectedGenreId] = useState(GENRES[0].id);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const [showSurprise, setShowSurprise] = useState(false);
  const [showMood, setShowMood] = useState(false);
  const [mood, setMood] = useState<MoodState>(DEFAULT_MOOD);
  const [pendingTempo, setPendingTempo] = useState(50);
  const [pendingYuk, setPendingYuk] = useState(50);

  const activeGenreId = mood.active
    ? getMoodGenreId(mood.tempo, mood.yuk)
    : selectedGenreId;

  const queryKey = mood.active
    ? ["movies-mood", mood.tempo, mood.yuk]
    : ["movies", selectedGenreId];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: () => fetchMoviesByGenreId(activeGenreId),
    staleTime: 5 * 60 * 1000,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const openMoodSheet = () => {
    setPendingTempo(mood.tempo);
    setPendingYuk(mood.yuk);
    setShowMood(true);
  };

  const applyMood = () => {
    setMood({ active: true, tempo: pendingTempo, yuk: pendingYuk });
  };

  const resetMood = () => {
    setPendingTempo(50);
    setPendingYuk(50);
    setMood(DEFAULT_MOOD);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const moodLabel = mood.active ? getMoodLabel(mood.tempo, mood.yuk) : null;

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
              <View style={styles.headerBtns}>
                <Pressable
                  onPress={() => router.push("/search")}
                  style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Ionicons name="search-outline" size={20} color={colors.mutedForeground} />
                </Pressable>

                <Pressable
                  onPress={openMoodSheet}
                  style={[
                    styles.iconBtn,
                    {
                      backgroundColor: mood.active ? colors.primary + "22" : colors.card,
                      borderColor: mood.active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={mood.active ? "sparkles" : "sparkles-outline"}
                    size={20}
                    color={mood.active ? colors.primary : colors.mutedForeground}
                  />
                  {mood.active && (
                    <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
                  )}
                </Pressable>

                <Pressable
                  onPress={() => setShowSurprise(true)}
                  style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Ionicons name="dice-outline" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </View>

            {mood.active && (
              <Pressable
                onPress={resetMood}
                style={[styles.moodActiveBanner, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "44" }]}
              >
                <Ionicons name="sparkles" size={13} color={colors.primary} />
                <Text style={[styles.moodActiveTxt, { color: colors.primary }]}>
                  Ruh Hali Filtresi Aktif: {moodLabel}
                </Text>
                <Ionicons name="close-circle" size={16} color={colors.primary} />
              </Pressable>
            )}

            <RecommendationSection />

            {!mood.active && (
              <GenreBar selectedId={selectedGenreId} onChange={setSelectedGenreId} />
            )}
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
              <Text style={[styles.retryText, { color: colors.primary }]} onPress={() => refetch()}>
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

      <MoodSheet
        visible={showMood}
        tempo={pendingTempo}
        zihinselYuk={pendingYuk}
        onChangeTempo={setPendingTempo}
        onChangeYuk={setPendingYuk}
        onApply={applyMood}
        onReset={resetMood}
        onDismiss={() => setShowMood(false)}
      />

      <SurpriseModal visible={showSurprise} onClose={() => setShowSurprise(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingBottom: Platform.OS === "web" ? 34 : 100 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  logoRow: { flexDirection: "row", alignItems: "center" },
  logo: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  logoAccent: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  headerBtns: { flexDirection: "row", gap: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  moodActiveBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginHorizontal: 16,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  moodActiveTxt: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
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
