import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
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
  const cardTranslate = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (visible) {
      setPhase("idle");
      setMovie(null);
      setError(false);
      spinAnim.setValue(0);
      scaleAnim.setValue(1);
      cardOpacity.setValue(0);
      cardTranslate.setValue(30);
      pulseAnim.setValue(1);
    }
  }, [visible]);

  const startPulse = () => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 500, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    pulseLoop.current.start();
  };

  const stopPulse = () => {
    pulseLoop.current?.stop();
    pulseAnim.setValue(1);
  };

  const startRoll = async () => {
    setPhase("rolling");
    setError(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    spinAnim.setValue(0);
    scaleAnim.setValue(1);

    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.25, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    Animated.timing(spinAnim, {
      toValue: 1,
      duration: 1800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    startPulse();

    try {
      const fetched = await fetchRandomMovie(excludeGenreIds);
      setTimeout(() => {
        stopPulse();
        setMovie(fetched);
        setPhase("revealed");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Animated.parallel([
          Animated.timing(cardOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.spring(cardTranslate, { toValue: 0, useNativeDriver: true, bounciness: 6, speed: 10 }),
        ]).start();
      }, 2000);
    } catch {
      setTimeout(() => {
        stopPulse();
        setError(true);
        setPhase("idle");
      }, 2000);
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
    inputRange: [0, 1],
    outputRange: ["0deg", "1440deg"],
  });

  const posterUrl = movie ? getPosterUrl(movie.poster_path) : null;
  const rating = movie ? Math.round(movie.vote_average * 10) / 10 : 0;
  const year = movie?.release_date ? movie.release_date.substring(0, 4) : "";
  const inWatchlist = movie ? isInWatchlist(movie.id) : false;
  const topOffset = Platform.OS === "web" ? 67 : 56;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.94)" }]}>

        <Pressable style={[styles.closeBtn, { top: topOffset }]} onPress={onClose}>
          <View style={[styles.closeBtnInner, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Ionicons name="close" size={20} color={colors.foreground} />
          </View>
        </Pressable>

        {phase !== "revealed" && (
          <View style={styles.center}>
            <Animated.View style={[styles.diceWrap, { transform: [{ scale: pulseAnim }] }]}>
              <View style={[styles.diceRing, { borderColor: colors.primary }]}>
                <Animated.View style={{ transform: [{ rotate: spin }, { scale: scaleAnim }] }}>
                  <Ionicons name="dice-outline" size={88} color={colors.primary} />
                </Animated.View>
              </View>
            </Animated.View>

            <View style={styles.idleContent}>
              <Text style={[styles.title, { color: colors.foreground }]}>Sinematik Kumar</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {phase === "rolling" ? "Kader kararını veriyor..." : "Rastgele bir film keşfet"}
              </Text>

              {phase === "idle" && (
                <Pressable
                  onPress={startRoll}
                  style={[styles.rollBtn, { backgroundColor: colors.primary }]}
                >
                  <Ionicons name="shuffle-outline" size={20} color="#fff" />
                  <Text style={styles.rollBtnText}>Zarı At</Text>
                </Pressable>
              )}

              {error && (
                <Text style={[styles.errorText, { color: colors.accent }]}>
                  Film bulunamadı, tekrar dene.
                </Text>
              )}
            </View>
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
                transform: [{ translateY: cardTranslate }],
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
    right: 20,
    zIndex: 10,
  },
  closeBtnInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    gap: 36,
    width: "100%",
  },
  diceWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  diceRing: {
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 2,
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
    paddingHorizontal: 40,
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
  revealCard: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  revealHeader: {
    padding: 16,
    paddingBottom: 10,
  },
  surpriseChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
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
