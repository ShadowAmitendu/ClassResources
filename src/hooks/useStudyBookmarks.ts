import * as React from "react";
import type { ProgramId, ResourceFile, SemesterId } from "@/types/resources";

export interface SavedFileEntry {
  name: string;
  path: string;
  url: string;
  size?: number;
  program: ProgramId;
  semester: SemesterId;
  savedAt: number;
}

const PINS_KEY = "class-resources-pins";
const RECENTS_KEY = "class-resources-recents";
const MAX_RECENTS = 6;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useStudyBookmarks() {
  const [pins, setPins] = React.useState<SavedFileEntry[]>(() =>
    readStorage<SavedFileEntry[]>(PINS_KEY, [])
  );
  const [recents, setRecents] = React.useState<SavedFileEntry[]>(() =>
    readStorage<SavedFileEntry[]>(RECENTS_KEY, [])
  );

  React.useEffect(() => {
    try {
      localStorage.setItem(PINS_KEY, JSON.stringify(pins));
    } catch {
      // Ignore storage quota errors
    }
  }, [pins]);

  React.useEffect(() => {
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(recents));
    } catch {
      // Ignore storage quota errors
    }
  }, [recents]);

  const pinnedPaths = React.useMemo(
    () => new Set(pins.map((p) => p.path)),
    [pins]
  );

  const togglePin = React.useCallback(
    (file: ResourceFile, program: ProgramId, semester: SemesterId) => {
      setPins((prev) => {
        const exists = prev.some((p) => p.path === file.path);
        if (exists) {
          return prev.filter((p) => p.path !== file.path);
        }
        return [
          {
            name: file.name,
            path: file.path,
            url: file.url,
            size: file.size,
            program,
            semester,
            savedAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    []
  );

  const recordRecent = React.useCallback(
    (file: ResourceFile, program: ProgramId, semester: SemesterId) => {
      setRecents((prev) => {
        const filtered = prev.filter((r) => r.path !== file.path);
        return [
          {
            name: file.name,
            path: file.path,
            url: file.url,
            size: file.size,
            program,
            semester,
            savedAt: Date.now(),
          },
          ...filtered,
        ].slice(0, MAX_RECENTS);
      });
    },
    []
  );

  const clearRecents = React.useCallback(() => {
    setRecents([]);
  }, []);

  return {
    pins,
    recents,
    pinnedPaths,
    togglePin,
    recordRecent,
    clearRecents,
  };
}
