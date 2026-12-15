# James Carl Enquig — Developer Portfolio

Personal portfolio for James Carl Enquig, an aspiring junior web developer. The site showcases his projects, technical skills, and learning journey, with a downloadable résumé and a contact form.

## Features

- Project case studies for the TMC Entrance Examination Answer Sheet Recognition and Scoring System and InternTrack, an offline-first internship-hours tracker.
- A **Now** band that summarizes the current project, focus, and availability from the shared portfolio data.
- Interactive 3D skills explorer with category filters and a fallback for browsers without WebGL.
- Vibrant and minimalist themes, a GitHub contributions calendar, and a contact form powered by Web3Forms.
- **Jamelet**, a portfolio concierge that answers questions about James, suggests relevant sections, and can stream answers from a configured AI provider.

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Three.js via React Three Fiber and Drei.

## Run locally

Use Node.js 24 and npm. From the repository root, run:

```sh
cd my-portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. The Vite dev server serves the frontend. Jamelet uses its built-in answers when `/api/chat` is unavailable. To exercise the serverless route locally, run the [Vercel CLI's `vercel dev` command](https://vercel.com/docs/cli/dev) from the linked application directory, or use a Vercel preview deployment.

## Configure Jamelet

Jamelet answers curated questions locally and uses the shared portfolio data for its fallback replies. With a provider configured, eligible questions go through `POST /api/chat`. The server streams the reply and selects any navigation buttons from a fixed list based on the visitor's question. In the widget, type `/help` for commands such as `/projects`, `/skills`, and `/clear`.

Set these variables in the server environment:

| Variable | Purpose |
| --- | --- |
| `AI_API_KEY` | Provider API key. Leave unset to use built-in replies. |
| `AI_PROVIDER` | `openai` (default), `groq`, `gemini`, `openrouter`, or `custom`. |
| `AI_MODEL` | Model ID. Built-in providers have defaults. Required for `custom`. |
| `AI_BASE_URL` | Full OpenAI-compatible chat completions endpoint URL. Required for `custom` and optional for built-in providers. |

Keep `AI_API_KEY` server-side. Avoid using a `VITE_` prefix for secrets because Vite exposes those variables to client code. When a request is routed to an AI provider, the current message and up to six recent chat messages are sent to that provider.

## Project structure

| Path | What to update |
| --- | --- |
| [`shared/portfolio.ts`](shared/portfolio.ts) | Profile, skills, learning milestones, project details, contact links, and curated Jamelet answers. |
| [`shared/jamelet-concierge.ts`](shared/jamelet-concierge.ts) | Topic matching, built-in replies, and suggested actions shared by the browser and API. |
| [`src/components/`](src/components/) | Portfolio sections, chat widget, and interactive UI. |
| [`DESIGN.md`](DESIGN.md) | Design tokens, contrast rules, motion, z-index scale, and component recipes. |
| [`docs/ui-audit.md`](docs/ui-audit.md) | Accessibility and UX audit with fixed and deferred findings. |
| [`src/data/techStack.ts`](src/data/techStack.ts) | Skill icons, colors, and 3D node positions. Update this alongside the shared skills list when adding a technology. |
| [`api/`](api/) | Chat request handling, provider configuration, and Jamelet's system prompt. |
| [`public/JamesResume.pdf`](public/JamesResume.pdf) | Résumé served by the portfolio. Replace this file to update the download. |

Project screenshots live in [`src/assets/`](src/assets/) and are mapped in [`Projects.tsx`](src/components/Projects.tsx). Update the contact form's Web3Forms configuration in [`Contact.tsx`](src/components/Contact.tsx) if the recipient changes.

## Build and deploy

Run these checks from `my-portfolio`:

```sh
npm run lint
npx tsc -p api/tsconfig.json --noEmit
npm run build
npm run preview
```

The build type-checks the frontend and writes static assets to `dist/`. The API has its own TypeScript configuration, so check it separately. The preview command serves the built frontend locally.

For [deployment on Vercel](https://vercel.com/docs/frameworks/frontend/vite), import the repository, set the Root Directory to `my-portfolio`, and select the Vite preset. Use `npm run build` as the build command and `dist` as the output directory. Add the server environment variables to the Preview or Production environment where you want AI responses. After deploying, open Jamelet and confirm that `POST /api/chat` returns a response in the browser's Network panel. The widget can display a built-in answer even when the endpoint is unavailable.
