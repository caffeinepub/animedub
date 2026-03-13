import type { Identity } from "@icp-sdk/core/agent";
import { useEffect, useState } from "react";
import type { NavigateFn } from "../App";
import type { backendInterface } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavbarProps {
  navigate: NavigateFn;
  currentPage: string;
  identity: Identity | undefined;
  actor: backendInterface | null;
}

export default function Navbar({ navigate, currentPage, actor }: NavbarProps) {
  const { identity, login, clear } = useInternetIdentity();
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (actor && identity) {
      actor
        .isCallerAdmin()
        .then(setIsAdmin)
        .catch(() => setIsAdmin(false));
    } else {
      setIsAdmin(false);
    }
  }, [actor, identity]);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        backgroundColor: "rgba(10,10,15,0.95)",
        backdropFilter: "blur(10px)",
        borderColor: "rgba(255,255,255,0.08)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate({ page: "home" })}
            className="flex items-center gap-2 font-bold text-xl"
          >
            <span style={{ color: "#8b5cf6" }}>▶</span>
            <span
              style={{
                background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              AnimeDub
            </span>
          </button>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <button
              data-ocid="nav.home.link"
              onClick={() => navigate({ page: "home" })}
              className={`text-sm font-medium transition-colors hover:text-violet-400 ${currentPage === "home" ? "text-violet-400" : "text-gray-300"}`}
            >
              Home
            </button>
            <button
              data-ocid="nav.browse.link"
              onClick={() => navigate({ page: "browse" })}
              className={`text-sm font-medium transition-colors hover:text-violet-400 ${currentPage === "browse" ? "text-violet-400" : "text-gray-300"}`}
            >
              Browse
            </button>
            {isAdmin && (
              <button
                data-ocid="nav.admin.link"
                onClick={() => navigate({ page: "admin" })}
                className={`text-sm font-medium transition-colors hover:text-violet-400 ${currentPage === "admin" ? "text-violet-400" : "text-gray-300"}`}
              >
                Admin
              </button>
            )}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {identity ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:block text-xs text-gray-400">
                  {identity.getPrincipal().toString().slice(0, 8)}...
                </span>
                <button
                  onClick={clear}
                  className="text-sm px-3 py-1.5 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:border-white/20 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                data-ocid="nav.login.button"
                onClick={login}
                className="text-sm px-4 py-2 rounded-lg font-medium transition-all hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                }}
              >
                Login
              </button>
            )}
            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-3">
            <button
              data-ocid="nav.home.link"
              onClick={() => {
                navigate({ page: "home" });
                setMenuOpen(false);
              }}
              className="text-left text-gray-300 hover:text-white px-2 py-1"
            >
              Home
            </button>
            <button
              data-ocid="nav.browse.link"
              onClick={() => {
                navigate({ page: "browse" });
                setMenuOpen(false);
              }}
              className="text-left text-gray-300 hover:text-white px-2 py-1"
            >
              Browse
            </button>
            {isAdmin && (
              <button
                data-ocid="nav.admin.link"
                onClick={() => {
                  navigate({ page: "admin" });
                  setMenuOpen(false);
                }}
                className="text-left text-gray-300 hover:text-white px-2 py-1"
              >
                Admin
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
