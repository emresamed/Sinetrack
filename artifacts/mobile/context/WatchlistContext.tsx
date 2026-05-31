import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Movie } from "@/services/tmdb";

const WATCHLIST_KEY = "sinetrack_watchlist";
const ARCHIVE_KEY = "sinetrack_archive";

type WatchlistContextType = {
  watchlist: Movie[];
  archive: Movie[];
  isInWatchlist: (id: number) => boolean;
  isInArchive: (id: number) => boolean;
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  moveToArchive: (movie: Movie) => void;
  removeFromArchive: (id: number) => void;
};

const WatchlistContext = createContext<WatchlistContextType | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [archive, setArchive] = useState<Movie[]>([]);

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

  const saveArchive = useCallback(async (list: Movie[]) => {
    setArchive(list);
    await AsyncStorage.setItem(ARCHIVE_KEY, JSON.stringify(list));
  }, []);

  const isInWatchlist = useCallback(
    (id: number) => watchlist.some((m) => m.id === id),
    [watchlist]
  );

  const isInArchive = useCallback(
    (id: number) => archive.some((m) => m.id === id),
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
    (movie: Movie) => {
      const newWatchlist = watchlist.filter((m) => m.id !== movie.id);
      saveWatchlist(newWatchlist);
      if (!archive.some((m) => m.id === movie.id)) {
        saveArchive([movie, ...archive]);
      }
    },
    [watchlist, archive, saveWatchlist, saveArchive]
  );

  const removeFromArchive = useCallback(
    (id: number) => {
      saveArchive(archive.filter((m) => m.id !== id));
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
