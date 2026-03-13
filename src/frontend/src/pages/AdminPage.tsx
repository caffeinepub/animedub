import type { Identity } from "@icp-sdk/core/agent";
import { useCallback, useEffect, useState } from "react";
import type { NavigateFn } from "../App";
import type { Anime, Episode } from "../backend";
import { Variant_completed_ongoing } from "../backend";
import type { backendInterface } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface Props {
  navigate: NavigateFn;
  actor: backendInterface | null;
  identity: Identity | undefined;
}

const LANG_OPTIONS = [
  "Hindi",
  "English",
  "Tamil",
  "Telugu",
  "Japanese",
  "Other",
];

interface AnimeForm {
  title: string;
  description: string;
  coverImageUrl: string;
  genres: string;
  languages: string[];
  releaseYear: string;
  status: Variant_completed_ongoing;
  isFeatured: boolean;
}

const defaultAnimeForm = (): AnimeForm => ({
  title: "",
  description: "",
  coverImageUrl: "",
  genres: "",
  languages: ["Hindi"],
  releaseYear: "2024",
  status: Variant_completed_ongoing.ongoing,
  isFeatured: false,
});

interface EpisodeForm {
  animeId: string;
  seasonNumber: string;
  episodeNumber: string;
  title: string;
  videoUrl: string;
  downloadUrl: string;
  thumbnailUrl: string;
  duration: string;
  releaseDate: string;
}

const defaultEpForm = (animeId = ""): EpisodeForm => ({
  animeId,
  seasonNumber: "1",
  episodeNumber: "1",
  title: "",
  videoUrl: "",
  downloadUrl: "",
  thumbnailUrl: "",
  duration: "24 min",
  releaseDate: "2024-01-01",
});

export default function AdminPage({ actor, identity }: Props) {
  const { login } = useInternetIdentity();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"anime" | "episodes">("anime");

  // Anime state
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [animeDialogOpen, setAnimeDialogOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null);
  const [animeForm, setAnimeForm] = useState<AnimeForm>(defaultAnimeForm());
  const [animeLoading, setAnimeLoading] = useState(false);

  // Episode state
  const [selectedAnimeId, setSelectedAnimeId] = useState<string>("");
  const [episodeList, setEpisodeList] = useState<Episode[]>([]);
  const [epDialogOpen, setEpDialogOpen] = useState(false);
  const [editingEp, setEditingEp] = useState<Episode | null>(null);
  const [epForm, setEpForm] = useState<EpisodeForm>(defaultEpForm());
  const [epLoading, setEpLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: "anime" | "episode";
    id: bigint;
  } | null>(null);

  useEffect(() => {
    if (!actor) {
      setIsAdmin(null);
      return;
    }
    if (!identity) {
      setIsAdmin(false);
      return;
    }
    actor
      .isCallerAdmin()
      .then(setIsAdmin)
      .catch(() => setIsAdmin(false));
  }, [actor, identity]);

  const loadAnime = useCallback(async () => {
    if (!actor) return;
    const list = await actor.getAllAnime();
    setAnimeList(list);
  }, [actor]);

  useEffect(() => {
    if (isAdmin) loadAnime();
  }, [isAdmin, loadAnime]);

  const loadEpisodes = useCallback(
    async (aid: string) => {
      if (!actor || !aid) return;
      const eps = await actor.getEpisodesByAnimeId(BigInt(aid));
      setEpisodeList(
        eps.sort((a, b) => Number(a.episodeNumber) - Number(b.episodeNumber)),
      );
    },
    [actor],
  );

  useEffect(() => {
    if (selectedAnimeId) loadEpisodes(selectedAnimeId);
  }, [selectedAnimeId, loadEpisodes]);

  const openAddAnime = () => {
    setEditingAnime(null);
    setAnimeForm(defaultAnimeForm());
    setAnimeDialogOpen(true);
  };

  const openEditAnime = (a: Anime) => {
    setEditingAnime(a);
    setAnimeForm({
      title: a.title,
      description: a.description,
      coverImageUrl: a.coverImageUrl,
      genres: a.genres.join(", "),
      languages: [...a.languages],
      releaseYear: String(Number(a.releaseYear)),
      status: a.status as Variant_completed_ongoing,
      isFeatured: a.isFeatured,
    });
    setAnimeDialogOpen(true);
  };

  const submitAnime = async () => {
    if (!actor) return;
    setAnimeLoading(true);
    try {
      const genres = animeForm.genres
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const year = BigInt(Number.parseInt(animeForm.releaseYear) || 2024);
      if (editingAnime) {
        await actor.updateAnime(
          editingAnime.id,
          animeForm.title,
          animeForm.description,
          animeForm.coverImageUrl,
          genres,
          animeForm.languages,
          year,
          animeForm.status,
          animeForm.isFeatured,
        );
      } else {
        await actor.addAnime(
          animeForm.title,
          animeForm.description,
          animeForm.coverImageUrl,
          genres,
          animeForm.languages,
          year,
          animeForm.status,
          animeForm.isFeatured,
        );
      }
      setAnimeDialogOpen(false);
      await loadAnime();
    } finally {
      setAnimeLoading(false);
    }
  };

  const deleteAnime = async (id: bigint) => {
    if (!actor) return;
    await actor.deleteAnime(id);
    setDeleteConfirm(null);
    await loadAnime();
  };

  const openAddEp = () => {
    setEditingEp(null);
    setEpForm(defaultEpForm(selectedAnimeId));
    setEpDialogOpen(true);
  };

  const openEditEp = (ep: Episode) => {
    setEditingEp(ep);
    setEpForm({
      animeId: String(ep.animeId),
      seasonNumber: String(ep.seasonNumber),
      episodeNumber: String(ep.episodeNumber),
      title: ep.title,
      videoUrl: ep.videoUrl,
      downloadUrl: ep.downloadUrl,
      thumbnailUrl: ep.thumbnailUrl,
      duration: ep.duration,
      releaseDate: ep.releaseDate,
    });
    setEpDialogOpen(true);
  };

  const submitEp = async () => {
    if (!actor) return;
    setEpLoading(true);
    try {
      const aid = BigInt(epForm.animeId || selectedAnimeId);
      const sn = BigInt(Number.parseInt(epForm.seasonNumber) || 1);
      const en = BigInt(Number.parseInt(epForm.episodeNumber) || 1);
      if (editingEp) {
        await actor.updateEpisode(
          editingEp.id,
          aid,
          sn,
          en,
          epForm.title,
          epForm.videoUrl,
          epForm.downloadUrl,
          epForm.thumbnailUrl,
          epForm.duration,
          epForm.releaseDate,
        );
      } else {
        await actor.addEpisode(
          aid,
          sn,
          en,
          epForm.title,
          epForm.videoUrl,
          epForm.downloadUrl,
          epForm.thumbnailUrl,
          epForm.duration,
          epForm.releaseDate,
        );
      }
      setEpDialogOpen(false);
      await loadEpisodes(selectedAnimeId);
    } finally {
      setEpLoading(false);
    }
  };

  const deleteEp = async (id: bigint) => {
    if (!actor) return;
    await actor.deleteEpisode(id);
    setDeleteConfirm(null);
    await loadEpisodes(selectedAnimeId);
  };

  const toggleLang = (lang: string) => {
    setAnimeForm((f) => ({
      ...f,
      languages: f.languages.includes(lang)
        ? f.languages.filter((l) => l !== lang)
        : [...f.languages, lang],
    }));
  };

  // Auth checks
  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="text-5xl">🔒</div>
        <h2 className="text-xl font-semibold text-white">Login Required</h2>
        <p className="text-gray-400">Please login to access the admin panel.</p>
        <button
          onClick={login}
          className="px-6 py-3 rounded-xl font-medium text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed, #9333ea)" }}
        >
          Login with Internet Identity
        </button>
      </div>
    );
  }

  if (isAdmin === null) {
    return (
      <div className="flex items-center justify-center h-[60vh] text-gray-400">
        Checking permissions...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <div className="text-5xl">🚫</div>
        <h2 className="text-xl font-semibold text-white">Access Denied</h2>
        <p className="text-gray-400">You do not have admin privileges.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Admin Panel</h1>

      {/* Tabs */}
      <div
        className="flex gap-2 mb-8 border-b"
        style={{ borderColor: "rgba(255,255,255,0.1)" }}
      >
        <button
          data-ocid="admin.anime.tab"
          onClick={() => setTab("anime")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            tab === "anime"
              ? "text-violet-400"
              : "text-gray-400 border-transparent"
          }`}
          style={tab === "anime" ? { borderBottomColor: "#8b5cf6" } : {}}
        >
          Anime Titles
        </button>
        <button
          data-ocid="admin.episodes.tab"
          onClick={() => setTab("episodes")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            tab === "episodes"
              ? "text-violet-400"
              : "text-gray-400 border-transparent"
          }`}
          style={tab === "episodes" ? { borderBottomColor: "#8b5cf6" } : {}}
        >
          Episodes
        </button>
      </div>

      {/* Anime Tab */}
      {tab === "anime" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">
              All Anime ({animeList.length})
            </h2>
            <button
              data-ocid="admin.add_anime.button"
              onClick={openAddAnime}
              className="px-4 py-2 rounded-xl font-medium text-white text-sm"
              style={{
                background: "linear-gradient(135deg, #7c3aed, #9333ea)",
              }}
            >
              + Add Anime
            </button>
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr
                  style={{
                    backgroundColor: "#12121a",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">
                    Title
                  </th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium hidden sm:table-cell">
                    Languages
                  </th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium hidden md:table-cell">
                    Year
                  </th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium hidden md:table-cell">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {animeList.map((a, idx) => (
                  <tr
                    key={String(a.id)}
                    data-ocid={`admin.anime.item.${idx + 1}`}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                    className="hover:bg-white/5"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={a.coverImageUrl}
                          alt={a.title}
                          className="w-10 h-14 object-cover rounded"
                        />
                        <div>
                          <div className="font-medium text-white">
                            {a.title}
                          </div>
                          {a.isFeatured && (
                            <span className="text-xs text-violet-400">
                              ⭐ Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {a.languages.slice(0, 3).map((l) => (
                          <span
                            key={l}
                            className="text-xs px-1.5 py-0.5 rounded"
                            style={{
                              background: "rgba(139,92,246,0.2)",
                              color: "#c4b5fd",
                            }}
                          >
                            {l}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400 hidden md:table-cell">
                      {Number(a.releaseYear)}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span
                        style={
                          a.status === "ongoing"
                            ? { color: "#4ade80" }
                            : { color: "#9ca3af" }
                        }
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          data-ocid={`admin.anime.edit.button.${idx + 1}`}
                          onClick={() => openEditAnime(a)}
                          className="text-xs px-3 py-1.5 rounded-lg transition-colors hover:bg-white/10 text-gray-300"
                        >
                          Edit
                        </button>
                        <button
                          data-ocid={`admin.anime.delete.button.${idx + 1}`}
                          onClick={() =>
                            setDeleteConfirm({ type: "anime", id: a.id })
                          }
                          className="text-xs px-3 py-1.5 rounded-lg transition-colors text-red-400 hover:bg-red-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Episodes Tab */}
      {tab === "episodes" && (
        <div>
          <div className="flex flex-col sm:flex-row gap-4 mb-4 items-start sm:items-center justify-between">
            <select
              data-ocid="admin.episode.select"
              value={selectedAnimeId}
              onChange={(e) => setSelectedAnimeId(e.target.value)}
              className="px-3 py-2 rounded-xl text-white text-sm outline-none"
              style={{
                backgroundColor: "#1a1a2e",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <option value="">Select an anime...</option>
              {animeList.map((a) => (
                <option key={String(a.id)} value={String(a.id)}>
                  {a.title}
                </option>
              ))}
            </select>
            {selectedAnimeId && (
              <button
                data-ocid="admin.add_episode.button"
                onClick={openAddEp}
                className="px-4 py-2 rounded-xl font-medium text-white text-sm"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                }}
              >
                + Add Episode
              </button>
            )}
          </div>
          {selectedAnimeId && (
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.08)" }}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr
                    style={{
                      backgroundColor: "#12121a",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">
                      Ep
                    </th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">
                      Title
                    </th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium hidden sm:table-cell">
                      Duration
                    </th>
                    <th className="text-right px-4 py-3 text-gray-400 font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {episodeList.map((ep, idx) => (
                    <tr
                      key={String(ep.id)}
                      data-ocid={`admin.episode.item.${idx + 1}`}
                      style={{
                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                      }}
                      className="hover:bg-white/5"
                    >
                      <td className="px-4 py-3 text-gray-400">
                        S{Number(ep.seasonNumber)}E{Number(ep.episodeNumber)}
                      </td>
                      <td className="px-4 py-3 text-white">{ep.title}</td>
                      <td className="px-4 py-3 text-gray-400 hidden sm:table-cell">
                        {ep.duration}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            data-ocid={`admin.episode.edit.button.${idx + 1}`}
                            onClick={() => openEditEp(ep)}
                            className="text-xs px-3 py-1.5 rounded-lg text-gray-300 hover:bg-white/10"
                          >
                            Edit
                          </button>
                          <button
                            data-ocid={`admin.episode.delete.button.${idx + 1}`}
                            onClick={() =>
                              setDeleteConfirm({ type: "episode", id: ep.id })
                            }
                            className="text-xs px-3 py-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {episodeList.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        No episodes yet. Add one above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Anime Dialog */}
      {animeDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
        >
          <div
            data-ocid="admin.add_anime.dialog"
            className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: "#1a1a2e",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2 className="text-lg font-bold text-white mb-4">
              {editingAnime ? "Edit Anime" : "Add Anime"}
            </h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Title *
                </label>
                <input
                  value={animeForm.title}
                  onChange={(e) =>
                    setAnimeForm((f) => ({ ...f, title: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Description
                </label>
                <textarea
                  value={animeForm.description}
                  onChange={(e) =>
                    setAnimeForm((f) => ({
                      ...f,
                      description: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none resize-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Cover Image URL
                </label>
                <input
                  value={animeForm.coverImageUrl}
                  onChange={(e) =>
                    setAnimeForm((f) => ({
                      ...f,
                      coverImageUrl: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Genres (comma-separated)
                </label>
                <input
                  value={animeForm.genres}
                  onChange={(e) =>
                    setAnimeForm((f) => ({ ...f, genres: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  placeholder="Action, Adventure, Romance"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">
                  Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {LANG_OPTIONS.map((l) => (
                    <label
                      key={l}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={animeForm.languages.includes(l)}
                        onChange={() => toggleLang(l)}
                        className="w-3.5 h-3.5 accent-violet-500"
                      />
                      <span className="text-sm text-gray-300">{l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Release Year
                  </label>
                  <input
                    type="number"
                    value={animeForm.releaseYear}
                    onChange={(e) =>
                      setAnimeForm((f) => ({
                        ...f,
                        releaseYear: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Status
                  </label>
                  <select
                    value={animeForm.status}
                    onChange={(e) =>
                      setAnimeForm((f) => ({
                        ...f,
                        status: e.target.value as Variant_completed_ongoing,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <option value={Variant_completed_ongoing.ongoing}>
                      Ongoing
                    </option>
                    <option value={Variant_completed_ongoing.completed}>
                      Completed
                    </option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={animeForm.isFeatured}
                  onChange={(e) =>
                    setAnimeForm((f) => ({
                      ...f,
                      isFeatured: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-violet-500"
                />
                <span className="text-sm text-gray-300">
                  Featured on homepage
                </span>
              </label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setAnimeDialogOpen(false)}
                className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                data-ocid="admin.anime.form.submit_button"
                onClick={submitAnime}
                disabled={animeLoading}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                }}
              >
                {animeLoading
                  ? "Saving..."
                  : editingAnime
                    ? "Update"
                    : "Add Anime"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Episode Dialog */}
      {epDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
        >
          <div
            className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: "#1a1a2e",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2 className="text-lg font-bold text-white mb-4">
              {editingEp ? "Edit Episode" : "Add Episode"}
            </h2>
            <div className="flex flex-col gap-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Season #
                  </label>
                  <input
                    type="number"
                    value={epForm.seasonNumber}
                    onChange={(e) =>
                      setEpForm((f) => ({
                        ...f,
                        seasonNumber: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Episode #
                  </label>
                  <input
                    type="number"
                    value={epForm.episodeNumber}
                    onChange={(e) =>
                      setEpForm((f) => ({
                        ...f,
                        episodeNumber: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Title *
                </label>
                <input
                  value={epForm.title}
                  onChange={(e) =>
                    setEpForm((f) => ({ ...f, title: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Video URL
                </label>
                <input
                  value={epForm.videoUrl}
                  onChange={(e) =>
                    setEpForm((f) => ({ ...f, videoUrl: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  placeholder="https://youtube.com/embed/... or direct video URL"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Download URL
                </label>
                <input
                  value={epForm.downloadUrl}
                  onChange={(e) =>
                    setEpForm((f) => ({ ...f, downloadUrl: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">
                  Thumbnail URL
                </label>
                <input
                  value={epForm.thumbnailUrl}
                  onChange={(e) =>
                    setEpForm((f) => ({ ...f, thumbnailUrl: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                  style={{
                    backgroundColor: "#0d0d16",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Duration
                  </label>
                  <input
                    value={epForm.duration}
                    onChange={(e) =>
                      setEpForm((f) => ({ ...f, duration: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                    placeholder="24 min"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Release Date
                  </label>
                  <input
                    type="date"
                    value={epForm.releaseDate}
                    onChange={(e) =>
                      setEpForm((f) => ({ ...f, releaseDate: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      backgroundColor: "#0d0d16",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setEpDialogOpen(false)}
                className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={submitEp}
                disabled={epLoading}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                }}
              >
                {epLoading ? "Saving..." : editingEp ? "Update" : "Add Episode"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{
              backgroundColor: "#1a1a2e",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2 className="text-lg font-bold text-white mb-2">
              Confirm Delete
            </h2>
            <p className="text-gray-400 text-sm mb-6">
              Are you sure you want to delete this {deleteConfirm.type}? This
              cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  deleteConfirm.type === "anime"
                    ? deleteAnime(deleteConfirm.id)
                    : deleteEp(deleteConfirm.id)
                }
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
