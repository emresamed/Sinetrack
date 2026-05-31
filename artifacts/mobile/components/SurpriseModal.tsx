import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Movie, fetchRandomMovie, getPosterUrl } from "@/services/tmdb";
import { useWatchlist } from "@/context/WatchlistContext";

type Phase = "idle" | "rolling" | "revealed";

type Props = {
  visible: boolean;
  excludeGenreIds?: number[];
  onClose: () => void;
};

export default function SurpriseModal({ visible, excludeGenreIds = [], onClose }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { addToWatchlist, isInWatchlist } = useWatchlist();

  const [phase, setPhase] = useState<Phase>("idle");
  const [movie, setMovie] = useState<Movie | null>(null);
  const [error, setError] = useState(false);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.85)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setPhase("idle");
      setMovie(null);
      setError(false);
      spinAnim.setValue(0);
      cardOpacity.setValue(0);
      cardScale.setValue(0.85);
      glowAnim.setValue(0);
    }
  }, [visible]);

  const startRoll = async () => {
    setPhase("rolling");
    setError(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    Animated.parallel([
      Animated.timing(spinAnim, {
        toValue: 6,
        duration: 1600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.3, duration: 200, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
        Animated.timing(scaleAnim, { toValue: 0.95, duration: 200, useNativeDriver: true, easing: Easing.in(Easing.quad) }),
        Animated.timing(scaleAnim, { toValue: 1.1, duration: 200, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 200, useNativeDriver: true, easing: Easing.in(Easing.quad) }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 300, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0.3, duration: 300, useNativeDriver: false }),
        ]),
        { iterations: 3 }
      ),
    ]).start();

    try {
      const fetched = await fetchRandomMovie(excludeGenreIds);
      setTimeout(() => {
        setMovie(fetched);
        setPhase("revealed");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Animated.parallel([
          Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, bounciness: 8, speed: 8 }),
          Animated.timing(glowAnim, { toValue: 1, duration: 400, useNativeDriver: false }),
        ]).start();
      }, 1800);
    } catch {
      setTimeout(() => {
        setError(true);
        setPhase("idle");
      }, 1800);
    }
  };

  const handleGoToMovie = () => {
    if (!movie) return;
    onClose();
    setTimeout(() => router.push(`/movie/${movie.id}`), 300);
  };

  const handleAddToWatchlist = () => {
    if (!movie) return;
    addToWatchlist(movie);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const spin = spinAnim.interpolate({
    inputRange: [0, 6],
    outputRange: ["0deg", "2160deg"],
  });

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(255,98,0,0)", "rgba(255,98,0,0.6)"],
  });

  const posterUrl = movie ? getPosterUrl(movie.poster_path) : null;
  const rating = movie ? Math.round(movie.vote_average * 10) / 10 : 0;
  const year = movie?.release_date ? movie.release_date.substring(0, 4) : "";
  const inWatchlist = movie ? isInWatchlist(movie.id) : false;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.92)" }]}>
        <Pressable style={styles.closeBtn} onPress={onClose}>
          <Ionicons name="close" size={24} color="#fff" />
        </Pressable>

        {phase !== "revealed" && (
          <View style={styles.center}>
            <Animated.View
              style={[
                styles.glowRing,
                { shadowColor: colors.primary, borderColor: glowColor as any },
              ]}
            >
              <Animated.View style={[styles.diceContainer, { transform: [{ rotate: spin }, { scale: scaleAnim }] }]}>
                <Ionicons name="dice-outline" size={96} color={colors.primary} />
              </Animated.View>
            </Animated.View>

            {phase === "idle" && (
              <View style={styles.idleContent}>
                <Text style={[styles.title, { color: colors.foreground }]}>Sinematik Kumar</Text>
                <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                  Rastgele bir film keşfet
                </Text>
                <Pressable
                  onPress={startRoll}
                  style={[styles.rollBtn, { backgroundColor: colors.primary }]}
                >
                  <Ionicons name="shuffle-outline" size={20} color="#fff" />
                  <Text style={styles.rollBtnText}>Zarı At</Text>
                </Pressable>
                {error && (
                  <Text style={[styles.errorText, { color: colors.accent }]}>
                    Film bulunamadı, tekrar dene.
                  </Text>
                )}
              </View>
            )}

            {phase === "rolling" && (
              <Text style={[styles.rollingText, { color: colors.mutedForeground }]}>
                Kader kararını veriyor...
              </Text>
            )}
          </View>
        )}

        {phase === "revealed" && movie && (
          <Animated.View
            style={[
              styles.revealCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.primary,
                opacity: cardOpacity,
                transform: [{ scale: cardScale }],
              },
            ]}
          >
            <View style={styles.revealHeader}>
              <View style={[styles.surpriseChip, { backgroundColor: colors.primary + "22", borderColor: colors.primary }]}>
                <Ionicons name="dice-outline" size={12} color={colors.primary} />
                <Text style={[styles.surpriseChipText, { color: colors.primary }]}>Rastgele Seçildi</Text>
              </View>
            </View>

            <View style={styles.revealContent}>
              {posterUrl ? (
                <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
              ) : (
                <View style={[styles.poster, styles.noPoster, { backgroundColor: colors.secondary }]}>
                  <Ionicons name="film-outline" size={32} color={colors.mutedForeground} />
                </View>
              )}

              <View style={styles.movieInfo}>
                <Text style={[styles.movieTitle, { color: colors.foreground }]} numberOfLines={3}>
                  {movie.title}
                </Text>
                <View style={styles.metaRow}>
                  <View style={[styles.ratingBadge, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
                    <Ionicons name="star" size={10} color="#fff" />
                    <Text style={styles.ratingText}>{rating}</Text>
                  </View>
                  {year ? <Text style={[styles.year, { color: colors.mutedForeground }]}>{year}</Text> : null}
                </View>
                <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={4}>
                  {movie.overview}
                </Text>
              </View>
            </View>

            <View style={styles.revealActions}>
              <Pressable
                onPress={handleAddToWatchlist}
                style={[
                  styles.actionBtn,
                  {
                    backgroundColor: inWatchlist ? colors.secondary : colors.primary,
                    borderWidth: inWatchlist ? 1 : 0,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={inWatchlist ? "bookmark" : "bookmark-outline"}
                  size={16}
                  color={inWatchlist ? colors.primary : "#fff"}
                />
                <Text style={[styles.actionBtnText, { color: inWatchlist ? colors.primary : "#fff" }]}>
                  {inWatchlist ? "Listede" : "Listeye Ekle"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleGoToMovie}
                style={[styles.actionBtn, { backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }]}
              >
                <Ionicons name="information-circle-outline" size={16} color={colors.foreground} />
                <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Detaylar</Text>
              </Pressable>
            </View>

            <Pressable onPress={startRoll} style={styles.rerollBtn}>
              <Ionicons name="refresh-outline" size={14} color={colors.mutedForeground} />
              <Text style={[styles.rerollText, { color: colors.mutedForeground }]}>Tekrar At</Text>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  closeBtn: {
    position: "absolute",
    top: 56,
    right: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    gap: 32,
    width: "100%",
  },
  glowRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  diceContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  idleContent: {
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  rollBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 50,
    marginTop: 8,
  },
  rollBtnText: {
    fontSize: 17,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  rollingText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    fontStyle: "italic",
  },
  revealCard: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  revealHeader: {
    padding: 16,
    paddingBottom: 12,
    alignItems: "flex-start",
  },
  surpriseChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  surpriseChipText: {
    fontSize: 12,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  revealContent: {
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  poster: {
    width: 100,
    height: 148,
    borderRadius: 10,
  },
  noPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  movieInfo: {
    flex: 1,
    gap: 8,
  },
  movieTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 23,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ratingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  year: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  overview: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
  },
  revealActions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  rerollBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    paddingBottom: 16,
  },
  rerollText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
