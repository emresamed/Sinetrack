const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const IMAGE_BASE_ORIGINAL = "https://image.tmdb.org/t/p/original";

const HEADERS = {
  Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}`,
  "Content-Type": "application/json;charset=utf-8",
};

export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genre_ids: number[];
};

export type MovieDetail = Movie & {
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
};

export type Genre = "action" | "drama";

export const GENRE_IDS = {
  action: 28,
  drama: 18,
};

export function getPosterUrl(path: string | null): string | null {
  if (!path) return null;
  return `${IMAGE_BASE}${path}`;
}

export function getBackdropUrl(path: string | null): string | null {
  if (!path) return null;
  return `${IMAGE_BASE_ORIGINAL}${path}`;
}

export async function fetchMoviesByGenre(
  genre: Genre,
  page = 1
): Promise<{ movies: Movie[]; totalPages: number }> {
  const genreId = GENRE_IDS[genre];
  const url = `${BASE_URL}/discover/movie?with_genres=${genreId}&sort_by=popularity.desc&page=${page}&vote_count.gte=100`;

  const response = await fetch(url, { headers: HEADERS });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  const data = await response.json();
  return {
    movies: data.results as Movie[],
    totalPages: Math.min(data.total_pages, 20),
  };
}

export async function fetchMovieDetail(id: number): Promise<MovieDetail> {
  const url = `${BASE_URL}/movie/${id}`;
  const response = await fetch(url, { headers: HEADERS });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  return response.json() as Promise<MovieDetail>;
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const url = `${BASE_URL}/search/movie?query=${encodeURIComponent(query)}&include_adult=false`;
  const response = await fetch(url, { headers: HEADERS });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  const data = await response.json();
  return data.results as Movie[];
}
