import { create } from "zustand";
import { persist } from "zustand/middleware";
export const useShelf = create<{
  saved: string[];
  interest: string;
  toggle: (slug: string) => void;
}>()(
  persist(
    (set) => ({
      saved: [],
      interest: "",
      toggle: (slug) =>
        set(({ saved }) => ({
          saved: saved.includes(slug)
            ? saved.filter((x) => x !== slug)
            : [...saved, slug],
        })),
    }),
    { name: "redshift-projects", partialize: (s) => ({ saved: s.saved }) },
  ),
);
