import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import ArchiveMovieItem from "@/components/ArchiveMovieItem";
import { useColors } from "@/hooks/useColors";
import { useWatchlist } from "@/context/WatchlistContext";

export default function ArchiveScreen() {
  const colors = useColors();
  const { archive, removeFromArchive } = useWatchlist();
  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={archive}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ArchiveMovieItem
            movie={item}
            onRemove={removeFromArchive}
            showRemoveIcon={true}
          />
        )}
        contentContainerStyle={[styles.list, { paddingTop: topPad + 16 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Sinematik Arşiv</Text>
            <Text style={[styles.count, { color: colors.mutedForeground }]}>
              {archive.length} film izlendi
            </Text>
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
  container: {
    flex: 1,
  },
  list: {
    paddingBottom: Platform.OS === "web" ? 34 : 100,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  count: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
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
