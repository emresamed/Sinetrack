import { useQuery } from "@tanstack/react-query";
import { MovieLabel, useWatchlist } from "@/context/WatchlistContext";
import { Movie, fetchMoviesByGenreId } from "@/services/tmdb";

const LABEL_GENRE_MAP: Record<Exclude<MovieLabel, "Vakit Kaybı">, number[]> = {
  "Yüksek Tempo": [28, 12],
  "Derin Etki": [18, 10749],
  "Zihin Açıcı": [9648, 53, 878],
};

export function useRecommendations() {
  const { archive } = useWatchlist();

  const labelCounts: Partial<Record<MovieLabel, number>> = {};
  const wastedGenreIds = new Set<number>();

  for (const entry of archive) {
    if (entry.label === "Vakit Kaybı") {
      entry.movie.genre_ids.forEach((id) => wastedGenreIds.add(id));
    } else {
      labelCounts[entry.label] = (labelCounts[entry.label] ?? 0) + 1;
    }
  }

  const dominantLabel = (
    Object.entries(labelCounts) as [MovieLabel, number][]
  ).sort((a, b) => b[1] - a[1])[0]?.[0] as Exclude<MovieLabel, "Vakit Kaybı"> | undefined;

  const candidateGenres = dominantLabel
    ? LABEL_GENRE_MAP[dominantLabel].filter((id) => !wastedGenreIds.has(id))
    : [];

  const primaryGenreId = candidateGenres[0] ?? null;

  const { data, isLoading } = useQuery({
    queryKey: ["recommendations", primaryGenreId],
    queryFn: async (): Promise<Movie[]> => {
      if (!primaryGenreId) return [];
      const { movies } = await fetchMoviesByGenreId(primaryGenreId, 1);
      const watchedIds = new Set(archive.map((a) => a.movie.id));
      return movies.filter((m) => !watchedIds.has(m.id)).slice(0, 10);
    },
    enabled: !!primaryGenreId,
    staleTime: 10 * 60 * 1000,
  });

  return {
    movies: data ?? [],
    isLoading,
    dominantLabel,
    hasData: archive.length >= 1 && !!primaryGenreId,
  };
}
