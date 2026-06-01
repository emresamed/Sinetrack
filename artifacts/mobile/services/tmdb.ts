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

export type GenreInfo = {
  id: number;
  name: string;
  ionicon: string;
};

export const GENRES: GenreInfo[] = [
  { id: 28,    name: "Aksiyon",     ionicon: "flame-outline" },
  { id: 18,    name: "Dram",        ionicon: "heart-outline" },
  { id: 878,   name: "Bilim Kurgu", ionicon: "planet-outline" },
  { id: 27,    name: "Korku",       ionicon: "skull-outline" },
  { id: 35,    name: "Komedi",      ionicon: "happy-outline" },
  { id: 53,    name: "Gerilim",     ionicon: "eye-outline" },
  { id: 10749, name: "Romantik",    ionicon: "rose-outline" },
  { id: 9648,  name: "Gizem",       ionicon: "search-outline" },
  { id: 80,    name: "Suç",         ionicon: "briefcase-outline" },
  { id: 12,    name: "Macera",      ionicon: "compass-outline" },
  { id: 14,    name: "Fantezi",     ionicon: "sparkles-outline" },
  { id: 10752, name: "Savaş",       ionicon: "shield-outline" },
];

export function getPosterUrl(path: string | null): string | null {
  if (!path) return null;
  return `${IMAGE_BASE}${path}`;
}

export function getBackdropUrl(path: string | null): string | null {
  if (!path) return null;
  return `${IMAGE_BASE_ORIGINAL}${path}`;
}

export async function fetchMoviesByGenreId(
  genreId: number,
  page = 1
): Promise<{ movies: Movie[]; totalPages: number }> {
  const url = `${BASE_URL}/discover/movie?with_genres=${genreId}&sort_by=popularity.desc&page=${page}&vote_count.gte=100`;
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  const data = await response.json();
  return {
    movies: data.results as Movie[],
    totalPages: Math.min(data.total_pages, 20),
  };
}

export async function fetchPopularMovies(page = 1): Promise<{ movies: Movie[] }> {
  const url = `${BASE_URL}/movie/popular?page=${page}&vote_count.gte=200`;
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  const data = await response.json();
  return { movies: (data.results as Movie[]).filter((m) => m.poster_path && m.overview) };
}

export async function searchMovies(query: string, page = 1): Promise<{ movies: Movie[]; totalPages: number }> {
  const encoded = encodeURIComponent(query.trim());
  const url = `${BASE_URL}/search/movie?query=${encoded}&page=${page}&include_adult=false&language=tr-TR`;
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  const data = await response.json();
  return {
    movies: (data.results as Movie[]).filter((m) => m.poster_path),
    totalPages: Math.min(data.total_pages, 10),
  };
}

export async function fetchMovieDetail(id: number): Promise<MovieDetail> {
  const url = `${BASE_URL}/movie/${id}`;
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  return response.json() as Promise<MovieDetail>;
}

export async function fetchRandomMovie(excludeGenreIds: number[] = []): Promise<Movie> {
  const available = GENRES.filter((g) => !excludeGenreIds.includes(g.id));
  const genre = available[Math.floor(Math.random() * available.length)];
  const page = Math.floor(Math.random() * 5) + 1;
  const { movies } = await fetchMoviesByGenreId(genre.id, page);
  const filtered = movies.filter((m) => m.poster_path && m.overview);
  if (!filtered.length) return movies[0];
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getMoodGenreId(tempo: number, yuk: number): number {
  if (tempo > 65 && yuk > 65) return 53;
  if (tempo > 65 && yuk < 35) return 28;
  if (tempo > 65) return 12;
  if (tempo < 35 && yuk > 65) return 9648;
  if (tempo < 35 && yuk < 35) return 35;
  if (yuk > 65) return 80;
  if (tempo < 35) return 18;
  return 18;
}

export function getMoodLabel(tempo: number, yuk: number): string {
  if (tempo > 65 && yuk > 65) return "Yoğun & Gerilimli";
  if (tempo > 65 && yuk < 35) return "Enerjik & Eğlenceli";
  if (tempo > 65) return "Hızlı & Aksiyonlu";
  if (tempo < 35 && yuk > 65) return "Derin & Gizemli";
  if (tempo < 35 && yuk < 35) return "Sakin & Hafif";
  if (tempo < 35) return "Duygusal & Derin";
  if (yuk > 65) return "Düşündürücü & Karanlık";
  return "Dengeli & Çeşitli";
}
