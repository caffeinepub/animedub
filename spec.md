# AnimeDub - Hindi Dubbed Anime Streaming Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Home page with featured anime carousel and popular/trending listings
- Browse page with search by title, genre, and language filters
- Multi-language filter: Hindi, English, Tamil, Telugu, and other dubbed languages
- Anime detail page showing synopsis, genres, language badges, and episode list
- Video player page with embedded player (user-supplied video URL), episode nav, and download button
- Admin panel (role-based) to manage anime titles, episodes, and video links
- Full CRUD for anime: title, description, cover image URL, genres, languages, release year, status
- Full CRUD for episodes: title, episode number, season, video URL, download URL, thumbnail
- Authorization with admin role gating the management panel

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Select `authorization` component for admin role gating
2. Generate Motoko backend with:
   - Anime store: CRUD for anime titles with metadata
   - Episode store: CRUD for episodes linked to anime
   - Query functions: list all, search by title/genre/language, get featured/popular
   - Admin functions: add/update/delete anime and episodes
3. Build frontend:
   - Dark-themed layout with nav bar
   - Home page: hero featured section + popular grid
   - Browse page: search input + language/genre filter chips + results grid
   - Anime detail page: cover, info, episode list
   - Watch page: video player (iframe/video tag), episode info, download button
   - Admin panel: tabbed interface to manage anime and episodes
