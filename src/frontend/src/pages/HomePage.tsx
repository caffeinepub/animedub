import { useEffect, useRef, useState } from "react";
import type { NavigateFn } from "../App";
import type { Anime } from "../backend";
import { Variant_completed_ongoing } from "../backend";
import type { backendInterface } from "../backend";
import AnimeCard from "../components/AnimeCard";

interface Props {
  navigate: NavigateFn;
  actor: backendInterface | null;
}

const SAMPLE_ANIME = [
  {
    title: "Dragon Ball Z",
    description:
      "Goku and friends defend Earth against powerful villains across the universe.",
    coverImageUrl: "https://picsum.photos/seed/dragonballz/300/450",
    genres: ["Action", "Adventure", "Shounen"],
    languages: ["Hindi", "English"],
    releaseYear: 1989n,
    status: Variant_completed_ongoing.ongoing,
    isFeatured: true,
  },
  {
    title: "Naruto",
    description:
      "A young ninja seeks recognition and dreams of becoming the strongest ninja in his village.",
    coverImageUrl: "https://picsum.photos/seed/naruto/300/450",
    genres: ["Action", "Adventure", "Shounen"],
    languages: ["Hindi", "English"],
    releaseYear: 2002n,
    status: Variant_completed_ongoing.completed,
    isFeatured: true,
  },
  {
    title: "Attack on Titan",
    description:
      "Humanity fights for survival against giant humanoid Titans behind massive walls.",
    coverImageUrl: "https://picsum.photos/seed/attackontitan/300/450",
    genres: ["Action", "Drama", "Horror"],
    languages: ["Hindi", "English"],
    releaseYear: 2013n,
    status: Variant_completed_ongoing.completed,
    isFeatured: true,
  },
  {
    title: "One Piece",
    description:
      "Monkey D. Luffy sails the seas to find the legendary treasure and become King of the Pirates.",
    coverImageUrl: "https://picsum.photos/seed/onepiece/300/450",
    genres: ["Action", "Adventure", "Comedy"],
    languages: ["Hindi", "English"],
    releaseYear: 1999n,
    status: Variant_completed_ongoing.ongoing,
    isFeatured: false,
  },
  {
    title: "Demon Slayer",
    description:
      "Tanjiro Kamado joins the Demon Slayer Corps to avenge his family and cure his demon sister.",
    coverImageUrl: "https://picsum.photos/seed/demonslayer/300/450",
    genres: ["Action", "Fantasy"],
    languages: ["Hindi", "English", "Tamil"],
    releaseYear: 2019n,
    status: Variant_completed_ongoing.ongoing,
    isFeatured: false,
  },
  {
    title: "Death Note",
    description:
      "A genius student finds a supernatural notebook that can kill anyone whose name is written in it.",
    coverImageUrl: "https://picsum.photos/seed/deathnote/300/450",
    genres: ["Thriller", "Mystery", "Psychological"],
    languages: ["Hindi", "English"],
    releaseYear: 2006n,
    status: Variant_completed_ongoing.completed,
    isFeatured: false,
  },
];

export default function HomePage({ navigate, actor }: Props) {
  const [featured, setFeatured] = useState<Anime[]>([]);
  const [popular, setPopular] = useState<Anime[]>([]);
  const [latest, setLatest] = useState<Anime[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const seeded = useRef(false);

  useEffect(() => {
    if (!actor) return;
    const init = async () => {
      setLoading(true);
      try {
        const all = await actor.getAllAnime();
        if (all.length === 0 && !seeded.current) {
          seeded.current = true;
          for (const a of SAMPLE_ANIME) {
            const id = await actor.addAnime(
              a.title,
              a.description,
              a.coverImageUrl,
              a.genres,
              a.languages,
              a.releaseYear,
              a.status,
              a.isFeatured,
            );
            for (let i = 1; i <= 3; i++) {
              await actor.addEpisode(
                id,
                1n,
                BigInt(i),
                `Episode ${i}`,
                "https://www.youtube.com/embed/dQw4w9WgXcQ",
                "",
                `https://picsum.photos/seed/ep${i}/320/180`,
                "24 min",
                "2024-01-01",
              );
            }
          }
        }
        const [f, p, al] = await Promise.all([
          actor.getFeaturedAnime(),
          actor.getPopularAnime(),
          actor.getAllAnime(),
        ]);
        setFeatured(f);
        setPopular(p);
        setLatest(al.slice(-8).reverse());
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [actor]);

  useEffect(() => {
    if (featured.length === 0) return;
    const t = setInterval(
      () => setHeroIndex((i) => (i + 1) % featured.length),
      5000,
    );
    return () => clearInterval(t);
  }, [featured]);

  const hero = featured[heroIndex];

  return (
    <div>
      {/* Hero Section */}
      <section
        data-ocid="home.featured.section"
        className="relative h-[75vh] min-h-[500px] overflow-hidden"
      >
        {loading || !hero ? (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: "#12121a" }}
          >
            <div className="text-gray-400 text-lg">Loading...</div>
          </div>
        ) : (
          <>
            <img
              src={hero.coverImageUrl}
              alt={hero.title}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: "blur(2px) brightness(0.5)" }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(10,10,15,0.95) 40%, transparent 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(10,10,15,1) 0%, transparent 50%)",
              }}
            />
            <div className="relative h-full flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-xl">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {hero.genres.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="text-xs px-2 py-1 rounded"
                        style={{
                          background: "rgba(139,92,246,0.3)",
                          color: "#c4b5fd",
                        }}
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3">
                    {hero.title}
                  </h1>
                  <p className="text-gray-300 text-base mb-4 line-clamp-3">
                    {hero.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {hero.languages.map((lang) => (
                      <span
                        key={lang}
                        className="text-xs px-2 py-1 rounded-full"
                        style={
                          lang === "Hindi"
                            ? {
                                background: "rgba(244,63,94,0.2)",
                                color: "#fb7185",
                              }
                            : {
                                background: "rgba(59,130,246,0.2)",
                                color: "#60a5fa",
                              }
                        }
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => navigate({ page: "anime", id: hero.id })}
                      className="px-6 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
                      style={{
                        background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                      }}
                    >
                      ▶ Watch Now
                    </button>
                    <button
                      onClick={() => navigate({ page: "browse" })}
                      className="px-6 py-3 rounded-xl font-semibold border transition-all hover:bg-white/5"
                      style={{
                        borderColor: "rgba(255,255,255,0.2)",
                        color: "white",
                      }}
                    >
                      Browse All
                    </button>
                  </div>
                </div>
                {/* Carousel dots */}
                <div className="flex gap-2 mt-8">
                  {featured.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHeroIndex(i)}
                      className="h-1.5 rounded-full transition-all"
                      style={{
                        width: i === heroIndex ? "24px" : "8px",
                        backgroundColor:
                          i === heroIndex ? "#8b5cf6" : "rgba(255,255,255,0.3)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Popular Section */}
      <section
        data-ocid="home.popular.section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <h2 className="text-2xl font-bold text-white mb-6">Popular Anime</h2>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 w-40 aspect-[2/3] rounded-xl"
                  style={{
                    backgroundColor: "#12121a",
                    animation: "pulse 2s infinite",
                  }}
                />
              ))
            : popular.map((anime) => (
                <div key={String(anime.id)} className="flex-shrink-0 w-40">
                  <AnimeCard
                    anime={anime}
                    onClick={() => navigate({ page: "anime", id: anime.id })}
                  />
                </div>
              ))}
        </div>
      </section>

      {/* Latest Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-white mb-6">Latest Additions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[2/3] rounded-xl"
                  style={{ backgroundColor: "#12121a" }}
                />
              ))
            : latest.map((anime) => (
                <AnimeCard
                  key={String(anime.id)}
                  anime={anime}
                  onClick={() => navigate({ page: "anime", id: anime.id })}
                />
              ))}
        </div>
      </section>
    </div>
  );
}
