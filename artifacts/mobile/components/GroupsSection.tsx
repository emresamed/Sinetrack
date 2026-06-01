import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { MovieGroup, useWatchlist } from "@/context/WatchlistContext";
import { getPosterUrl } from "@/services/tmdb";

function GroupMoviesModal({
  group,
  onDismiss,
}: {
  group: MovieGroup;
  onDismiss: () => void;
}) {
  const colors = useColors();
  const router = useRouter();
  const { archive, watchlist, removeFromGroup } = useWatchlist();

  const allMovies = [
    ...archive.map((a) => a.movie),
    ...watchlist,
  ];
  const seen = new Set<number>();
  const movieMap = new Map(
    allMovies.filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    }).map((m) => [m.id, m])
  );

  const movies = group.movieIds
    .map((id) => movieMap.get(id))
    .filter(Boolean) as ReturnType<typeof movieMap.get>[];

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={[styles.modalOverlay, { backgroundColor: "rgba(0,0,0,0.85)" }]}>
        <View style={[styles.modalSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.modalHeader}>
            <View style={[styles.modalIcon, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="layers" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.foreground }]} numberOfLines={1}>
              {group.name}
            </Text>
            <Pressable onPress={onDismiss} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.mutedForeground} />
            </Pressable>
          </View>

          {movies.length === 0 ? (
            <View style={styles.modalEmpty}>
              <Ionicons name="film-outline" size={44} color={colors.mutedForeground} />
              <Text style={[styles.modalEmptyText, { color: colors.mutedForeground }]}>
                Bu grupta henüz film yok
              </Text>
            </View>
          ) : (
            <FlatList
              data={movies}
              keyExtractor={(m) => String(m!.id)}
              contentContainerStyle={styles.modalList}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: movie }) => {
                if (!movie) return null;
                const posterUrl = getPosterUrl(movie.poster_path);
                const year = movie.release_date?.substring(0, 4) ?? "";
                return (
                  <Pressable
                    onPress={() => { onDismiss(); router.push(`/movie/${movie.id}`); }}
                    style={[styles.movieRow, { borderBottomColor: colors.border }]}
                  >
                    {posterUrl ? (
                      <Image source={{ uri: posterUrl }} style={styles.rowPoster} resizeMode="cover" />
                    ) : (
                      <View style={[styles.rowPoster, { backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }]}>
                        <Ionicons name="film-outline" size={16} color={colors.mutedForeground} />
                      </View>
                    )}
                    <View style={styles.rowInfo}>
                      <Text style={[styles.rowTitle, { color: colors.foreground }]} numberOfLines={1}>
                        {movie.title}
                      </Text>
                      {year ? (
                        <Text style={[styles.rowYear, { color: colors.mutedForeground }]}>{year}</Text>
                      ) : null}
                    </View>
                    <Pressable
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        removeFromGroup(group.id, movie.id);
                      }}
                      hitSlop={10}
                    >
                      <Ionicons name="close-circle-outline" size={20} color={colors.mutedForeground} />
                    </Pressable>
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

export default function GroupsSection() {
  const colors = useColors();
  const { groups, createGroup, deleteGroup, renameGroup } = useWatchlist();
  const [collapsed, setCollapsed] = useState(false);
  const [newName, setNewName] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<MovieGroup | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createGroup(name);
    setNewName("");
    setShowInput(false);
  };

  const handleLongPress = (group: MovieGroup) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(group.name, undefined, [
      {
        text: "Yeniden Adlandır",
        onPress: () => {
          setEditingId(group.id);
          setEditName(group.name);
        },
      },
      {
        text: "Sil",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteGroup(group.id);
        },
      },
      { text: "İptal", style: "cancel" },
    ]);
  };

  const handleRename = (id: string) => {
    const name = editName.trim();
    if (name) renameGroup(id, name);
    setEditingId(null);
    setEditName("");
  };

  return (
    <View style={styles.section}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setCollapsed((v) => !v);
        }}
        style={styles.sectionHeader}
      >
        <View style={styles.sectionTitleRow}>
          <Ionicons name="layers-outline" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Gruplarım</Text>
          {groups.length > 0 && (
            <View style={[styles.countBadge, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "55" }]}>
              <Text style={[styles.countText, { color: colors.primary }]}>{groups.length}</Text>
            </View>
          )}
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowInput((v) => !v);
              setCollapsed(false);
            }}
            style={[styles.addBtn, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "55" }]}
            hitSlop={8}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
          </Pressable>
          <Ionicons
            name={collapsed ? "chevron-down" : "chevron-up"}
            size={16}
            color={colors.mutedForeground}
          />
        </View>
      </Pressable>

      {!collapsed && (
        <View style={styles.body}>
          {showInput && (
            <View style={[styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Grup adı..."
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, { color: colors.foreground }]}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
                maxLength={40}
              />
              <Pressable
                onPress={handleCreate}
                style={[styles.createBtn, { backgroundColor: newName.trim() ? colors.primary : colors.secondary }]}
              >
                <Text style={styles.createBtnText}>Oluştur</Text>
              </Pressable>
            </View>
          )}

          {groups.length === 0 && !showInput ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Grup oluşturmak için + düğmesine bas
              </Text>
            </View>
          ) : (
            groups.map((group) => (
              <Pressable
                key={group.id}
                onPress={() => setSelectedGroup(group)}
                onLongPress={() => handleLongPress(group)}
                style={[styles.groupCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.groupCardIcon, { backgroundColor: colors.primary + "18" }]}>
                  <Ionicons name="layers" size={18} color={colors.primary} />
                </View>

                {editingId === group.id ? (
                  <TextInput
                    value={editName}
                    onChangeText={setEditName}
                    style={[styles.editInput, { color: colors.foreground, borderColor: colors.primary }]}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={() => handleRename(group.id)}
                    onBlur={() => handleRename(group.id)}
                    maxLength={40}
                  />
                ) : (
                  <View style={styles.groupCardInfo}>
                    <Text style={[styles.groupCardName, { color: colors.foreground }]} numberOfLines={1}>
                      {group.name}
                    </Text>
                    <Text style={[styles.groupCardCount, { color: colors.mutedForeground }]}>
                      {group.movieIds.length} film
                    </Text>
                  </View>
                )}

                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
              </Pressable>
            ))
          )}
        </View>
      )}

      {selectedGroup && (
        <GroupMoviesModal
          group={selectedGroup}
          onDismiss={() => setSelectedGroup(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 8 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
  },
  countText: {
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  inputRow: {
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
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  createBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  empty: { paddingVertical: 12, alignItems: "center" },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  groupCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  groupCardIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  groupCardInfo: { flex: 1 },
  groupCardName: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  groupCardCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  editInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600" as const,
    borderBottomWidth: 1,
    padding: 0,
    paddingBottom: 2,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: "75%",
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 20,
    paddingBottom: 12,
  },
  modalIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  modalEmpty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  modalEmptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  modalList: { paddingHorizontal: 16, paddingBottom: 16 },
  movieRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowPoster: {
    width: 44,
    height: 64,
    borderRadius: 8,
    overflow: "hidden",
  },
  rowInfo: { flex: 1 },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  rowYear: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
