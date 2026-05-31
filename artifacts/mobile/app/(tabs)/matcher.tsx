import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Movie, fetchPopularMovies, getPosterUrl } from "@/services/tmdb";
import { useWatchlist } from "@/context/WatchlistContext";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 48, 360);
const CARD_HEIGHT = CARD_WIDTH * 1.5;

type Phase = "setup" | "player1" | "player2" | "result";

export default function MatcherScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addToWatchlist } = useWatchlist();

  const [phase, setPhase] = useState<Phase>("setup");
  const [player1Name, setPlayer1Name] = useState("");
  const [player2Name, setPlayer2Name] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const votes1 = useRef<Set<number>>(new Set());
  const votes2 = useRef<Set<number>>(new Set());
  const [matches, setMatches] = useState<Movie[]>([]);
  const [matchIndex, setMatchIndex] = useState(0);

  const cardX = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;
  const matchScale = useRef(new Animated.Value(0)).current;
  const matchOpacity = useRef(new Animated.Value(0)).current;

  const currentPlayer = phase === "player1" ? 1 : 2;
  const currentVotes = phase === "player1" ? votes1 : votes2;
  const currentName = phase === "player1" ? player1Name : player2Name;

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const loadMovies = async () => {
    setLoading(true);
    try {
      const pages = await Promise.all([
        fetchPopularMovies(1),
        fetchPopularMovies(2),
      ]);
      const all = [...pages[0].movies, ...pages[1].movies].slice(0, 20);
      setMovies(all);
    } catch {}
    setLoading(false);
  };

  const startGame = async () => {
    if (!player1Name.trim() || !player2Name.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    votes1.current = new Set();
    votes2.current = new Set();
    setCurrentIndex(0);
    await loadMovies();
    setPhase("player1");
  };

  const animateVote = (liked: boolean, onDone: () => void) => {
    const dir = liked ? 1 : -1;
    if (liked) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    Animated.parallel([
      Animated.timing(cardX, { toValue: dir * (SCREEN_WIDTH + 100), duration: 280, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      cardX.setValue(0);
      cardOpacity.setValue(1);
      onDone();
    });
  };

  const handleVote = (liked: boolean) => {
    animateVote(liked, () => {
      const movie = movies[currentIndex];
      if (liked) currentVotes.current.add(movie.id);

      const next = currentIndex + 1;
      if (next >= movies.length) {
        if (phase === "player1") {
          setCurrentIndex(0);
          setPhase("player2");
        } else {
          finalize();
        }
      } else {
        setCurrentIndex(next);
      }
    });
  };

  const finalize = () => {
    const found = movies.filter(
      (m) => votes1.current.has(m.id) && votes2.current.has(m.id)
    );
    setMatches(found);
    setMatchIndex(0);
    setPhase("result");

    if (found.length > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        Animated.parallel([
          Animated.spring(matchScale, { toValue: 1, useNativeDriver: true, bounciness: 12, speed: 8 }),
          Animated.timing(matchOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();
      }, 100);
    }
  };

  const resetGame = () => {
    votes1.current = new Set();
    votes2.current = new Set();
    setCurrentIndex(0);
    setMatches([]);
    matchScale.setValue(0);
    matchOpacity.setValue(0);
    setPhase("setup");
  };

  const currentMovie = movies[currentIndex] ?? null;
  const posterUrl = currentMovie ? getPosterUrl(currentMovie.poster_path) : null;
  const rating = currentMovie ? Math.round(currentMovie.vote_average * 10) / 10 : 0;
  const year = currentMovie?.release_date ? currentMovie.release_date.substring(0, 4) : "";
  const progress = movies.length > 0 ? (currentIndex / movies.length) : 0;

  const cardRotation = cardX.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ["-12deg", "0deg", "12deg"],
  });

  const likeOpacity = cardX.interpolate({
    inputRange: [0, 80],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const skipOpacity = cardX.interpolate({
    inputRange: [-80, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  if (phase === "setup") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 16 }]}>
        <View style={styles.setupContent}>
          <View style={styles.setupIcon}>
            <Ionicons name="people-outline" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.setupTitle, { color: colors.foreground }]}>Sinema Gecesi</Text>
          <Text style={[styles.setupSub, { color: colors.mutedForeground }]}>
            İki kişi sırayla filmleri oylar — aynı filmi beğenirseniz MATCH!
          </Text>

          <View style={[styles.inputCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.inputRow}>
              <View style={[styles.playerDot, { backgroundColor: colors.primary }]} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="1. Oyuncu adı"
                placeholderTextColor={colors.mutedForeground}
                value={player1Name}
                onChangeText={setPlayer1Name}
                maxLength={20}
              />
            </View>
            <View style={[styles.inputDivider, { backgroundColor: colors.border }]} />
            <View style={styles.inputRow}>
              <View style={[styles.playerDot, { backgroundColor: colors.accent }]} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="2. Oyuncu adı"
                placeholderTextColor={colors.mutedForeground}
                value={player2Name}
                onChangeText={setPlayer2Name}
                maxLength={20}
              />
            </View>
          </View>

          <Pressable
            onPress={startGame}
            disabled={loading || !player1Name.trim() || !player2Name.trim()}
            style={[
              styles.startBtn,
              {
                backgroundColor:
                  player1Name.trim() && player2Name.trim() ? colors.primary : colors.secondary,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="play" size={18} color="#fff" />
                <Text style={styles.startBtnText}>Oyunu Başlat</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  if (phase === "result") {
    const matchMovie = matches[matchIndex] ?? null;
    const matchPoster = matchMovie ? getPosterUrl(matchMovie.poster_path) : null;
    const matchRating = matchMovie ? Math.round(matchMovie.vote_average * 10) / 10 : 0;

    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 16 }]}>
        {matches.length === 0 ? (
          <View style={styles.noMatchContent}>
            <Ionicons name="sad-outline" size={64} color={colors.mutedForeground} />
            <Text style={[styles.noMatchTitle, { color: colors.foreground }]}>Ortak Film Yok</Text>
            <Text style={[styles.noMatchSub, { color: colors.mutedForeground }]}>
              {player1Name} ve {player2Name} hiçbir filmde buluşamadı.
            </Text>
            <Pressable
              onPress={resetGame}
              style={[styles.startBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.startBtnText}>Tekrar Dene</Text>
            </Pressable>
          </View>
        ) : (
          <Animated.View style={[styles.matchContent, { opacity: matchOpacity }]}>
            <Animated.View style={{ transform: [{ scale: matchScale }] }}>
              <View style={[styles.matchBadge, { borderColor: colors.primary }]}>
                <Text style={[styles.matchText, { color: colors.primary }]}>MATCH!</Text>
              </View>
              <Text style={[styles.matchSub, { color: colors.foreground }]}>
                {player1Name} & {player2Name} bu akşam bunu izliyor
              </Text>
            </Animated.View>

            {matchMovie && (
              <View style={[styles.matchCard, { backgroundColor: colors.card, borderColor: colors.primary }]}>
                {matchPoster ? (
                  <Image source={{ uri: matchPoster }} style={styles.matchPoster} resizeMode="cover" />
                ) : (
                  <View style={[styles.matchPoster, { backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }]}>
                    <Ionicons name="film-outline" size={40} color={colors.mutedForeground} />
                  </View>
                )}
                <View style={styles.matchInfo}>
                  <Text style={[styles.matchMovieTitle, { color: colors.foreground }]} numberOfLines={2}>
                    {matchMovie.title}
                  </Text>
                  <View style={styles.matchMeta}>
                    <View style={[styles.ratingBadge, { backgroundColor: matchRating >= 7 ? colors.primary : colors.secondary }]}>
                      <Ionicons name="star" size={10} color="#fff" />
                      <Text style={styles.ratingText}>{matchRating}</Text>
                    </View>
                    {matchMovie.release_date ? (
                      <Text style={[styles.yearText, { color: colors.mutedForeground }]}>
                        {matchMovie.release_date.substring(0, 4)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.matchOverview, { color: colors.mutedForeground }]} numberOfLines={3}>
                    {matchMovie.overview}
                  </Text>
                  <Pressable
                    onPress={() => { addToWatchlist(matchMovie); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
                    style={[styles.addBtn, { backgroundColor: colors.primary }]}
                  >
                    <Ionicons name="bookmark-outline" size={16} color="#fff" />
                    <Text style={styles.addBtnText}>Listeye Ekle</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {matches.length > 1 && (
              <View style={styles.matchNav}>
                <Pressable
                  disabled={matchIndex === 0}
                  onPress={() => setMatchIndex(i => i - 1)}
                  style={[styles.navBtn, { borderColor: colors.border, opacity: matchIndex === 0 ? 0.3 : 1 }]}
                >
                  <Ionicons name="chevron-back" size={18} color={colors.foreground} />
                </Pressable>
                <Text style={[styles.matchCount, { color: colors.mutedForeground }]}>
                  {matchIndex + 1} / {matches.length} match
                </Text>
                <Pressable
                  disabled={matchIndex >= matches.length - 1}
                  onPress={() => setMatchIndex(i => i + 1)}
                  style={[styles.navBtn, { borderColor: colors.border, opacity: matchIndex >= matches.length - 1 ? 0.3 : 1 }]}
                >
                  <Ionicons name="chevron-forward" size={18} color={colors.foreground} />
                </Pressable>
              </View>
            )}

            <Pressable onPress={resetGame} style={styles.resetGameBtn}>
              <Text style={[styles.resetGameText, { color: colors.mutedForeground }]}>Yeni Oyun</Text>
            </Pressable>
          </Animated.View>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 8 }]}>
      <View style={styles.votingHeader}>
        <View style={[styles.playerBadge, { backgroundColor: currentPlayer === 1 ? colors.primary + "22" : colors.accent + "22", borderColor: currentPlayer === 1 ? colors.primary : colors.accent }]}>
          <View style={[styles.playerDotSmall, { backgroundColor: currentPlayer === 1 ? colors.primary : colors.accent }]} />
          <Text style={[styles.playerName, { color: currentPlayer === 1 ? colors.primary : colors.accent }]}>
            {currentName}
          </Text>
        </View>
        <Text style={[styles.votingCount, { color: colors.mutedForeground }]}>
          {currentIndex + 1} / {movies.length}
        </Text>
      </View>

      <View style={[styles.progressBar, { backgroundColor: colors.secondary }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as `${number}%`, backgroundColor: currentPlayer === 1 ? colors.primary : colors.accent }]} />
      </View>

      <View style={styles.cardArea}>
        {currentMovie && (
          <Animated.View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                width: CARD_WIDTH,
                transform: [{ translateX: cardX }, { rotate: cardRotation }],
                opacity: cardOpacity,
              },
            ]}
          >
            <Animated.View style={[styles.likeStamp, { opacity: likeOpacity }]}>
              <Text style={styles.likeStampText}>BEĞEN</Text>
            </Animated.View>
            <Animated.View style={[styles.skipStamp, { opacity: skipOpacity }]}>
              <Text style={styles.skipStampText}>GEÇ</Text>
            </Animated.View>

            {posterUrl ? (
              <Image source={{ uri: posterUrl }} style={[styles.cardPoster, { height: CARD_HEIGHT * 0.62 }]} resizeMode="cover" />
            ) : (
              <View style={[styles.cardPoster, { height: CARD_HEIGHT * 0.62, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }]}>
                <Ionicons name="film-outline" size={48} color={colors.mutedForeground} />
              </View>
            )}

            <View style={styles.cardInfo}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
                {currentMovie.title}
              </Text>
              <View style={styles.cardMeta}>
                <View style={[styles.ratingBadge, { backgroundColor: rating >= 7 ? colors.primary : colors.secondary }]}>
                  <Ionicons name="star" size={10} color="#fff" />
                  <Text style={styles.ratingText}>{rating}</Text>
                </View>
                {year ? <Text style={[styles.yearText, { color: colors.mutedForeground }]}>{year}</Text> : null}
              </View>
              <Text style={[styles.cardOverview, { color: colors.mutedForeground }]} numberOfLines={3}>
                {currentMovie.overview}
              </Text>
            </View>
          </Animated.View>
        )}
      </View>

      <View style={styles.voteButtons}>
        <Pressable
          onPress={() => handleVote(false)}
          style={[styles.skipBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Ionicons name="close" size={28} color={colors.mutedForeground} />
        </Pressable>

        <Pressable
          onPress={() => handleVote(true)}
          style={[styles.likeBtn, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="heart" size={28} color="#fff" />
        </Pressable>
      </View>

      <Text style={[styles.swipeHint, { color: colors.mutedForeground }]}>
        Beğen veya geç — sonra {phase === "player1" ? player2Name : "sonuçlar"} bekliyor
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  setupContent: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    paddingBottom: 80,
  },
  setupIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#FF620018",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  setupTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  setupSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  inputCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 12,
  },
  playerDot: { width: 10, height: 10, borderRadius: 5 },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
    paddingVertical: 14,
    outlineStyle: "none" as any,
  },
  inputDivider: { height: 1, marginHorizontal: 16 },
  startBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 4,
  },
  startBtnText: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  votingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  playerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  playerDotSmall: { width: 8, height: 8, borderRadius: 4 },
  playerName: {
    fontSize: 14,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  votingCount: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  progressBar: {
    height: 3,
    marginHorizontal: 20,
    borderRadius: 2,
    marginBottom: 16,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  cardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  cardPoster: { width: "100%" },
  cardInfo: { padding: 16, gap: 6 },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 23,
  },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardOverview: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
  },
  likeStamp: {
    position: "absolute",
    top: 24,
    left: 20,
    zIndex: 10,
    borderWidth: 3,
    borderColor: "#00C853",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: "-15deg" }],
  },
  likeStampText: {
    color: "#00C853",
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  skipStamp: {
    position: "absolute",
    top: 24,
    right: 20,
    zIndex: 10,
    borderWidth: 3,
    borderColor: "#FF3B30",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: "15deg" }],
  },
  skipStampText: {
    color: "#FF3B30",
    fontSize: 18,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  voteButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 32,
    paddingVertical: 20,
  },
  skipBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  likeBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  swipeHint: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    paddingBottom: Platform.OS === "web" ? 34 : 100,
  },
  noMatchContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
    paddingBottom: 80,
  },
  noMatchTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  noMatchSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  matchContent: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "web" ? 34 : 100,
    gap: 20,
  },
  matchBadge: {
    borderWidth: 3,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignSelf: "center",
    marginBottom: 8,
  },
  matchText: {
    fontSize: 36,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  matchSub: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    fontWeight: "500" as const,
    textAlign: "center",
  },
  matchCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
  },
  matchPoster: { width: 100, height: 148 },
  matchInfo: { flex: 1, padding: 14, gap: 8 },
  matchMovieTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
    lineHeight: 21,
  },
  matchMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  matchOverview: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: "Inter_400Regular",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 4,
  },
  addBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  matchNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  matchCount: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  resetGameBtn: { paddingVertical: 8 },
  resetGameText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textDecorationLine: "underline",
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
  yearText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
