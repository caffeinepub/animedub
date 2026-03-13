import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Anime = {
    id : Nat;
    title : Text;
    description : Text;
    coverImageUrl : Text;
    genres : [Text];
    languages : [Text];
    releaseYear : Nat;
    status : { #ongoing; #completed };
    isFeatured : Bool;
    viewCount : Nat;
  };

  type Episode = {
    id : Nat;
    animeId : Nat;
    seasonNumber : Nat;
    episodeNumber : Nat;
    title : Text;
    videoUrl : Text;
    downloadUrl : Text;
    thumbnailUrl : Text;
    duration : Text;
    releaseDate : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  module Anime {
    public func compareByViewCount(anime1 : Anime, anime2 : Anime) : Order.Order {
      Nat.compare(anime2.viewCount, anime1.viewCount);
    };
  };

  // State
  var nextAnimeId = 1;
  var nextEpisodeId = 1;

  let animeMap = Map.empty<Nat, Anime>();
  let episodeMap = Map.empty<Nat, Episode>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Anime Management
  public shared ({ caller }) func addAnime(title : Text, description : Text, coverImageUrl : Text, genres : [Text], languages : [Text], releaseYear : Nat, status : { #ongoing; #completed }, isFeatured : Bool) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add anime");
    };
    let id = nextAnimeId;
    let anime : Anime = {
      id;
      title;
      description;
      coverImageUrl;
      genres;
      languages;
      releaseYear;
      status;
      isFeatured;
      viewCount = 0;
    };
    animeMap.add(id, anime);
    nextAnimeId += 1;
    id;
  };

  public shared ({ caller }) func updateAnime(id : Nat, title : Text, description : Text, coverImageUrl : Text, genres : [Text], languages : [Text], releaseYear : Nat, status : { #ongoing; #completed }, isFeatured : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update anime");
    };
    switch (animeMap.get(id)) {
      case (null) { Runtime.trap("Anime not found") };
      case (?existing) {
        let updated : Anime = {
          id;
          title;
          description;
          coverImageUrl;
          genres;
          languages;
          releaseYear;
          status;
          isFeatured;
          viewCount = existing.viewCount;
        };
        animeMap.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteAnime(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete anime");
    };
    if (not animeMap.containsKey(id)) {
      Runtime.trap("Anime not found");
    };
    animeMap.remove(id);
  };

  public query ({ caller }) func getAllAnime() : async [Anime] {
    animeMap.values().toArray();
  };

  public query ({ caller }) func getAnimeById(id : Nat) : async Anime {
    switch (animeMap.get(id)) {
      case (null) { Runtime.trap("Anime not found") };
      case (?anime) { anime };
    };
  };

  public query ({ caller }) func searchAnime(keyword : Text, genre : ?Text, language : ?Text) : async [Anime] {
    animeMap.values().toArray().filter(
      func(anime) {
        let titleMatch = anime.title.toLower().contains(#text(keyword.toLower()));
        let genreMatch = switch (genre) {
          case (null) { true };
          case (?g) {
            anime.genres.any(
              func(genre) { genre.toLower().contains(#text(g.toLower())) }
            );
          };
        };
        let languageMatch = switch (language) {
          case (null) { true };
          case (?l) {
            anime.languages.any(
              func(lang) { lang.toLower().contains(#text(l.toLower())) }
            );
          };
        };
        titleMatch and genreMatch and languageMatch;
      }
    );
  };

  public query ({ caller }) func getFeaturedAnime() : async [Anime] {
    animeMap.toArray().filter(
      func((_, anime)) { anime.isFeatured }
    ).map(func((_, anime)) { anime });
  };

  public shared ({ caller }) func incrementViewCount(id : Nat) : async () {
    switch (animeMap.get(id)) {
      case (null) { Runtime.trap("Anime not found") };
      case (?anime) {
        let updated : Anime = {
          id = anime.id;
          title = anime.title;
          description = anime.description;
          coverImageUrl = anime.coverImageUrl;
          genres = anime.genres;
          languages = anime.languages;
          releaseYear = anime.releaseYear;
          status = anime.status;
          isFeatured = anime.isFeatured;
          viewCount = anime.viewCount + 1;
        };
        animeMap.add(id, updated);
      };
    };
  };

  public query ({ caller }) func getPopularAnime() : async [Anime] {
    animeMap.values().toArray().sort(Anime.compareByViewCount);
  };

  // Episode Management
  public shared ({ caller }) func addEpisode(animeId : Nat, seasonNumber : Nat, episodeNumber : Nat, title : Text, videoUrl : Text, downloadUrl : Text, thumbnailUrl : Text, duration : Text, releaseDate : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add episodes");
    };
    if (not animeMap.containsKey(animeId)) {
      Runtime.trap("Anime not found");
    };
    let id = nextEpisodeId;
    let episode : Episode = {
      id;
      animeId;
      seasonNumber;
      episodeNumber;
      title;
      videoUrl;
      downloadUrl;
      thumbnailUrl;
      duration;
      releaseDate;
    };
    episodeMap.add(id, episode);
    nextEpisodeId += 1;
    id;
  };

  public shared ({ caller }) func updateEpisode(id : Nat, animeId : Nat, seasonNumber : Nat, episodeNumber : Nat, title : Text, videoUrl : Text, downloadUrl : Text, thumbnailUrl : Text, duration : Text, releaseDate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update episodes");
    };
    if (not animeMap.containsKey(animeId)) {
      Runtime.trap("Anime not found");
    };
    switch (episodeMap.get(id)) {
      case (null) { Runtime.trap("Episode not found") };
      case (?_) {
        let updated : Episode = {
          id;
          animeId;
          seasonNumber;
          episodeNumber;
          title;
          videoUrl;
          downloadUrl;
          thumbnailUrl;
          duration;
          releaseDate;
        };
        episodeMap.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteEpisode(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete episodes");
    };
    if (not episodeMap.containsKey(id)) {
      Runtime.trap("Episode not found");
    };
    episodeMap.remove(id);
  };

  public query ({ caller }) func getEpisodesByAnimeId(animeId : Nat) : async [Episode] {
    episodeMap.values().toArray().filter(
      func(episode) { episode.animeId == animeId }
    );
  };

  public query ({ caller }) func getEpisodeById(id : Nat) : async Episode {
    switch (episodeMap.get(id)) {
      case (null) { Runtime.trap("Episode not found") };
      case (?episode) { episode };
    };
  };
};
