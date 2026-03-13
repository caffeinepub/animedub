import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Anime {
    id: bigint;
    status: Variant_completed_ongoing;
    coverImageUrl: string;
    title: string;
    languages: Array<string>;
    description: string;
    viewCount: bigint;
    isFeatured: boolean;
    genres: Array<string>;
    releaseYear: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Episode {
    id: bigint;
    title: string;
    duration: string;
    thumbnailUrl: string;
    downloadUrl: string;
    animeId: bigint;
    seasonNumber: bigint;
    episodeNumber: bigint;
    videoUrl: string;
    releaseDate: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_completed_ongoing {
    completed = "completed",
    ongoing = "ongoing"
}
export interface backendInterface {
    addAnime(title: string, description: string, coverImageUrl: string, genres: Array<string>, languages: Array<string>, releaseYear: bigint, status: Variant_completed_ongoing, isFeatured: boolean): Promise<bigint>;
    addEpisode(animeId: bigint, seasonNumber: bigint, episodeNumber: bigint, title: string, videoUrl: string, downloadUrl: string, thumbnailUrl: string, duration: string, releaseDate: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteAnime(id: bigint): Promise<void>;
    deleteEpisode(id: bigint): Promise<void>;
    getAllAnime(): Promise<Array<Anime>>;
    getAnimeById(id: bigint): Promise<Anime>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEpisodeById(id: bigint): Promise<Episode>;
    getEpisodesByAnimeId(animeId: bigint): Promise<Array<Episode>>;
    getFeaturedAnime(): Promise<Array<Anime>>;
    getPopularAnime(): Promise<Array<Anime>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    incrementViewCount(id: bigint): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchAnime(keyword: string, genre: string | null, language: string | null): Promise<Array<Anime>>;
    updateAnime(id: bigint, title: string, description: string, coverImageUrl: string, genres: Array<string>, languages: Array<string>, releaseYear: bigint, status: Variant_completed_ongoing, isFeatured: boolean): Promise<void>;
    updateEpisode(id: bigint, animeId: bigint, seasonNumber: bigint, episodeNumber: bigint, title: string, videoUrl: string, downloadUrl: string, thumbnailUrl: string, duration: string, releaseDate: string): Promise<void>;
}
