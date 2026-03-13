import { useEffect, useState } from "react";
import type { NavigateFn } from "../App";
import type { Anime, Episode } from "../backend";
import type { backendInterface } from "../backend";

interface Props {
  navigate: NavigateFn;
  actor: backendInterface | null;
  animeId: bigint;
  episodeId: bigint;
}

function isEmbedUrl(url: string) {
  return (
    url.includes("youtube") ||
    url.includes("youtu.be") ||
    url.includes("drive.google") ||
    url.includes("/embed/")
  );
}

export default function WatchPage({
  navigate,
  actor,
  animeId,
  episodeId,
}: Props) {
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor) return;
    const load = async () => {
      setLoading(true);
      try {
        const [ep, al, eps] = await Promise.all([
          actor.getEpisodeById(episodeId),
          actor.getAnimeById(animeId),
          actor.getEpisodesByAnimeId(animeId),
        ]);
        setEpisode(ep);
        setAnime(al);
        setEpisodes(
          eps.sort((a, b) => Number(a.episodeNumber) - Number(b.episodeNumber)),
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [actor, episodeId, animeId]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-gray-400">Loading player...</div>
      </div>
    );

  if (!episode)
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-gray-400">Episode not found.</div>
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main player */}
        <div className="flex-1 min-w-0">
          {/* Video player */}
          <div
            data-ocid="watch.player.section"
            className="w-full rounded-2xl overflow-hidden"
            style={{ aspectRatio: "16/9", backgroundColor: "#000" }}
          >
            {episode.videoUrl ? (
              isEmbedUrl(episode.videoUrl) ? (
                <iframe
                  src={episode.videoUrl}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={episode.title}
                />
              ) : (
                <video
                  src={episode.videoUrl}
                  controls
                  className="w-full h-full"
                  style={{ outline: "none" }}
                />
              )
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center gap-4"
                style={{ color: "#6b7280" }}
              >
                <div className="text-6xl">▶</div>
                <p className="text-sm">No video URL provided</p>
              </div>
            )}
          </div>

          {/* Episode info */}
          <div className="mt-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <button
                  onClick={() => navigate({ page: "anime", id: animeId })}
                  className="text-xs text-violet-400 hover:text-violet-300 mb-1"
                >
                  ← {anime?.title}
                </button>
                <h1 className="text-xl font-bold text-white">
                  EP {Number(episode.episodeNumber)} - {episode.title}
                </h1>
                {episode.duration && (
                  <p className="text-sm text-gray-400 mt-1">
                    {episode.duration}
                  </p>
                )}
              </div>
              {episode.downloadUrl && (
                <a
                  data-ocid="watch.download.button"
                  href={episode.downloadUrl}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all hover:opacity-90"
                  style={{
                    background: "rgba(34,197,94,0.2)",
                    color: "#4ade80",
                    border: "1px solid rgba(34,197,94,0.4)",
                  }}
                >
                  ⬇ Download Episode
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Episode sidebar */}
        <div className="lg:w-72 flex-shrink-0">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Episodes
          </h2>
          <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
            {episodes.map((ep, idx) => (
              <button
                key={String(ep.id)}
                data-ocid={`watch.episode.item.${idx + 1}`}
                onClick={() =>
                  navigate({ page: "watch", animeId, episodeId: ep.id })
                }
                className="flex items-center gap-3 p-2 rounded-xl text-left transition-all"
                style={
                  ep.id === episodeId
                    ? {
                        backgroundColor: "rgba(139,92,246,0.2)",
                        border: "1px solid rgba(139,92,246,0.4)",
                      }
                    : {
                        backgroundColor: "#12121a",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }
                }
              >
                <img
                  src={
                    ep.thumbnailUrl ||
                    `https://picsum.photos/seed/ep${ep.episodeNumber}/160/90`
                  }
                  alt={ep.title}
                  className="w-20 rounded-lg object-cover flex-shrink-0"
                  style={{ aspectRatio: "16/9" }}
                />
                <div className="min-w-0">
                  <div className="text-xs text-gray-500">
                    EP {Number(ep.episodeNumber)}
                  </div>
                  <div className="text-xs font-medium text-white truncate">
                    {ep.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
