import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import { Toaster } from "./components/ui/sonner";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AdminPage from "./pages/AdminPage";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import BrowsePage from "./pages/BrowsePage";
import HomePage from "./pages/HomePage";
import WatchPage from "./pages/WatchPage";

export type Route =
  | { page: "home" }
  | { page: "browse" }
  | { page: "anime"; id: bigint }
  | { page: "watch"; animeId: bigint; episodeId: bigint }
  | { page: "admin" };

export type NavigateFn = (route: Route) => void;

export default function App() {
  const [route, setRoute] = useState<Route>({ page: "home" });
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  const navigate: NavigateFn = useCallback((r: Route) => {
    setRoute(r);
    window.scrollTo(0, 0);
  }, []);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "#0a0a0f", color: "white" }}
    >
      <Navbar
        navigate={navigate}
        currentPage={route.page}
        identity={identity}
        actor={actor}
      />
      <main className="pt-16">
        {route.page === "home" && (
          <HomePage navigate={navigate} actor={actor} />
        )}
        {route.page === "browse" && (
          <BrowsePage navigate={navigate} actor={actor} />
        )}
        {route.page === "anime" && (
          <AnimeDetailPage
            navigate={navigate}
            actor={actor}
            animeId={route.id}
          />
        )}
        {route.page === "watch" && (
          <WatchPage
            navigate={navigate}
            actor={actor}
            animeId={route.animeId}
            episodeId={route.episodeId}
          />
        )}
        {route.page === "admin" && (
          <AdminPage navigate={navigate} actor={actor} identity={identity} />
        )}
      </main>
      <Toaster />
    </div>
  );
}
