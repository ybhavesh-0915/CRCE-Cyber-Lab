<div align="center">

<img src="Frontend/src/renderer/src/Assets/Logo.png" alt="CRCE Cyber Lab" width="120" />

# CRCE Cyber Lab

**A desktop cyber-range for hands-on security experiments — pick an experiment, the app clones its repo, spins up the lab in Docker, and drops you into a real terminal.**

[![Electron](https://img.shields.io/badge/Electron-39-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/electron--vite-5-646CFF?logo=vite&logoColor=white)](https://electron-vite.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://sqlite.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose_v2-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)](#-requirements)

**Major Project · Computer Engineering · CRCE**

<p>
  <img src="Screenshot/SS2.png" alt="CRCE Cyber Lab home screen with the experiment catalog" width="900" />
</p>

</div>

---

## 📖 What is this?

**CRCE Cyber Lab** is a cross-platform Electron desktop application that turns a list of
cybersecurity experiments into one-click, isolated labs.

Instead of asking a student to install a VM, clone a repository, read a `README`, and
manually run `docker compose up`, the app does the boring parts:

1. Shows a searchable catalog of experiments fetched from a remote API.
2. Opens the experiment brief (aim, theory, objective, procedure, references) as rendered Markdown.
3. Clones the experiment's GitHub repository into a per-user workspace.
4. Runs its `docker compose` stack and streams the build/startup logs live.
5. Gives you an **embedded terminal** that is already `cd`'d into the lab workspace, with
   `COMPOSE_FILE` / `COMPOSE_PROJECT_NAME` exported so `docker compose` commands "just work".
6. Tears everything down — containers, volumes and the cloned repo — when you stop the lab
   or quit the app (and cleans up leftovers after a crash on the next boot).

> The desktop shell is frameless with a custom title bar, a dark theme, and a first-run
> onboarding flow that verifies Git, Docker, Docker Compose and the Docker daemon before
> letting you in.

The project is split into two independent halves:

| Half | Folder | Role |
| --- | --- | --- |
| **Desktop app** | [`Frontend/`](Frontend) | Electron + React client — catalog, lab brief, compose orchestration, terminal |
| **Catalog server** | [`Backend/`](Backend) | Express JSON API + EJS admin panel backed by **SQLite** |

---

## 📸 Screenshots

<div align="center">

### 1 · First-run prerequisite check

<img src="Screenshot/SS1.png" alt="Onboarding screen verifying Git, Docker, Docker Compose and the Docker daemon" width="860" />

*The app refuses to continue until Git, Docker, Docker Compose and a reachable Docker daemon are all green.*

### 2 · Experiment catalog

<img src="Screenshot/SS2.png" alt="Experiment catalog with category tabs, difficulty filter and search" width="860" />

*Every experiment comes from the SQLite-backed catalog API — searchable, filterable by category and difficulty.*

</div>

---

## 🎬 Demo video

<div align="center">

<p>
  <a href="Screenshot/video.mp4" title="Watch the CRCE Cyber Lab demo">
    <img src="Screenshot/SS2.png" alt="▶ Watch the CRCE Cyber Lab demo" width="860" />
  </a>
</p>

**▶️ [Watch the full demo — `Screenshot/video.mp4`](Screenshot/video.mp4)** · ~65 seconds

</div>

> GitHub does not play repository-hosted videos inline, so the preview image above links
> directly to the MP4. Click it to open/play the walkthrough — it covers onboarding,
> starting a lab, live compose logs, the embedded terminal and teardown.

---

## ✨ Features

### 🖥 Desktop app

| Area | What it does |
| --- | --- |
| 🧭 **Onboarding** | Get Started → Terms & Conditions → Prerequisite checks, with animated direction-aware transitions and a checkpoint stepper. |
| 🔍 **Catalog** | Remote experiment feed with text search, category tabs and difficulty filter, skeleton loaders and empty states. |
| 📚 **Experiment brief** | Markdown-rendered Aim / Theory / Objective / Procedure / References tabs with pull-to-refresh and toast error handling. |
| 🧪 **Simulation tab** | One-click lab start, phase indicator (`cloning → starting → running`), live colour-coded compose logs (capped at 400 lines). |
| 💻 **Real terminal** | `xterm.js` + `node-pty` shell running **on the host**, auto-resized, auto-fitted, and scoped to the lab workspace. |
| 🛡 **Dependency guard** | Verifies `git`, `docker`, `docker compose` and a reachable daemon (`docker ps`) before any lab starts. |
| 🧹 **Guaranteed cleanup** | `docker compose down -v --remove-orphans`, workspace deletion, session-state file, plus boot-time recovery of a previous crashed session. |
| 🪟 **Native feel** | Frameless transparent window, custom minimise/maximise/close, single-instance lock, external links opened in the default browser. |

### 🗄 Catalog backend

| Area | What it does |
| --- | --- |
| 📡 **JSON API** | `GET /` returns the whole catalog, newest first, ready for the Electron app to consume. |
| 🗃 **SQLite storage** | One file (`Backend/labs.db`), WAL mode, schema created and migrated automatically on every boot. |
| 📤 **Upload panel** | Server-rendered EJS form that validates every field and stores the lab with an auto-generated UUID v4 id. |
| ✏️ **Edit panel** | `GET /edit/:id` pre-fills the form; `POST /edit/:id` validates and updates without ever changing the id. |
| 🗑 **Delete panel** | Card view of all labs, confirmation prompt, plus a REST `DELETE /labs/:id` endpoint. |
| 🔐 **Basic Auth** | Upload/edit and delete live behind separate browser password popups (per-area realms). |
| 🔗 **Link validation** | Markdown links must be `http(s)`, GitHub links must be on `github.com`, issue links must contain `/issues`. |

---

## 🏗 Architecture

The system has two processes: the **Electron desktop client** and the **Express catalog
server**. The client reads the catalog over HTTP; everything privileged (filesystem, Git,
Docker, PTYs) stays inside the Electron main process.

```mermaid
graph LR
    subgraph Desktop["CRCE Cyber Lab · Electron"]
        R["Renderer<br/>React 19"]
        P["Preload<br/>contextBridge"]
        M["Main process<br/>Node.js"]
    end

    subgraph Server["Catalog server · Express"]
        API["JSON API<br/>GET /"]
        ADMIN["EJS admin panel<br/>/upload · /edit · /delete"]
        DB[("SQLite<br/>Backend/labs.db")]
    end

    HOST["Host tools<br/>git · Docker · shell"]

    R -- "fetch catalog" --> API
    R -- "IPC" --> P
    P --> M
    ADMIN -- "better-sqlite3" --> DB
    API -- "better-sqlite3" --> DB
    M -- "clone · compose · PTY" --> HOST
```

### Inside Electron

Electron is split into three worlds: the **React renderer** (no Node access), the
**preload bridge** (the only allow-listed API surface), and the **main process** (all
privileged work — filesystem, `git`, Docker, PTYs).

```mermaid
graph TB
    subgraph Renderer["Renderer · React 19 + Vite"]
        UI["Welcome / Home / Lab screens"]
        XT["xterm.js terminal view"]
        SCSS["Sass dark theme"]
    end

    subgraph Preload["Preload · contextBridge"]
        API["window.api<br/>winCtrl · process · pty · lab · openURL"]
    end

    subgraph Main["Main process · Node.js"]
        WIN["Window manager<br/>frameless + single instance"]
        TERM["PTY service<br/>node-pty"]
        LAB["Lab orchestrator<br/>clone · compose · cleanup"]
        DEP["Dependency checks"]
        REPO["Workspace<br/>userData/repo"]
    end

    subgraph Host["Host machine"]
        GIT["git"]
        DOCKER["Docker Engine + Compose v2"]
        CTR["Lab containers & volumes"]
    end

    CATALOG["Experiment catalog API<br/>RENDERER_VITE_API_URL"]
    GH["Experiment GitHub repos"]

    UI -- "fetch experiment JSON" --> CATALOG
    UI -- "IPC invoke / send" --> API
    API --> WIN
    API --> TERM
    API --> LAB
    API --> DEP

    LAB -- "git clone --depth 1" --> GIT
    GIT --> GH
    LAB -- "compose up / down" --> DOCKER
    DOCKER --> CTR
    LAB -- "write / delete" --> REPO

    TERM -- "shell cwd = workspace" --> REPO
    LAB -. "lab:status · lab:log" .-> API
    TERM -. "pty:data · pty:exit" .-> API
```

> `CATALOG` above is the `Backend/` Express server in this repository — the renderer only
> ever talks to it over plain HTTP, so the two halves can be developed and deployed
> independently.

### Lab lifecycle

A lab is a small state machine. Every transition is pushed to the renderer, so the UI
always reflects what the main process is really doing.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> cloning: lab.start(url)
    cloning --> starting: git clone ok
    cloning --> idle: clone failed / cancelled
    starting --> running: docker compose up
    starting --> idle: compose file missing / up failed
    running --> stopping: lab.stop() · quit · navigate away
    stopping --> idle: compose down -v + workspace removed
    idle --> [*]
```

### End-to-end sequence

```mermaid
sequenceDiagram
    autonumber
    actor U as Student
    participant R as Renderer
    participant P as Preload
    participant M as Main
    participant G as git
    participant D as Docker Compose

    U->>R: Click "Start Lab"
    R->>P: checkDependency(git, docker, compose, daemon)
    P->>M: proc:checkDependency
    M-->>R: all checks pass

    R->>P: lab.start({ url, repoName })
    P->>M: lab:start
    M->>M: phase = cloning
    M->>G: git clone --depth 1 REPO_URL userData/repo/NAME
    G-->>M: source ready
    M->>M: locate compose.yaml, persist session state
    M->>M: phase = starting
    M->>D: docker compose -p cyberlab-NAME up --remove-orphans
    D-->>M: containers up
    M-->>P: lab:status { phase: running }
    M-->>P: lab:log (streamed)
    P-->>R: live logs + phase

    R->>P: pty.spawn(cols, rows, repoPath)
    P->>M: pty:spawn
    M-->>R: interactive shell in lab workspace

    U->>R: Run exploit / commands
    R->>M: pty:stdin
    M-->>R: pty:data

    U->>R: Click "Stop Lab"
    R->>P: lab.stop()
    P->>M: lab:stop
    M->>D: compose down --remove-orphans -v
    M->>M: delete workspace, clear session state
    M-->>R: phase = idle
```

### First-run flow

```mermaid
flowchart LR
    A["Welcome<br/>Get Started"] --> B["Terms & Conditions"]
    B --> C["Prerequisites<br/>Git · Docker · Compose · Daemon"]
    C -->|"all green"| D["Splash<br/>auto-continue"]
    C -->|"missing dependency"| C2["Help links<br/>re-check"]
    C2 --> C
    D --> E["Home<br/>catalog"]
    E --> F["Lab<br/>brief + simulation"]
    F -->|"back"| E
    F -->|"stop lab"| G["Containers + workspace<br/>removed"]
```

---

## 🗄 Backend & SQLite

This is a **college major project**, so the catalog server deliberately uses **SQLite**
instead of a full database server. The goal was a project that a student or examiner can
run with a single `npm install` — no PostgreSQL install, no Docker-for-the-database, no
connection strings, no daemon to keep alive.

### Why SQLite?

| Reason | Detail |
| --- | --- |
| 🎓 **Project scope** | A college major project needs a portable, self-contained demo — one folder, one command, done. |
| 📦 **Zero configuration** | The database is the file `Backend/labs.db`. Nothing to provision, nothing to point at. |
| 🧪 **Viva/demo friendly** | You can copy the project (or just `labs.db`) to another laptop and every experiment is still there. |
| ⚡ **Fast enough** | The workload is "read the catalog, write a lab occasionally". Synchronous `better-sqlite3` queries are microseconds and keep the controllers simple. |
| 🔒 **Safe writes** | `journal_mode = WAL` allows concurrent reads while a write is being committed. |
| 🔁 **Easy to swap later** | All SQL lives in `Backend/models/labModel.js`, so replacing SQLite with PostgreSQL/MySQL would only touch the model layer. |

> **Trade-off, stated honestly:** SQLite is single-writer and file-local. It is the right
> fit for a lab catalog used by a department, but it is not a multi-node production
> database. That is an intentional, documented choice for this project.

### Backend structure

```text
Backend/
├── server.js                 # Express bootstrap — calls labModel.init() before listening
├── config/
│   └── database.js           # better-sqlite3 connection + WAL pragma
├── models/
│   └── labModel.js           # schema, idempotent migrations, CRUD queries
├── controllers/
│   └── labController.js      # JSON API + EJS page handlers, validation, UUID ids
├── routes/
│   └── labRoutes.js          # read / upload / edit / delete routes
├── middleware/
│   └── basicAuth.js          # Basic Auth per area (upload vs. delete realms)
├── utils/
│   └── linkValidator.js      # http(s), github.com and /issues URL checks
├── views/
│   ├── upload.ejs            # upload form
│   ├── edit.ejs              # pre-filled edit form
│   ├── delete.ejs            # delete cards page
│   └── partials/styles.ejs   # shared inline styling
├── labs.db                   # SQLite database (WAL: -wal / -shm files alongside)
└── .env.example              # PORT, AUTH_USER, AUTH_PASS, DELETE_PASS
```

### Database schema

Created automatically on every boot (`CREATE TABLE IF NOT EXISTS`), together with
idempotent migrations that add new columns and drop legacy ones from older database files.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `TEXT PRIMARY KEY` | UUID v4, generated by the server — never entered by hand |
| `title` | `TEXT NOT NULL` | Experiment name |
| `description` | `TEXT` | Short summary shown on the catalog card |
| `category` | `TEXT` | Web Security · System · Network · Cryptography · Authentication Security · Malware Analysis |
| `difficulty` | `TEXT` | Beginner · Intermediate · Advanced |
| `github_url` | `TEXT` | Lab repository the desktop app clones |
| `github_issue_url` | `TEXT` | Where students report problems |
| `github_repo_name` | `TEXT` | Workspace/compose project name used by the app |
| `aim`, `theory`, `objective`, `procedure`, `"references"` | `TEXT` | URLs to the Markdown briefs rendered in the Lab screen |
| `created_at` | `TEXT` | Defaults to `datetime('now')`; the API sorts newest first |

### HTTP API

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | none | All labs as a JSON array (newest first) — this is what the Electron app fetches |
| `GET` | `/upload` | Basic Auth | Show the upload form |
| `POST` | `/upload` | Basic Auth | Validate all fields + links, insert with a UUID, redirect back with a success banner |
| `GET` | `/edit/:id` | Basic Auth | Show the edit form pre-filled with that lab |
| `POST` | `/edit/:id` | Basic Auth | Validate + update (id and `created_at` never change) |
| `GET` | `/delete` | none | Card list of every lab; deletion itself is protected |
| `POST` | `/delete/:id` | Basic Auth (delete realm) | Delete from the browser and redirect back |
| `DELETE` | `/labs/:id` | Basic Auth (delete realm) | Same delete for scripts / REST clients, returns plain text |

**Validation rules**

- Every field except `id` is required — the controller lists exactly which ones are missing.
- `aim`, `theory`, `objective`, `procedure`, `references` must be `http://` or `https://` URLs.
- `github_url` must point at `github.com`.
- `github_issue_url` must match `https://github.com/<owner>/<repo>/issues[/<number>]`.
- On any error the form is re-rendered **with your values preserved**, so nothing is lost.

**Authentication**

- Browser-native Basic Auth popups — no login page, no session cookie, no JWT.
- Upload/edit and delete use different realms (`Lab Upload Area` / `Lab Delete Area`) so the
  browser remembers them separately and a stray upload credential cannot delete labs.
- Credentials come from `AUTH_USER`, `AUTH_PASS` and `DELETE_PASS` (see `Backend/.env.example`).

### Running the backend

```bash
cd Backend
npm install          # builds/prepares better-sqlite3
npm start            # → http://localhost:5000
```

`server.js` starts on `PORT` (default `5000`) and prints every route on boot:

```
✓ Server running → http://localhost:5000
  GET  /             → All labs as JSON
  /upload            → Login: <AUTH_USER> / <AUTH_PASS>
  GET|POST /edit/:id → Login: <AUTH_USER> / <AUTH_PASS>
  GET  /delete       → Delete labs (cards page, auth on delete)
  POST /delete/:id   → Login: <AUTH_USER> / <DELETE_PASS>
```

To load the sample values from `Backend/.env` on Linux/macOS:

```bash
cd Backend
set -a && . ./.env && set +a
npm start
```

Then point the desktop app at it:

```env
# Frontend/.env
RENDERER_VITE_API_URL=http://localhost:5000/
```

> **Reproducible demo:** the repository ships with `Backend/labs.db` containing the sample
> experiments shown in the screenshots. Delete that file (and `labs.db-wal` / `labs.db-shm`)
> to start from an empty catalog — the schema is recreated on the next `npm start`.

---

## 🧰 Tech stack

| Layer | Technology |
| --- | --- |
| Shell | Electron 39 (frameless, `contextIsolation`, `sandbox`) |
| Build | electron-vite 5, Vite 7, TypeScript 5.9 |
| UI | React 19, React Router 8 (`createHashRouter`), Sass, lucide-react, Motion |
| Terminal | `@xterm/xterm` 6, `@xterm/addon-fit`, `node-pty` |
| Content | `react-markdown` + `remark-gfm` |
| UX | `react-toastify`, `react-simple-pull-to-refresh` |
| Labs | Git + Docker Engine + Docker Compose v2 |
| API server | Node.js, Express 4, CORS |
| Database | **SQLite 3** via `better-sqlite3` (WAL mode) |
| Admin UI | EJS server-rendered forms + Basic Auth |
| Validation | Custom URL/GitHub-link validator in `Backend/utils` |
| Packaging | electron-builder (NSIS, DMG, AppImage, snap, deb) |

---

## ✅ Requirements

| Requirement | Notes |
| --- | --- |
| **Node.js ≥ 20** | Developed on Node 22. Needed only for development/building. |
| **npm** | `package-lock.json` is committed in both halves — use `npm ci` for reproducible installs. |
| **Git** | Used to clone experiment repositories. |
| **Docker Engine + Compose v2** | `docker compose version` must work; the daemon must be running. |
| **Build tools** | `node-pty` and `better-sqlite3` are native modules. Linux: `build-essential python3`; macOS: Xcode CLT; Windows: VS Build Tools + Python. |

> The app checks all four at runtime and refuses to start a lab if anything is missing,
> showing install links instead of a cryptic failure.

---

## 🚀 Getting started

The repository has two independently installable parts. Start the backend first, then the
desktop app.

### 1 · Clone the repository

```bash
git clone https://github.com/ybhavesh-0915/cyber-lab.git
cd cyber-lab
```

### 2 · Start the backend (catalog API + SQLite)

```bash
cd Backend
npm install
npm start                      # http://localhost:5000
```

### 3 · Configure and start the desktop app

```bash
cd ../Frontend

# Install dependencies (rebuilds node-pty for Electron)
npm install

# Configure the catalog API
cp .env.example .env
# edit .env → RENDERER_VITE_API_URL=http://localhost:5000/

# Run
npm run dev
```

> Without `RENDERER_VITE_API_URL` the Home screen has nothing to fetch and shows its empty
> state. Any endpoint returning the catalog shape below works — local Express, a deployed
> server, or an ngrok tunnel.

### Environment variables

**Frontend**

| Variable | Required | Description |
| --- | --- | --- |
| `RENDERER_VITE_API_URL` | yes | Endpoint returning the experiment catalog (JSON array, or `{ "data": [...] }`). Requests send `ngrok-skip-browser-warning: true` so tunneled dev APIs work. |

`Frontend/.env` is git-ignored; only `.env.example` is tracked.

**Backend**

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | HTTP port for the JSON API and admin panel. |
| `AUTH_USER` | — | Username for the Basic Auth popup. |
| `AUTH_PASS` | — | Password for upload/edit pages. |
| `DELETE_PASS` | — | Delete credential (separate delete realm). |

`Backend/.env` is git-ignored; only `.env.example` is tracked.

### Catalog API contract

Each experiment object looks like this:

```jsonc
{
  "id": "exp-001",
  "title": "SQL Injection 101",
  "description": "Exploit an unsanitised login form.",
  "category": "Web Security",          // Web Security | System | Network | Cryptography
                                       // Authentication Security | Malware Analysis
  "difficulty": "Beginner",            // Beginner | Intermediate | Advanced
  "github_url": "https://github.com/org/lab-sqli",
  "github_repo_name": "lab-sqli",
  "github_issue_url": "https://github.com/org/lab-sqli/issues",
  "aim": "https://.../aim.md",
  "theory": "https://.../theory.md",
  "objective": "https://.../objective.md",
  "procedure": "https://.../procedure.md",
  "references": "https://.../references.md"
}
```

The five content fields are URLs; the Lab screen `fetch`es them and renders the returned
Markdown. `Backend/` returns exactly this shape from `GET /`, so the desktop app and the
SQLite catalog are drop-in compatible.

### Lab repository contract

The cloned repo must contain a Compose file. The app searches, in order:

```
compose.yaml · compose.yml · docker-compose.yaml · docker-compose.yml
```

…in the repo root, then `docker/`, then `compose/`. Containers are namespaced with
`-p cyberlab-<repo>` so different labs never collide.

---

## 📜 Scripts

### Frontend (`Frontend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Electron + Vite with HMR. |
| `npm run typecheck` | Type-check main/preload and renderer projects. |
| `npm run lint` | ESLint over the workspace. |
| `npm run format` | Prettier write. |
| `npm run build` | Type-check, then build main/preload/renderer into `out/`. |
| `npm start` | Preview the production build. |
| `npm run build:unpack` | Unpacked app directory (fast smoke test). |
| `npm run build:win` | Windows NSIS installer. |
| `npm run build:mac` | macOS DMG. |
| `npm run build:linux` | AppImage, snap and deb. |

### Backend (`Backend/`)

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server on `PORT` (default `5000`) and open the SQLite database. |
| `npm install` | Install Express, EJS, CORS and `better-sqlite3`. |

---

## 🗂 Project structure

```text
CRCE-Cyber-Lab/
├── Frontend/                        # Electron desktop client
│   ├── src/
│   │   ├── main/                    # Electron main process (privileged)
│   │   │   ├── index.ts             # App bootstrap, IPC wiring, quit cleanup
│   │   │   ├── Process/
│   │   │   │   ├── checkDependency.ts   # git / docker / compose / daemon probes
│   │   │   │   ├── Lab.ts               # clone → compose up → logs → down
│   │   │   │   ├── LabEnv.ts            # COMPOSE_* env shared with the shell
│   │   │   │   └── Terminal.ts          # node-pty session lifecycle
│   │   │   └── Window/
│   │   │       ├── Property.ts          # BrowserWindow options (frameless)
│   │   │       ├── Controls.ts          # minimise / maximise / close
│   │   │       ├── Instance.ts          # single-instance focus
│   │   │       └── RepoDir.ts           # userData/repo workspace helpers
│   │   ├── preload/                 # contextBridge allow-list (window.api)
│   │   ├── renderer/
│   │   │   └── src/
│   │   │       ├── Layouts/         # Welcome, Splash, Home, Lab, Header
│   │   │       ├── Components/      # Terminal, LabSimulation, LabInfo, cards…
│   │   │       ├── Sass/            # Theme, layout and component styles
│   │   │       ├── Constant/        # Terms & conditions content
│   │   │       ├── Assets/          # Logo, SVG illustrations
│   │   │       └── main.tsx         # Hash router + toast container
│   │   └── shared/                  # Types shared by main + renderer
│   │       ├── experiment.ts        # Experiment, categories, difficulties
│   │       └── lab.ts               # LabPhase, LabStatus, LabLog, snapshots
│   ├── build/                       # Icons / entitlements for electron-builder
│   ├── electron.vite.config.ts      # @renderer and @shared aliases
│   └── electron-builder.yml         # Packaging targets
│
├── Backend/                         # Express + SQLite catalog server
│   ├── server.js                    # Express bootstrap
│   ├── config/database.js           # better-sqlite3 connection (WAL)
│   ├── models/labModel.js           # schema, migrations, CRUD
│   ├── controllers/labController.js # API + EJS handlers
│   ├── routes/labRoutes.js          # route table
│   ├── middleware/basicAuth.js      # Basic Auth realms
│   ├── utils/linkValidator.js       # URL validation
│   ├── views/                       # upload / edit / delete EJS pages
│   └── labs.db                      # SQLite database
│
├── Screenshot/                      # README screenshots + demo video
│   ├── SS1.png
│   ├── SS2.png
│   └── video.mp4
│
└── README.md
```

---

## 🔌 IPC surface

Everything the renderer can do is declared in `Frontend/src/preload/index.ts`. Nothing else is
reachable from the page.

| Channel | Direction | Purpose |
| --- | --- | --- |
| `win:minimize` / `win:maximize` / `win:close` | renderer → main | Custom title-bar controls |
| `open-external-url` | invoke | Open a link in the OS browser |
| `proc:checkDependency` | invoke | `git`, `docker`, `compose`, `dockerDaemon` probes |
| `lab:start` / `lab:stop` / `lab:status` | invoke | Drive and inspect the lab lifecycle |
| `lab:log` / `lab:status` | main → renderer | Streamed compose output and phase changes |
| `pty:spawn` / `pty:stdin` / `pty:resize` / `pty:kill` | mixed | Terminal lifecycle |
| `pty:data` / `pty:exit` | main → renderer | Terminal output and exit notification |

---

## 🔐 Security model

### Desktop app

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false` — the renderer never
  touches Node APIs directly.
- Only the `window.api` surface defined in the preload script is exposed.
- Repository names are sanitised (path traversal, `..`, leading dots, length) before being
  joined to the workspace path.
- Clones are shallow (`--depth 1`) and land in `app.getPath('userData')/repo`.
- Compose projects are namespaced (`cyberlab-*`) and torn down with `down -v`, so volumes
  from one experiment cannot leak into another.
- A session-state file lets the next launch clean up containers and workspaces left behind
  by a crash or forced quit.
- `GIT_TERMINAL_PROMPT=0` prevents clone commands from blocking on credential prompts.

### Catalog server

- Upload/edit/delete are protected by HTTP Basic Auth with separate realms; credentials are
  read from environment variables and never stored in the database.
- All lab fields are required and re-validated server-side before any SQL runs.
- Every query uses prepared statements (`better-sqlite3`) with bound parameters — the
  controller never concatenates user input into SQL.
- Link fields are parsed with the WHATWG `URL` parser, and GitHub fields are host-checked,
  so `javascript:` or off-site links never enter the catalog.
- Markdown brief links are restricted to `http(s)`, which keeps the renderer's
  `react-markdown` output plain.

> ⚠️ **Labs are intentionally vulnerable.** Run experiments only on a machine you own, and
> never expose lab containers to an untrusted network.

---

## 🩺 Troubleshooting

### Desktop app

| Symptom | Fix |
| --- | --- |
| Empty catalog / "Device is Offline" | Check `RENDERER_VITE_API_URL`, that the API is reachable, and that it returns an array (or `{ data: [] }`). |
| "Git is not installed" | Install Git and make sure it is on `PATH`. |
| "Docker daemon is not running" | Start Docker Desktop / `sudo systemctl start docker`; verify with `docker ps`. |
| "Docker compose is not installed" | Install the Compose v2 plugin — `docker compose version` must succeed. |
| "No docker compose file found" | The experiment repo needs `compose.yaml` / `docker-compose.yml` in root, `docker/` or `compose/`. |
| Terminal is blank / `[terminal unavailable]` | `node-pty` failed to build. Run `npm rebuild node-pty` (Linux needs `build-essential` + `python3`). |
| Lab stuck in "cloning" | Network/private repo. Private repos are unsupported because clones are non-interactive. |
| Port already in use | Another lab or service holds the port; stop it, then retry. |
| Leftover containers after a crash | Just relaunch — `recoverLabOnBoot` runs `compose down -v` and clears the workspace. |

### Catalog backend

| Symptom | Fix |
| --- | --- |
| `EADDRINUSE :5000` | Another process holds the port. Stop it, or start with `PORT=5001 npm start` and update `RENDERER_VITE_API_URL`. |
| Browser keeps asking for the password | Credentials must match `AUTH_USER` / `AUTH_PASS`. Restart the server after changing them, and clear the saved login for the host. |
| `AUTH_USER` / `AUTH_PASS` are `undefined` | The server does not read `.env` on its own — export the variables (see [Running the backend](#running-the-backend)) or pass them inline. |
| `better-sqlite3` fails to build | Install `build-essential` + `python3` (Linux) / VS Build Tools + Python (Windows), then `npm rebuild better-sqlite3`. |
| `SQLITE_BUSY` under heavy writes | WAL is enabled, but SQLite allows one writer. Retry the request; this app's write volume is tiny. |
| Database is locked / stale | Stop the server and delete `labs.db-wal` / `labs.db-shm`; the schema is recreated on the next boot. |
| Upload says a field is missing | Every field except the UUID `id` is mandatory — including the five Markdown URLs. |
| GitHub URL rejected | `github_url` must be `github.com`, and `github_issue_url` must contain `/issues`. |
| Catalog changes not visible in the app | The Home screen fetches once on mount — go back to Home, or restart `npm run dev`. |

---

## 🗺 Roadmap

- [ ] Per-experiment progress tracking and scoring
- [ ] Local/offline catalog cache
- [ ] Support for private repos via the system Git credential helper
- [ ] Lab snapshots & reset without re-cloning
- [ ] Automated UI smoke tests (Playwright for Electron)
- [ ] Move the catalog server to PostgreSQL for multi-user deployments
- [ ] Admin dashboard with usage stats (labs started, completion counts)

---

## 🤝 Contributing

1. Fork the repo and create a branch: `git checkout -b feat/my-change`.
2. Keep changes typed and scoped — `npm run typecheck && npm run lint` must pass.
3. Use conventional commit messages (`feat:`, `fix:`, `docs:` …).
4. Open a PR describing the change and how you tested it.

Bugs and ideas → [Issues](https://github.com/ybhavesh-0915/cyber-lab/issues).

---

## 📄 License

No license file is present yet. Until one is added, treat this repository as
**all rights reserved** and contact the maintainer before redistribution.

<div align="center">

Built for hands-on cybersecurity education at **CRCE** · powered by Electron, Express, SQLite, Docker and a lot of `docker compose down -v`.

</div>
