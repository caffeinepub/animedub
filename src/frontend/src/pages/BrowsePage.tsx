import { useCallback, useEffect, useRef, useState } from "react";
import type { NavigateFn } from "../App";
import type { Anime } from "../backend";
import type { backendInterface } from "../backend";
import AnimeCard from "../components/AnimeCard";

interface Props {
  navigate: NavigateFn;
  actor: backendInterface | null;
}

const LANGUAGES = ["All", "Hindi", "English", "Tamil", "Telugu", "Japanese"];
const GENRES = [
  "All",
  "Action",
  "Adventure",
  "Romance",
  "Fantasy",
  "Thriller",
  "Shounen",
  "Mystery",
  "Comedy",
  "Drama",
  "Horror",
  "Psychological",
];

export default function BrowsePage({ navigate, actor }: Props) {
  const [results, setResults] = useState<Anime[]>([]);
  const [keyword, setKeyword] = useState("");
  const [lang, setLang] = useState("All");
  const [genre, setGenre] = useState("All");
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(
    async (kw: string, l: string, g: string) => {
      if (!actor) return;
      setLoading(true);
      try {
        const res = await actor.searchAnime(
          kw,
          g !== "All" ? g : null,
          l !== "All" ? l : null,
        );
        setResults(res);
      } finally {
        setLoading(false);
      }
    },
    [actor],
  );

  useEffect(() => {
    if (!actor) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(keyword, lang, genre);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword, lang, genre, actor, doSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Browse Anime</h1>

      {/* Search */}
      <div className="mb-6">
        <input
          data-ocid="browse.search.input"
          type="text"
          placeholder="Search anime by title..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="w-full max-w-xl px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-violet-500"
          style={{
            backgroundColor: "#1a1a2e",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        />
      </div>

      {/* Language filter */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
          Language
        </p>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              data-ocid="browse.language.tab"
              onClick={() => setLang(l)}
              className="text-sm px-3 py-1.5 rounded-full transition-all"
              style={
                lang === l
                  ? {
                      background: "rgba(244,63,94,0.3)",
                      color: "#fb7185",
                      border: "1px solid rgba(244,63,94,0.5)",
                    }
                  : {
                      background: "rgba(255,255,255,0.05)",
                      color: "#9ca3af",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }
              }
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Genre filter */}
      <div className="mb-8">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
          Genre
        </p>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <button
              key={g}
              data-ocid="browse.genre.tab"
              onClick={() => setGenre(g)}
              className="text-sm px-3 py-1.5 rounded-full transition-all"
              style={
                genre === g
                  ? {
                      background: "rgba(139,92,246,0.3)",
                      color: "#c4b5fd",
                      border: "1px solid rgba(139,92,246,0.5)",
                    }
                  : {
                      background: "rgba(255,255,255,0.05)",
                      color: "#9ca3af",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }
              }
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div data-ocid="browse.results.section">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-xl"
                style={{ backgroundColor: "#12121a" }}
              />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div
            data-ocid="browse.empty_state"
            className="flex flex-col items-center py-24 text-gray-500"
          >
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-xl font-medium">No anime found</p>
            <p className="text-sm mt-1">Try a different search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.map((anime) => (
              <AnimeCard
                key={String(anime.id)}
                anime={anime}
                onClick={() => navigate({ page: "anime", id: anime.id })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
