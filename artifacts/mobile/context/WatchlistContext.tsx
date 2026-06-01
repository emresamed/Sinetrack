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

export type MovieGroup = {
  id: string;
  name: string;
  movieIds: number[];
  createdAt: number;
};

const WATCHLIST_KEY = "sinetrack_watchlist_v2";
const ARCHIVE_KEY   = "sinetrack_archive_v2";
const GROUPS_KEY    = "sinetrack_groups_v1";

type WatchlistContextType = {
  watchlist: Movie[];
  archive: ArchivedMovie[];
  groups: MovieGroup[];
  isInWatchlist: (id: number) => boolean;
  isInArchive: (id: number) => boolean;
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  moveToArchive: (movie: Movie, label: MovieLabel, userRating?: number) => void;
  removeFromArchive: (id: number) => void;
  updateArchiveEntry: (id: number, label: MovieLabel, userRating?: number) => void;
  createGroup: (name: string) => string;
  deleteGroup: (id: string) => void;
  renameGroup: (id: string, name: string) => void;
  addToGroup: (groupId: string, movieId: number) => void;
  removeFromGroup: (groupId: string, movieId: number) => void;
};

const WatchlistContext = createContext<WatchlistContextType | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [archive, setArchive]     = useState<ArchivedMovie[]>([]);
  const [groups, setGroups]       = useState<MovieGroup[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [wl, ar, gr] = await Promise.all([
          AsyncStorage.getItem(WATCHLIST_KEY),
          AsyncStorage.getItem(ARCHIVE_KEY),
          AsyncStorage.getItem(GROUPS_KEY),
        ]);
        if (wl) setWatchlist(JSON.parse(wl));
        if (ar) setArchive(JSON.parse(ar));
        if (gr) setGroups(JSON.parse(gr));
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

  const saveGroups = useCallback(async (list: MovieGroup[]) => {
    setGroups(list);
    await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(list));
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

  const createGroup = useCallback(
    (name: string): string => {
      const id = `group_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const newGroup: MovieGroup = { id, name: name.trim(), movieIds: [], createdAt: Date.now() };
      saveGroups([...groups, newGroup]);
      return id;
    },
    [groups, saveGroups]
  );

  const deleteGroup = useCallback(
    (id: string) => {
      saveGroups(groups.filter((g) => g.id !== id));
    },
    [groups, saveGroups]
  );

  const renameGroup = useCallback(
    (id: string, name: string) => {
      saveGroups(groups.map((g) => (g.id === id ? { ...g, name: name.trim() } : g)));
    },
    [groups, saveGroups]
  );

  const addToGroup = useCallback(
    (groupId: string, movieId: number) => {
      saveGroups(
        groups.map((g) =>
          g.id === groupId && !g.movieIds.includes(movieId)
            ? { ...g, movieIds: [...g.movieIds, movieId] }
            : g
        )
      );
    },
    [groups, saveGroups]
  );

  const removeFromGroup = useCallback(
    (groupId: string, movieId: number) => {
      saveGroups(
        groups.map((g) =>
          g.id === groupId
            ? { ...g, movieIds: g.movieIds.filter((id) => id !== movieId) }
            : g
        )
      );
    },
    [groups, saveGroups]
  );

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        archive,
        groups,
        isInWatchlist,
        isInArchive,
        addToWatchlist,
        removeFromWatchlist,
        moveToArchive,
        removeFromArchive,
        updateArchiveEntry,
        createGroup,
        deleteGroup,
        renameGroup,
        addToGroup,
        removeFromGroup,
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
