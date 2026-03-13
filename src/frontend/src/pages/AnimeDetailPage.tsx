import { useEffect, useState } from "react";
import type { NavigateFn } from "../App";
import type { Anime, Episode } from "../backend";
import type { backendInterface } from "../backend";

interface Props {
  navigate: NavigateFn;
  actor: backendInterface | null;
  animeId: bigint;
}

function getLangBadgeStyle(lang: string) {
  if (lang === "Hindi")
    return { background: "rgba(244,63,94,0.2)", color: "#fb7185" };
  if (lang === "English")
    return { background: "rgba(59,130,246,0.2)", color: "#60a5fa" };
  return { background: "rgba(255,255,255,0.1)", color: "#d1d5db" };
}

export default function AnimeDetailPage({ navigate, actor, animeId }: Props) {
  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor) return;
    const load = async () => {
      setLoading(true);
      try {
        const [a, eps] = await Promise.all([
          actor.getAnimeById(animeId),
          actor.getEpisodesByAnimeId(animeId),
        ]);
        setAnime(a);
        setEpisodes(
          eps.sort(
            (x, y) =>
              Number(x.seasonNumber) * 1000 +
              Number(x.episodeNumber) -
              (Number(y.seasonNumber) * 1000 + Number(y.episodeNumber)),
          ),
        );
        actor.incrementViewCount(animeId).catch(() => {});
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [actor, animeId]);

  // Group episodes by season
  const seasons: Record<number, Episode[]> = {};
  for (const ep of episodes) {
    const s = Number(ep.seasonNumber);
    if (!seasons[s]) seasons[s] = [];
    seasons[s].push(ep);
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-gray-400">Loading...</div>
      </div>
    );

  if (!anime)
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-gray-400">Anime not found.</div>
      </div>
    );

  return (
    <div data-ocid="anime.detail.section">
      {/* Hero */}
      <div className="relative h-72 sm:h-96 overflow-hidden">
        <img
          src={anime.coverImageUrl}
          alt={anime.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "blur(4px) brightness(0.4)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,10,15,1) 0%, rgba(10,10,15,0.4) 60%, transparent 100%)",
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex flex-col sm:flex-row gap-6 items-end sm:items-start">
            <img
              src={anime.coverImageUrl}
              alt={anime.title}
              className="w-32 sm:w-40 rounded-xl shadow-2xl flex-shrink-0 -mb-16 sm:mb-0"
              style={{ border: "2px solid rgba(139,92,246,0.3)" }}
            />
            <div className="sm:pt-4">
              <div className="flex gap-2 flex-wrap mb-2">
                {anime.genres.map((g) => (
                  <span
                    key={g}
                    className="text-xs px-2 py-0.5 rounded"
                    style={{
                      background: "rgba(139,92,246,0.3)",
                      color: "#c4b5fd",
                    }}
                  >
                    {g}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                {anime.title}
              </h1>
              <div className="flex gap-3 mt-2 text-sm text-gray-400">
                <span>{Number(anime.releaseYear)}</span>
                <span
                  style={
                    anime.status === "ongoing"
                      ? { color: "#4ade80" }
                      : { color: "#9ca3af" }
                  }
                >
                  {anime.status === "ongoing" ? "● Ongoing" : "✓ Completed"}
                </span>
                <span>{Number(anime.viewCount)} views</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-8 pb-16">
        <div className="flex flex-wrap gap-2 mb-4">
          {anime.languages.map((lang) => (
            <span
              key={lang}
              className="text-sm px-3 py-1 rounded-full"
              style={getLangBadgeStyle(lang)}
            >
              {lang}
            </span>
          ))}
        </div>
        <p className="text-gray-300 text-base leading-relaxed mb-8 max-w-3xl">
          {anime.description}
        </p>

        {/* Episodes */}
        <div data-ocid="anime.episodes.list">
          <h2 className="text-xl font-bold text-white mb-4">Episodes</h2>
          {Object.keys(seasons).length === 0 ? (
            <p className="text-gray-500">No episodes available yet.</p>
          ) : (
            Object.entries(seasons).map(([season, eps]) => (
              <div key={season} className="mb-8">
                <h3 className="text-sm font-semibold text-violet-400 uppercase tracking-wider mb-3">
                  Season {season}
                </h3>
                <div className="flex flex-col gap-2">
                  {eps.map((ep, idx) => (
                    <div
                      key={String(ep.id)}
                      data-ocid={`anime.episode.item.${idx + 1}`}
                      className="flex items-center gap-4 p-3 rounded-xl transition-colors hover:cursor-pointer"
                      style={{
                        backgroundColor: "#12121a",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <img
                        src={
                          ep.thumbnailUrl ||
                          `https://picsum.photos/seed/ep${ep.episodeNumber}/320/180`
                        }
                        alt={ep.title}
                        className="w-24 sm:w-32 rounded-lg object-cover flex-shrink-0"
                        style={{ aspectRatio: "16/9" }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-gray-500 mb-0.5">
                          EP {Number(ep.episodeNumber)}
                        </div>
                        <div className="text-sm font-medium text-white">
                          {ep.title}
                        </div>
                        {ep.duration && (
                          <div className="text-xs text-gray-500 mt-0.5">
                            {ep.duration}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          data-ocid={`anime.watch.button.${idx + 1}`}
                          onClick={() =>
                            navigate({
                              page: "watch",
                              animeId: anime.id,
                              episodeId: ep.id,
                            })
                          }
                          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:opacity-90"
                          style={{
                            background:
                              "linear-gradient(135deg, #7c3aed, #9333ea)",
                            color: "white",
                          }}
                        >
                          ▶ Watch
                        </button>
                        {ep.downloadUrl && (
                          <a
                            data-ocid={`anime.download.button.${idx + 1}`}
                            href={ep.downloadUrl}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:opacity-90"
                            style={{
                              background: "rgba(34,197,94,0.2)",
                              color: "#4ade80",
                              border: "1px solid rgba(34,197,94,0.3)",
                            }}
                          >
                            ⬇ Download
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
