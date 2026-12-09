# Local frontend setup on Ubuntu

Use Node.js 24 to match CI and the frontend Docker image. If you use nvm, run `nvm install 24` and `nvm use 24`. Check your installation with `node --version` and `npm --version`.

From the repository root, install the shared development tools and then the frontend dependencies from their respective lockfiles.

```sh
npm ci
cd frontend
npm ci
npm run check
npm run dev
```

Open the local URL printed by Vite. Stop the dev server with Ctrl+C. The [frontend agent guide](../AGENTS.md) lists the lint, typecheck and production build commands.
