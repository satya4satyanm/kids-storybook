# Backend & Frontend Wiring Summary

This document summarizes the newly added wiring between the React frontend and the PHP backend APIs.

## Base Architecture

* Frontend service layer lives in `src/services/`.
* A generic fetch wrapper (`apiClient.js`) centralizes:
  * Base URL resolution (`REACT_APP_API_BASE` or `/api`)
  * Auth token injection from `localStorage.authToken`
  * JSON parsing & error normalization.
* Context (`ProjectContext`) now orchestrates project/story/asset state backed by remote endpoints with offline fallbacks.

## Implemented Service Modules

| Module | File | Responsibilities |
|--------|------|------------------|
| API Client | `apiClient.js` | Unified fetch wrapper, token management |
| Auth | `auth.js` | register, login, verify, logout |
| Projects | `projects.js` | list, get, create, update, delete |
| Stories | `stories.js` | list (by project), get, create, update, delete |
| Assets | `assets.js` | list (by project), get, upload (multipart), delete |
| AI Proxy | `aiBackend.js` | generate story ideas, extract concepts, generate images via backend `/ai/*` |

## Backend Endpoint Mapping

| Frontend Function | HTTP | Endpoint | Notes |
|-------------------|------|----------|-------|
| register | POST | `/auth/register` | returns `{id}` |
| login | POST | `/auth/login` | returns `{ user, token, expiresAt }` |
| verify | POST | `/auth/verify` | validates token |
| listProjects | GET | `/projects` | includes aggregated counts |
| getProject | GET | `/projects/:id` | includes nested stories |
| createProject | POST | `/projects` | returns `{id}` only |
| updateProjectRemote | PUT | `/projects/:id` | partial update |
| deleteProjectRemote | DELETE | `/projects/:id` | hard delete |
| listStories | GET | `/stories?projectId=..` | project scoped |
| getStory | GET | `/stories/:id` | includes concepts & images |
| createStory | POST | `/stories` | returns `{id}` |
| updateStoryRemote | PUT | `/stories/:id` | handles story + concepts + images |
| deleteStoryRemote | DELETE | `/stories/:id` | cascade delete |
| listAssets | GET | `/assets?projectId=..` | returns asset metadata |
| getAsset | GET | `/assets/:id` | includes metadata |
| uploadAsset | POST | `/assets/upload` | multipart form-data |
| deleteAssetRemote | DELETE | `/assets/:id` | file + db removal |
| generateStoryIdeasBackend | POST | `/ai/generate-story` | array of ideas |
| extractConceptsBackend | POST | `/ai/extract-concepts` | structured concepts |
| generateImagesBackend | POST | `/ai/generate-images` | image objects |

## ProjectContext Changes

* Replaced local-only model with hybrid sync strategy.
* Fallback: if backend unreachable, cached data (localStorage) remains functional.
* Exposed `ai` object so components (e.g., `StoryCreator`) consume backend AI seamlessly.
* Maintains original method names to minimize component churn.

## Components Updated

* `StoryCreator.js`: now uses `context.ai.*` functions with fallback.
* `AiStorySuggestions.js`: switched to context AI proxy.
* `ProjectDashboard.js`: adjusted to backend field names (`story_count`, `asset_count`, `updated_at`).

## Offline Behavior

* Create/update operations optimistically mutate state; backend failures log a warning and mark items with `offline: true` when applicable.
* Pending sync logic (e.g., replay queue) can be added later.

## Testing

* Added Jest test: `src/services/__tests__/apiClient.test.js` for basic success & error paths.
  * Run with `npm test` (react-scripts).

## Environment Variables

Add to a `.env` (or deployment environment):

```bash
REACT_APP_API_BASE=/api
```

(If frontend is served from same origin as backend PHP `/backend`, ensure proper rewrite / proxy configuration in dev.)

## Next Enhancements (Suggested)

1. Auth guard & token refresh / expiry handling.
2. Add a sync queue for offline-created entities.
3. Implement pagination for projects & assets.
4. Add image optimization / thumbnail generation server-side.
5. Introduce WebSocket or SSE channel for real-time generation status.
6. E2E tests (Playwright / Cypress) for full story creation flow.

## Migration Notes

Legacy localStorage keys still accepted; new cache keys suffixed with `-v1` to avoid collision. A cleanup routine could purge deprecated keys once stable.

---
This wiring enables the app to operate with a secure backend path (including AI key protection) while preserving offline resilience.
