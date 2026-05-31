import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import ArchiveMovieItem from "@/components/ArchiveMovieItem";
import { useColors } from "@/hooks/useColors";
import { useWatchlist } from "@/context/WatchlistContext";
import { MovieLabel } from "@/context/WatchlistContext";
import { LABEL_COLORS, LABEL_ICONS } from "@/components/ArchiveMovieItem";

const LABELS: MovieLabel[] = ["Yüksek Tempo", "Derin Etki", "Zihin Açıcı", "Vakit Kaybı"];

export default function ArchiveScreen() {
  const colors = useColors();
  const { archive, removeFromArchive } = useWatchlist();
  const topPad = Platform.OS === "web" ? 67 : 0;

  const countByLabel = LABELS.reduce((acc, label) => {
    acc[label] = archive.filter((a) => a.label === label).length;
    return acc;
  }, {} as Record<MovieLabel, number>);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={archive}
        keyExtractor={(item) => String(item.movie.id)}
        renderItem={({ item }) => (
          <ArchiveMovieItem entry={item} onRemove={removeFromArchive} />
        )}
        contentContainerStyle={[styles.list, { paddingTop: topPad + 16 }]}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.foreground }]}>Sinematik Arşiv</Text>
              <Text style={[styles.count, { color: colors.mutedForeground }]}>
                {archive.length} film izlendi
              </Text>
            </View>

            {archive.length > 0 && (
              <View style={styles.stats}>
                {LABELS.filter((l) => countByLabel[l] > 0).map((label) => (
                  <View
                    key={label}
                    style={[
                      styles.statChip,
                      {
                        backgroundColor: LABEL_COLORS[label] + "18",
                        borderColor: LABEL_COLORS[label] + "44",
                      },
                    ]}
                  >
                    <Ionicons name={LABEL_ICONS[label] as any} size={12} color={LABEL_COLORS[label]} />
                    <Text style={[styles.statText, { color: LABEL_COLORS[label] }]}>
                      {countByLabel[label]}
                    </Text>
                    <Text style={[styles.statLabel, { color: LABEL_COLORS[label] + "cc" }]}>
                      {label}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="film-outline" size={56} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Arşiv Boş</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              İzlediğin filmleri buraya taşı
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingBottom: Platform.OS === "web" ? 34 : 100 },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  count: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  statText: {
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
