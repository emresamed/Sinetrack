import { useQuery } from "@tanstack/react-query";
import { MovieLabel, useWatchlist } from "@/context/WatchlistContext";
import { Movie, fetchMoviesByGenreId } from "@/services/tmdb";

export const LABEL_GENRE_MAP: Record<Exclude<MovieLabel, "Vakit Kaybı">, number[]> = {
  "Yüksek Tempo": [28, 12],
  "Derin Etki": [18, 10749],
  "Zihin Açıcı": [9648, 53, 878],
};

export const LABEL_REASON: Record<Exclude<MovieLabel, "Vakit Kaybı">, string> = {
  "Yüksek Tempo": "Aksiyon & Macera",
  "Derin Etki": "Dram & Romantik",
  "Zihin Açıcı": "Gizem & Gerilim",
};

export type LabelRecommendation = {
  label: Exclude<MovieLabel, "Vakit Kaybı">;
  reason: string;
  count: number;
  movies: Movie[];
};

export function useRecommendations() {
  const { archive } = useWatchlist();

  const labelCounts: Partial<Record<Exclude<MovieLabel, "Vakit Kaybı">, number>> = {};
  const wastedGenreIds = new Set<number>();
  const watchedIds = new Set(archive.map((a) => a.movie.id));

  for (const entry of archive) {
    if (entry.label === "Vakit Kaybı") {
      entry.movie.genre_ids.forEach((id) => wastedGenreIds.add(id));
    } else {
      const l = entry.label as Exclude<MovieLabel, "Vakit Kaybı">;
      labelCounts[l] = (labelCounts[l] ?? 0) + 1;
    }
  }

  const activeLabels = (
    Object.entries(labelCounts) as [Exclude<MovieLabel, "Vakit Kaybı">, number][]
  )
    .filter(([, count]) => count >= 1)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }));

  const queryKey = ["recs-per-label", ...activeLabels.map((l) => l.label)];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async (): Promise<LabelRecommendation[]> => {
      const results = await Promise.all(
        activeLabels.map(async ({ label, count }) => {
          const candidateGenres = LABEL_GENRE_MAP[label].filter(
            (id) => !wastedGenreIds.has(id)
          );
          const primaryGenre = candidateGenres[0];
          if (!primaryGenre) return null;

          const { movies } = await fetchMoviesByGenreId(primaryGenre, 1);
          const filtered = movies
            .filter((m) => !watchedIds.has(m.id) && m.poster_path && m.overview)
            .slice(0, 10);

          return {
            label,
            reason: LABEL_REASON[label],
            count,
            movies: filtered,
          } satisfies LabelRecommendation;
        })
      );
      return results.filter((r): r is LabelRecommendation => r !== null && r.movies.length > 0);
    },
    enabled: activeLabels.length > 0,
    staleTime: 10 * 60 * 1000,
  });

  return {
    sections: data ?? [],
    isLoading,
    hasData: activeLabels.length > 0,
  };
}
