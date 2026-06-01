import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useWatchlist } from "@/context/WatchlistContext";

type Props = {
  visible: boolean;
  movieId: number;
  movieTitle: string;
  onDismiss: () => void;
};

export default function GroupPickerModal({
  visible,
  movieId,
  movieTitle,
  onDismiss,
}: Props) {
  const colors = useColors();
  const { groups, createGroup, addToGroup, removeFromGroup } = useWatchlist();
  const [newName, setNewName] = useState("");

  const handleToggle = (groupId: string, inGroup: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (inGroup) {
      removeFromGroup(groupId, movieId);
    } else {
      addToGroup(groupId, movieId);
    }
  };

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = createGroup(name);
    addToGroup(id, movieId);
    setNewName("");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.handle} />

          <Text style={[styles.title, { color: colors.foreground }]}>
            Gruba Ekle
          </Text>
          <Text
            style={[styles.movieTitle, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {movieTitle}
          </Text>

          <View
            style={[
              styles.inputRow,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Yeni grup oluştur..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground }]}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
              maxLength={40}
            />
            {newName.trim().length > 0 && (
              <Pressable
                onPress={handleCreate}
                style={[styles.createBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.createBtnText}>Oluştur</Text>
              </Pressable>
            )}
          </View>

          {groups.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons
                name="layers-outline"
                size={36}
                color={colors.mutedForeground}
              />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Henüz grup yok. Yukarıdan oluştur.
              </Text>
            </View>
          ) : (
            <FlatList
              data={groups}
              keyExtractor={(g) => g.id}
              scrollEnabled={groups.length > 4}
              style={styles.list}
              renderItem={({ item }) => {
                const inGroup = item.movieIds.includes(movieId);
                return (
                  <Pressable
                    onPress={() => handleToggle(item.id, inGroup)}
                    style={[
                      styles.groupRow,
                      {
                        backgroundColor: inGroup
                          ? colors.primary + "14"
                          : colors.background,
                        borderColor: inGroup
                          ? colors.primary + "55"
                          : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.groupIcon,
                        {
                          backgroundColor: inGroup
                            ? colors.primary + "22"
                            : colors.card,
                        },
                      ]}
                    >
                      <Ionicons
                        name="layers"
                        size={16}
                        color={inGroup ? colors.primary : colors.mutedForeground}
                      />
                    </View>
                    <View style={styles.groupInfo}>
                      <Text
                        style={[
                          styles.groupName,
                          {
                            color: inGroup
                              ? colors.primary
                              : colors.foreground,
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.groupCount,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        {item.movieIds.length} film
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: inGroup
                            ? colors.primary
                            : "transparent",
                          borderColor: inGroup
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      {inGroup && (
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      )}
                    </View>
                  </Pressable>
                );
              }}
            />
          )}

          <Pressable onPress={onDismiss} style={styles.doneBtn}>
            <Text style={[styles.doneBtnText, { color: colors.primary }]}>
              Tamam
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: 24,
    paddingBottom: 40,
    maxHeight: "80%",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#444",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  movieTitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
    margin: 0,
  },
  createBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  list: { maxHeight: 280 },
  empty: {
    alignItems: "center",
    paddingVertical: 28,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  groupIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  groupInfo: { flex: 1 },
  groupName: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  groupCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtn: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 8,
  },
  doneBtnText: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
});
