import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ArchiveMovieItem from "@/components/ArchiveMovieItem";
import { LABEL_COLORS, LABEL_ICONS } from "@/components/ArchiveMovieItem";
import GroupsSection from "@/components/GroupsSection";
import { useColors } from "@/hooks/useColors";
import { useWatchlist, MovieLabel, ArchivedMovie } from "@/context/WatchlistContext";

const LABEL_TITLES: Record<MovieLabel, string> = {
  "Yüksek Tempo": "Yüksek Tempo",
  "Derin Etki": "Derin Etki",
  "Zihin Açıcı": "Zihin Açıcı",
  "Vakit Kaybı": "Vakit Kaybı",
};

function computeStats(archive: ArchivedMovie[]) {
  const total = archive.length;

  const ratedEntries = archive.filter((a) => a.userRating !== undefined);
  const avgRating =
    ratedEntries.length > 0
      ? Math.round(
          (ratedEntries.reduce((sum, a) => sum + (a.userRating ?? 0), 0) / ratedEntries.length) * 10
        ) / 10
      : 0;

  const labelCounts: Partial<Record<MovieLabel, number>> = {};
  for (const a of archive) {
    labelCounts[a.label] = (labelCounts[a.label] ?? 0) + 1;
  }

  const dominantLabel = (
    Object.entries(labelCounts) as [MovieLabel, number][]
  )
    .filter(([l]) => l !== "Vakit Kaybı")
    .sort((a, b) => b[1] - a[1])[0]?.[0] as MovieLabel | undefined;

  const activeMonths = new Set(
    archive.map((a) => {
      const d = new Date(a.archivedAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  ).size;

  return { total, avgRating, dominantLabel, activeMonths, labelCounts };
}

function StatsCard({ archive }: { archive: ArchivedMovie[] }) {
  const colors = useColors();
  const stats = useMemo(() => computeStats(archive), [archive]);

  const LABELS_ORDER: Exclude<MovieLabel, "Vakit Kaybı">[] = [
    "Yüksek Tempo",
    "Derin Etki",
    "Zihin Açıcı",
  ];
  const qualityTotal = LABELS_ORDER.reduce(
    (s, l) => s + (stats.labelCounts[l] ?? 0),
    0
  );

  return (
    <View style={[statsStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={statsStyles.statsRow}>
        <View style={statsStyles.statCell}>
          <Text style={[statsStyles.statValue, { color: colors.primary }]}>
            {stats.total}
          </Text>
          <Text style={[statsStyles.statLabel, { color: colors.mutedForeground }]}>
            Film İzlendi
          </Text>
        </View>

        <View style={[statsStyles.divider, { backgroundColor: colors.border }]} />

        <View style={statsStyles.statCell}>
          <View style={statsStyles.ratingRow}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={[statsStyles.statValue, { color: "#F59E0B" }]}>
              {stats.avgRating > 0 ? stats.avgRating : "—"}
            </Text>
          </View>
          <Text style={[statsStyles.statLabel, { color: colors.mutedForeground }]}>
            Ort. Puan
          </Text>
        </View>

        <View style={[statsStyles.divider, { backgroundColor: colors.border }]} />

        <View style={statsStyles.statCell}>
          <Text style={[statsStyles.statValue, { color: "#A78BFA" }]}>
            {stats.activeMonths}
          </Text>
          <Text style={[statsStyles.statLabel, { color: colors.mutedForeground }]}>
            Aktif Gün
          </Text>
        </View>
      </View>

      {qualityTotal > 0 && (
        <View style={statsStyles.barSection}>
          <Text style={[statsStyles.barTitle, { color: colors.mutedForeground }]}>
            Zevk Dağılımı
          </Text>
          <View style={statsStyles.barTrack}>
            {LABELS_ORDER.map((label) => {
              const count = stats.labelCounts[label] ?? 0;
              const pct = qualityTotal > 0 ? count / qualityTotal : 0;
              if (pct === 0) return null;
              return (
                <View
                  key={label}
                  style={[
                    statsStyles.barSegment,
                    {
                      flex: pct,
                      backgroundColor: LABEL_COLORS[label],
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={statsStyles.barLegend}>
            {LABELS_ORDER.map((label) => {
              const count = stats.labelCounts[label] ?? 0;
              if (count === 0) return null;
              return (
                <View key={label} style={statsStyles.legendItem}>
                  <View
                    style={[statsStyles.legendDot, { backgroundColor: LABEL_COLORS[label] }]}
                  />
                  <Text style={[statsStyles.legendText, { color: colors.mutedForeground }]}>
                    {LABEL_TITLES[label]} ({count})
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {stats.dominantLabel && (
        <View style={[statsStyles.insightRow, { borderTopColor: colors.border }]}>
          <Ionicons name="trophy-outline" size={14} color={LABEL_COLORS[stats.dominantLabel]} />
          <Text style={[statsStyles.insightText, { color: colors.mutedForeground }]}>
            Baskın zevkin:{" "}
            <Text style={{ color: LABEL_COLORS[stats.dominantLabel], fontFamily: "Inter_600SemiBold" }}>
              {LABEL_TITLES[stats.dominantLabel]}
            </Text>
          </Text>
        </View>
      )}
    </View>
  );
}

const statsStyles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
  },
  statsRow: {
    flexDirection: "row",
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  statCell: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  divider: {
    width: 1,
    marginVertical: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  barSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  barTitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  barTrack: {
    flexDirection: "row",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 3,
  },
  barLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  insightText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});

const FOLDERS: { label: MovieLabel; title: string; subtitle: string }[] = [
  {
    label: "Yüksek Tempo",
    title: "Yüksek Tempo",
    subtitle: "Adrenalin dolu, hızlı filmler",
  },
  {
    label: "Derin Etki",
    title: "Derin Etki",
    subtitle: "İz bırakan, düşündüren yapıtlar",
  },
  {
    label: "Zihin Açıcı",
    title: "Zihin Açıcı",
    subtitle: "Bakış açısı genişleten filmler",
  },
  {
    label: "Vakit Kaybı",
    title: "Vakit Kaybı",
    subtitle: "Hayat bu kadar kısa...",
  },
];

type ExpandState = Record<MovieLabel, boolean>;

export default function ArchiveScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { archive, removeFromArchive } = useWatchlist();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [expanded, setExpanded] = useState<ExpandState>({
    "Yüksek Tempo": true,
    "Derin Etki": true,
    "Zihin Açıcı": true,
    "Vakit Kaybı": false,
  });

  const toggle = (label: MovieLabel) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const byLabel = (label: MovieLabel) =>
    archive.filter((a) => a.label === label);

  const totalCount = archive.length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 40 : 110 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Sinematik Arşiv
          </Text>
          <Text style={[styles.totalCount, { color: colors.mutedForeground }]}>
            {totalCount} film izlendi
          </Text>
        </View>
        <View style={[styles.headerIcon, { backgroundColor: colors.primary + "18" }]}>
          <Ionicons name="archive-outline" size={26} color={colors.primary} />
        </View>
      </View>

      <GroupsSection />

      {totalCount === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="film-outline" size={60} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Arşiv Boş
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            İzlediğin filmleri buraya taşı
          </Text>
        </View>
      ) : (
        <>
          <StatsCard archive={archive} />
          <View style={styles.folders}>
          {FOLDERS.map((folder) => {
            const items = byLabel(folder.label);
            const count = items.length;
            const color = LABEL_COLORS[folder.label];
            const icon = LABEL_ICONS[folder.label];
            const isOpen = expanded[folder.label];
            const isWaste = folder.label === "Vakit Kaybı";

            return (
              <View
                key={folder.label}
                style={[
                  styles.folder,
                  {
                    backgroundColor: colors.card,
                    borderColor: isOpen ? color + "55" : colors.border,
                    borderWidth: isOpen ? 1.5 : 1,
                  },
                ]}
              >
                <Pressable
                  onPress={() => toggle(folder.label)}
                  style={styles.folderHeader}
                >
                  <View
                    style={[
                      styles.folderIconWrap,
                      { backgroundColor: color + "20" },
                    ]}
                  >
                    <Ionicons name={icon as any} size={20} color={color} />
                  </View>

                  <View style={styles.folderMeta}>
                    <Text
                      style={[
                        styles.folderTitle,
                        { color: isWaste ? colors.mutedForeground : colors.foreground },
                      ]}
                    >
                      {folder.title}
                    </Text>
                    <Text
                      style={[styles.folderSub, { color: colors.mutedForeground }]}
                    >
                      {folder.subtitle}
                    </Text>
                  </View>

                  <View style={styles.folderRight}>
                    {count > 0 && (
                      <View
                        style={[
                          styles.countBadge,
                          { backgroundColor: color + "22", borderColor: color + "55" },
                        ]}
                      >
                        <Text style={[styles.countText, { color }]}>{count}</Text>
                      </View>
                    )}
                    <Ionicons
                      name={isOpen ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={colors.mutedForeground}
                    />
                  </View>
                </Pressable>

                {isOpen && (
                  <View style={styles.folderBody}>
                    {count === 0 ? (
                      <View style={styles.emptyFolder}>
                        <Ionicons
                          name="albums-outline"
                          size={28}
                          color={colors.mutedForeground}
                        />
                        <Text
                          style={[
                            styles.emptyFolderText,
                            { color: colors.mutedForeground },
                          ]}
                        >
                          Bu klasör boş
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.movieList}>
                        {items.map((entry) => (
                          <ArchiveMovieItem
                            key={entry.movie.id}
                            entry={entry}
                            onRemove={removeFromArchive}
                            compact
                          />
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  totalCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  folders: { gap: 12 },
  folder: {
    borderRadius: 18,
    overflow: "hidden",
  },
  folderHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  folderIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  folderMeta: { flex: 1, gap: 2 },
  folderTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  folderSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  folderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countBadge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  countText: {
    fontSize: 13,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  folderBody: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  emptyFolder: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    gap: 8,
  },
  emptyFolderText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  movieList: { paddingTop: 8, paddingBottom: 8 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 14,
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
