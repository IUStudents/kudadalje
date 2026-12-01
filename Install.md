# Install.md — Ubuntu manual install for KudaDalje

Run these commands yourself on your Ubuntu laptop, in order, in a terminal. Do not ask Fable to run them. Fable only adds project files after you have run them.

Project folder used below:

```
/home/admir/Documents/IUS/Semester5/CS412_Web_App_Dev/Project/kudadalje
```

If your folder is different, replace that path in the cd command only.

## 0. Check what you already have

```
node -v
npm -v
git --version
```

You need Node 20.3 or newer. Astro and Tailwind v4 work best on Node 22 LTS. If node -v shows v18 or older, or command not found, do section 1. If it already shows v22, skip to section 2.

## 1. Ubuntu prerequisites and Node 22 LTS

```
sudo apt update
sudo apt install -y curl git build-essential
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

Expected: node v22.x, npm v10.x. If apt asks about a config file, keep your current version unless you know you changed it.

Alternative, only if you already use nvm: install Node 22 with nvm, then run nvm use 22 in every new terminal. Do not mix nvm Node and apt Node in the same project.

## 2. Go to the project folder and initialise npm

The folder currently has no package.json. These commands create it.

```
cd /home/admir/Documents/IUS/Semester5/CS412_Web_App_Dev/Project/kudadalje
npm init -y
```

## 3. Install Astro, React and Tailwind v4 — in this order

```
npm install astro
npm install @astrojs/react react react-dom
npm install -D tailwindcss @tailwindcss/vite
```

What each line does:
- astro: the Astro framework and dev server
- @astrojs/react, react, react-dom: React islands inside Astro
- tailwindcss and @tailwindcss/vite: Tailwind CSS v4, Vite plugin only, no tailwind.config.js

## 4. Install TypeScript types

```
npm install -D typescript @types/react @types/react-dom @types/node
```

## 5. Install Fastify — backend, separate from the header

```
npm install fastify
```

Fastify is the API server. It is not used by the Mobile Homepage Light Header. Do not import Fastify into Astro components. The server entry point will be server/index.mjs, created by Fable.

Optional, only if you need CORS or static files in Fastify later:

```
npm install @fastify/cors @fastify/static
```

Do not install these now unless you know the API needs them.

## 6. Fonts — optional, local packages

Only run this if you answer Q7 in .ai/MobileHomepageLight_Header.md with local fonts. Otherwise skip it and use the Google Fonts link Fable adds to BaseLayout.astro.

```
npm install @fontsource-variable/fraunces @fontsource/dm-sans
```

## 7. Verify the install

```
npx astro --version
npm list astro react react-dom tailwindcss fastify
ls node_modules | head
```

Then start the dev server once, to prove it runs. It will fail on missing config until Fable creates astro.config.mjs and src/pages/index.astro — that is expected on the first run. Stop it with Ctrl+C.

```
npm run dev
```

If npm run dev says missing script dev, add the scripts below to package.json first, then run it again. Fable will add them when it creates the project files, but you can add them now:

```
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview"
  }
}
```

Do not edit package.json by hand except for this scripts block. Let npm manage dependencies and versions.

## 8. Config Fable will create after install — for reference only

You do not need to create these files. Fable creates them from .ai/MobileHomepageLight_Header.md. They are listed here so you can check the install worked.

astro.config.mjs — Astro with react and the Tailwind Vite plugin:

```
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()]
  }
});
```

src/styles/global.css — Tailwind v4 entry point:

```
@import 'tailwindcss';
```

Fable adds the @theme tokens for colours and fonts from the Figma spec to this file.

## 9. Troubleshooting

- node: command not found after section 1: close the terminal, open a new one, run node -v again. If it still fails, run section 1 again and check for apt errors.
- npm ERR EACCES or permission denied: do not use sudo with npm install. Fix npm permissions or reinstall Node from section 1. Do not run npm as root.
- npm install is slow or times out: run npm cache clean --force once, then run the failed npm install line again. Do not run all installs in one line — keep them separate so a failure is easy to find.
- astro version is old: run npm install astro@latest, then npx astro --version again.
- Port 4321 already in use on npm run dev: stop the other Astro dev server, or run npm run dev -- --port 4322 for this project only.
- Fastify will not start: it is a separate server. Do not run it with npm run dev. Fable will add a separate start command for server/index.mjs when the API is built.

## 10. Full command list — copy in order

```
sudo apt update
sudo apt install -y curl git build-essential
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
cd /home/admir/Documents/IUS/Semester5/CS412_Web_App_Dev/Project/kudadalje
npm init -y
npm install astro
npm install @astrojs/react react react-dom
npm install -D tailwindcss @tailwindcss/vite
npm install -D typescript @types/react @types/react-dom @types/node
npm install fastify
npx astro --version
npm run dev
```

After section 10, tell Fable: install done, then answer Q1 to Q10 in .ai/MobileHomepageLight_Header.md section 9.
