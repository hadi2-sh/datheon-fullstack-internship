# Task Manager

A dependency-free task manager built with HTML5, CSS3 and ES modules.

## Features
- Create, read, update, delete tasks
- Categories: Work, Personal, Study (colour-coded)
- Due dates with overdue highlighting, completion toggle
- Filters: All / Active / Completed, plus live search
- Drag-and-drop reordering, persisted in `localStorage`
- Responsive, dark-mode aware, reduced-motion friendly

## Tech stack
Vanilla JavaScript (ES2022 modules), CSS custom properties, Node's built-in test runner, Nginx, Docker, GitHub Actions.

## Structure
```
task-manager/
├── src/ index.html, styles.css, app.js (UI), logic.js (pure logic), storage.js
├── test/logic.test.js
├── scripts/build.js        # checks index.html asset references
├── Dockerfile, nginx.conf, docker-compose.yml
├── netlify.toml, .env.example, .gitignore, .dockerignore
```

## Local setup
```bash
cd task-manager
npm test
npm start            # http://localhost:8080
```

## Docker
```bash
docker compose up --build   # http://localhost:8080, health: /health
```

## CI/CD
`.github/workflows/task-manager.yml` runs on pushes/PRs touching `task-manager/`: unit tests, build check, Docker image build, then starts the container and curls `/health`.

## Deployment (free)
Netlify: import the GitHub repo, set base directory `task-manager` (publish dir `src` comes from `netlify.toml`). No secrets are required.

## Screenshots
![Desktop](docs/desktop.png) ![Mobile](docs/mobile.png)
