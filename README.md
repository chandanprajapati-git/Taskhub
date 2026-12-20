# Cognifyz TaskHub

Cognifyz TaskHub is a MERN internship project for managing personal tasks. It has a React/Vite client and a separate Express API backed by MongoDB Atlas. The API requires authentication for task data, scopes every task to its owner, and validates requests on both client and server.

## Features

- Responsive landing, registration, login, and task dashboard
- JWT authentication, bcrypt password hashing, and protected React Router routes
- User-owned task create, read, update, status update, and delete operations
- Search and status/priority filters, loading/error/empty states, due dates, and summary cards
- Client and server validation, inline accessible errors, and live password strength checks
- One authenticated in-memory task draft per user, with configurable expiry
- Bootstrap 5, custom responsive styling, transitions, and reduced-motion support
- MongoDB connection before API startup and centralized API error handling

## Technology stack

- **Frontend:** React 19, Vite 6, React Router 7, Bootstrap 5, custom CSS
- **Backend:** Node.js (20.19+ or 22.12+), Express 4, Mongoose 9, bcryptjs, jsonwebtoken
- **Database:** MongoDB Atlas

## Project structure

```text
Cognifyz-TaskHub/
├── README.md
├── .gitignore
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── app/                 # App routes and route composition
│       ├── components/          # Shared brand components
│       ├── features/auth/       # Auth context, forms, and route guards
│       ├── features/tasks/      # Task card and editor
│       ├── pages/               # Landing page and dashboard
│       ├── services/api.js      # Configurable API client
│       └── styles/global.css
└── server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── config/              # MongoDB connection
        ├── controllers/         # HTTP handlers
        ├── middleware/          # Authentication and error handling
        ├── models/              # Mongoose User and Task models
        ├── routes/              # Auth and task routes
        ├── services/            # Auth, task, and draft logic
        └── utils/               # Request validation
```

## Local installation and run

Install dependencies separately:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a strong random `JWT_SECRET` in `server/.env`. Keep this file private. `PORT` defaults to `5000`; `CLIENT_URL` defaults to the Vite development origin outside production. `MONGODB_DNS_SERVERS` and `TASK_DRAFT_TTL_SECONDS` are optional.

In another terminal:

```powershell
cd client
npm install
Copy-Item .env.example .env
```

The client example uses the relative `/api` path so development requests go through the Vite proxy to port 5000, avoiding direct browser-to-API CORS differences between `localhost` and `127.0.0.1`. To call a deployed API, set `VITE_API_BASE_URL` to its HTTPS URL plus `/api`. Run the app in two terminals:

```powershell
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Open <http://localhost:5173>. Check API readiness at <http://localhost:5000/api/health>. The health endpoint returns `200` only when the database is connected and `503` otherwise.

## Environment variables

| Variable | Workspace | Purpose |
| --- | --- | --- |
| `PORT` | Server | API listen port; hosting providers may inject this |
| `CLIENT_URL` | Server | Allowed frontend origin; comma-separated exact origins are supported. Development also accepts the matching `localhost`/`127.0.0.1` alias on the same port; production only accepts configured origins. |
| `MONGODB_URI` | Server | MongoDB Atlas connection string |
| `JWT_SECRET` | Server | Private signing key for authentication tokens |
| `MONGODB_DNS_SERVERS` | Server | Optional comma-separated DNS resolvers used inside Node for Atlas SRV lookup |
| `TASK_DRAFT_TTL_SECONDS` | Server | Draft lifetime; defaults to 1800 seconds and is clamped to one day |
| `VITE_API_BASE_URL` | Client | Public API base URL compiled into the frontend; for deployment use the HTTPS API origin plus `/api` |

`server/.env.example` contains blank secret placeholders. `client/.env.example` is a local development example. Never put private values under a `VITE_` variable because Vite embeds those values into public frontend files. Root `.gitignore` excludes `.env` files and build outputs.

## API endpoints

Protected routes require `Authorization: Bearer <token>`. Task ownership is derived from the token; the client must not send a user ID.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and database readiness |
| `POST` | `/api/auth/register` | Public | Register and receive a JWT |
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT |
| `GET` | `/api/auth/me` | Bearer token | Validate token and return safe user data |
| `POST` | `/api/tasks` | Bearer token | Create an owned task |
| `GET` | `/api/tasks` | Bearer token | List owned tasks |
| `GET` | `/api/tasks/:id` | Bearer token | Read one owned task |
| `PUT` | `/api/tasks/:id` | Bearer token | Update an owned task |
| `PATCH` | `/api/tasks/:id/status` | Bearer token | Change task status |
| `DELETE` | `/api/tasks/:id` | Bearer token | Delete an owned task |
| `POST` | `/api/tasks/drafts` | Bearer token | Store/update a temporary task draft |
| `GET` | `/api/tasks/drafts` | Bearer token | Read the active draft (404 if absent/expired) |
| `DELETE` | `/api/tasks/drafts` | Bearer token | Delete the active draft |

Drafts are held in process memory, one per user. They disappear on server restart and are not shared across multiple backend instances. Drafts are task text, so users should not enter sensitive information.

## Available commands

| Workspace | Command | Purpose |
| --- | --- | --- |
| `client` | `npm run dev` | Start Vite development server |
| `client` | `npm run build` | Build production assets into `client/dist` |
| `client` | `npm run preview` | Preview the built frontend locally |
| `server` | `npm run dev` | Run API in Node watch mode |
| `server` | `npm start` | Start API normally |
| `server` | `npm test` | Run backend automated tests |

## Cognifyz internship Tasks 2–6

### Task 2 — Complex forms, validation, and temporary server storage

- Registration, login, and task editor validate input and show accessible inline feedback; registration includes live password strength checks.
- Express independently validates authentication, task, and draft requests.
- User-isolated temporary task drafts expire using `TASK_DRAFT_TTL_SECONDS`.
- Relevant files: `client/src/features/auth/RegisterPage.jsx`, `client/src/features/auth/LoginPage.jsx`, `client/src/features/tasks/TaskEditor.jsx`, `server/src/utils/requestValidation.js`, `server/src/services/taskDraftService.js`, `server/src/controllers/taskDraftController.js`.

### Task 3 — CSS, Bootstrap, transitions, animation, responsive design

- Bootstrap 5 form primitives/utilities complement the branded custom CSS.
- Landing/auth/dashboard layouts use responsive breakpoints, hover transitions, and reduced-motion handling.
- Relevant files: `client/src/main.jsx`, `client/src/styles/global.css`, `client/src/pages/LandingPage.jsx`, `client/src/features/auth/AuthFrame.jsx`, `client/src/pages/DashboardPage.jsx`.

### Task 4 — Password validation, dynamic UI, and React Router

- Password strength checks, protected/public route guards, session restoration, and state-driven filters/forms.
- Relevant files: `client/src/app/App.jsx`, `client/src/features/auth/RouteGuards.jsx`, `client/src/features/auth/AuthContext.jsx`, `client/src/features/auth/RegisterPage.jsx`, `client/src/features/tasks/TaskEditor.jsx`, `client/src/pages/DashboardPage.jsx`.

### Task 5 — REST CRUD and frontend API integration

- Protected task CRUD/status APIs are integrated with dashboard task cards, filters, and editor.
- Relevant files: `server/src/routes/taskRoutes.js`, `server/src/controllers/taskController.js`, `server/src/services/taskService.js`, `client/src/services/api.js`, `client/src/pages/DashboardPage.jsx`, `client/src/features/tasks/TaskCard.jsx`.

### Task 6 — MongoDB, authentication, and authorization

- Mongoose schemas and Atlas connection, bcrypt password hashes, JWT authentication, and owner-scoped task access.
- Relevant files: `server/src/config/db.js`, `server/src/models/User.js`, `server/src/models/Task.js`, `server/src/services/authService.js`, `server/src/middleware/authenticate.js`, `server/src/services/taskService.js`.

## Production deployment (recommended beginner setup)

Recommended split: **Vercel** for the Vite static frontend, **Render** for the Express API, and the existing **MongoDB Atlas** cluster. Vercel Hobby is listed at $0 for personal projects; Render offers free web services for evaluation/hobby use but documents limitations and says not to use free instances for production. Atlas offers a free cluster tier for development and small proof-of-concept workloads. Review current limits and billing before selecting plans: [Vercel pricing](https://vercel.com/pricing), [Render free services and limitations](https://render.com/docs/free), [Atlas free cluster docs](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/).

### 1. Prepare a repository

1. Review `git status` and confirm no `.env` file is staged or tracked. Create a private or public GitHub repository as you prefer and push only after reviewing the staged files yourself. Do not push secrets.
2. Keep the client and server package manifests/lockfiles in their respective directories. Do not commit either `.env` file.

### 2. Deploy the API on Render

1. In Render, choose **New → Web Service**, connect the repository, and set **Root Directory** to `server`.
2. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
3. Choose a plan. Free is suitable for a demonstration but may sleep when idle; choose an always-on paid instance if the API must remain responsive and available.
4. Add environment variables in the Render service settings (never in the repository):
   - `NODE_ENV=production`
   - `CLIENT_URL=<your deployed Vercel origin>` (no `/api`; comma-separated exact origins are supported)
   - `MONGODB_URI=<your existing Atlas URI>`
   - `JWT_SECRET=<a new strong random value for production>`
   - `TASK_DRAFT_TTL_SECONDS=1800` (optional)
   - `PORT` is supplied by Render; leave it platform-managed.
5. Deploy and check `https://<render-service>.onrender.com/api/health`. It should return HTTP 200 with database status `connected`.
6. In Atlas Network Access, allow the API service’s outbound range(s). Render lists service-specific regional ranges in the service’s **Connect → Outbound** panel; shared ranges can be allowlisted. Avoid opening the Atlas access list to all IPs. See [Render outbound IP docs](https://render.com/docs/outbound-ip-addresses).

### 3. Deploy the frontend on Vercel

1. Import the same repository into Vercel and set the **Root Directory** to `client`.
2. Use `npm run build` as the build command and `dist` as the output directory (Vite’s standard output).
3. Set `VITE_API_BASE_URL=https://<render-service>.onrender.com/api` in Vercel project environment variables for Production (and Preview if needed). This value is public and is embedded during the build.
4. Deploy. Copy the resulting HTTPS site origin into Render’s `CLIENT_URL` value, then redeploy the API if you changed it.
5. Open the site, register a test account, create/update/delete a task, sign out/in, and inspect the browser console and network requests. Remove test data if desired.

Vercel documents its Vite integration and build-time environment variables here: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Vercel environment variables](https://vercel.com/docs/environment-variables).

No deployment, paid resource, domain, DNS, or GitHub push is performed by this project setup.
