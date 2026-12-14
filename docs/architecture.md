# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React components and routing in `octofit-tracker/frontend/src`, use a single shared API client for `/api` requests, and give each capability a loading, empty, failure, and success state.
- Logic tier decision: Keep Express routes thin and put validation and aggregation in `octofit-tracker/backend/src/services/octofitService.ts`, with Mongoose used only behind the service and data-model boundaries.
- Data tier decision: Define required fields and ObjectId references in Mongoose models and preserve seeded and application-owned records through targeted upserts and no destructive database resets.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes`, return 4xx responses for malformed or missing references, and create an activity with computed positive points and the current `occurredAt` timestamp.
- Team management approach: Require a team name and mascot, default members to an empty array, accept existing member ObjectIds, and expose team names, mascots, and members through the API.
- Leaderboard approach: Aggregate activity points by team, return teams ordered by descending total points, and add 1-based ranks from the sorted result.
- Workout suggestions approach: Find the user by email, derive the first suggestion from the user's fitness goal or recent activity pattern, and return a 4xx response when no matching user exists.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — Currently 4 schema/seed contract failures and 1 passing seed test; a failure here means Mongoose validation or seed behavior is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend` — Currently 4 API contract failures: activity/team validation, leaderboard aggregation, and workout matching are unfinished.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — Currently 15 presentation contract failures covering missing API data rendering and loading, empty, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — Currently passes; verifies the Express and Mongoose TypeScript implementation and builds cleanly.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — Currently passes; verifies React/TypeScript and Vite compilation and generates the production bundle.
