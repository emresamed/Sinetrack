import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Movie } from "@/services/tmdb";

export type MovieLabel = "Yüksek Tempo" | "Derin Etki" | "Zihin Açıcı" | "Vakit Kaybı";

export type ArchivedMovie = {
  movie: Movie;
  label: MovieLabel;
  archivedAt: number;
  userRating?: number;
};

const WATCHLIST_KEY = "sinetrack_watchlist_v2";
const ARCHIVE_KEY = "sinetrack_archive_v2";

type WatchlistContextType = {
  watchlist: Movie[];
  archive: ArchivedMovie[];
  isInWatchlist: (id: number) => boolean;
  isInArchive: (id: number) => boolean;
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  moveToArchive: (movie: Movie, label: MovieLabel, userRating?: number) => void;
  removeFromArchive: (id: number) => void;
  updateArchiveEntry: (id: number, label: MovieLabel, userRating?: number) => void;
};

const WatchlistContext = createContext<WatchlistContextType | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [archive, setArchive] = useState<ArchivedMovie[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [wl, ar] = await Promise.all([
          AsyncStorage.getItem(WATCHLIST_KEY),
          AsyncStorage.getItem(ARCHIVE_KEY),
        ]);
        if (wl) setWatchlist(JSON.parse(wl));
        if (ar) setArchive(JSON.parse(ar));
      } catch {}
    })();
  }, []);

  const saveWatchlist = useCallback(async (list: Movie[]) => {
    setWatchlist(list);
    await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
  }, []);

  const saveArchive = useCallback(async (list: ArchivedMovie[]) => {
    setArchive(list);
    await AsyncStorage.setItem(ARCHIVE_KEY, JSON.stringify(list));
  }, []);

  const isInWatchlist = useCallback(
    (id: number) => watchlist.some((m) => m.id === id),
    [watchlist]
  );

  const isInArchive = useCallback(
    (id: number) => archive.some((a) => a.movie.id === id),
    [archive]
  );

  const addToWatchlist = useCallback(
    (movie: Movie) => {
      if (!watchlist.some((m) => m.id === movie.id)) {
        saveWatchlist([movie, ...watchlist]);
      }
    },
    [watchlist, saveWatchlist]
  );

  const removeFromWatchlist = useCallback(
    (id: number) => {
      saveWatchlist(watchlist.filter((m) => m.id !== id));
    },
    [watchlist, saveWatchlist]
  );

  const moveToArchive = useCallback(
    (movie: Movie, label: MovieLabel, userRating?: number) => {
      const newWatchlist = watchlist.filter((m) => m.id !== movie.id);
      saveWatchlist(newWatchlist);
      if (!archive.some((a) => a.movie.id === movie.id)) {
        const entry: ArchivedMovie = { movie, label, archivedAt: Date.now(), userRating };
        saveArchive([entry, ...archive]);
      }
    },
    [watchlist, archive, saveWatchlist, saveArchive]
  );

  const removeFromArchive = useCallback(
    (id: number) => {
      saveArchive(archive.filter((a) => a.movie.id !== id));
    },
    [archive, saveArchive]
  );

  const updateArchiveEntry = useCallback(
    (id: number, label: MovieLabel, userRating?: number) => {
      saveArchive(
        archive.map((a) =>
          a.movie.id === id ? { ...a, label, userRating } : a
        )
      );
    },
    [archive, saveArchive]
  );

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        archive,
        isInWatchlist,
        isInArchive,
        addToWatchlist,
        removeFromWatchlist,
        moveToArchive,
        removeFromArchive,
        updateArchiveEntry,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error("useWatchlist must be used inside WatchlistProvider");
  return ctx;
}
