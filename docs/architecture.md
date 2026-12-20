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

- Presentation tier decision: React pages in `octofit-tracker/frontend/src/pages/` for Activities, Teams, Leaderboard, and Workouts. Each page fetches from a shared API client, displays loading/empty/error states, and uses Bootstrap components. No authentication; all endpoints are public.
- Logic tier decision: Express route handlers in `octofit-tracker/backend/src/routes/` with service layer in `src/services/` for business logic. Routes validate request shape (400 for missing/invalid fields), never return 500 for validation. Services query MongoDB via Mongoose models.
- Data tier decision: Mongoose schemas (User, Team, Activity, Workout) in `octofit-tracker/backend/src/models/` with field validation and types. Schemas include required fields, appropriate data types (ObjectId for references, enum for activity type), and computed fields (Activity.points). Seed data in `src/scripts/seed.ts` populates test users, teams, and activities.
- Activity tracking approach: Activity model references User and Team by ObjectId, stores type (enum: run/swim/bike/hike), minutes, and computed points (points = minutes × activity-type multiplier). POST `/api/activities` validates userId and teamId exist before creating. GET `/api/activities` lists all with user/team details populated.
- Team management approach: Team model stores name (required, unique), mascot (required), and members array of User ObjectIds. POST `/api/teams` validates name presence (400 if missing), returns 201 with created team. GET `/api/teams` lists all with members expanded.
- Leaderboard approach: GET `/api/leaderboard` aggregates activities by team, sums points per team, sorts descending, adds 1-based rank. Response format: `{ leaderboard: [{ rank, teamName, totalPoints }, ...] }`.
- Workout suggestions approach: GET `/api/workouts/suggestions/:userEmail` finds user by email, analyzes recent activities (type patterns, recency), returns suggestions matching user's goal or top activity type. Each suggestion has title, focus, minutes, difficulty, and reason explaining why it matches the user's pattern. Email not found returns 404.

## Test plan

Record the commands you run and what each failure means.

**Current failures:**
- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — 4 of 5 tests failing. User, Team, Activity, Workout schemas lack required field validation. Fix by adding required: true and appropriate types to schema fields.
- API command: `npm run test:api --prefix octofit-tracker/backend` — 4 of 4 tests failing. POST endpoints return 501, GET endpoints return incomplete/empty data. Fix by implementing route handlers and service methods for activities, teams, leaderboard, and workouts.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — All 15 tests failing with "Implementation pending" placeholder text. Fix by building React pages that fetch from `/api/*` and render activity, team, leaderboard, and workout data with loading/empty/error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — Will fail until all TypeScript type errors are resolved in routes and models.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — Will fail until all React component exports and API client calls are correct.

**Implementation order:** Data layer first (run `test:data`), then API layer (run `test:api`), then frontend layer (run `test`). Each tier's tests confirm its responsibility before the next tier depends on it.
