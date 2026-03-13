import type { Anime } from "../backend";

function getLangBadgeStyle(lang: string): {
  background: string;
  color: string;
} {
  if (lang === "Hindi")
    return { background: "rgba(244,63,94,0.2)", color: "#fb7185" };
  if (lang === "English")
    return { background: "rgba(59,130,246,0.2)", color: "#60a5fa" };
  return { background: "rgba(255,255,255,0.1)", color: "#d1d5db" };
}

interface AnimeCardProps {
  anime: Anime;
  onClick?: () => void;
}

export default function AnimeCard({ anime, onClick }: AnimeCardProps) {
  return (
    <div
      className="anime-card-hover cursor-pointer rounded-xl overflow-hidden relative group"
      style={{ backgroundColor: "#12121a" }}
      onClick={onClick}
    >
      <div className="aspect-[2/3] overflow-hidden relative">
        <img
          src={
            anime.coverImageUrl ||
            `https://picsum.photos/seed/${anime.title}/300/450`
          }
          alt={anime.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${anime.id}/300/450`;
          }}
        />
        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)",
          }}
        />
        {/* Status badge */}
        <div className="absolute top-2 right-2">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={
              anime.status === "ongoing"
                ? { background: "rgba(34,197,94,0.2)", color: "#4ade80" }
                : { background: "rgba(255,255,255,0.1)", color: "#9ca3af" }
            }
          >
            {anime.status === "ongoing" ? "● Ongoing" : "✓ Completed"}
          </span>
        </div>
        {/* Title */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-semibold text-sm text-white line-clamp-2">
            {anime.title}
          </h3>
          <div className="flex flex-wrap gap-1 mt-1">
            {anime.languages.slice(0, 2).map((lang) => (
              <span
                key={lang}
                className="text-xs px-1.5 py-0.5 rounded"
                style={getLangBadgeStyle(lang)}
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
