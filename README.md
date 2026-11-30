# ReelTone Stream

ReelTone’s Next.js viewer app. Use Node.js 24. Run commands from this directory.

```sh
npm ci
npm run dev
```

`npm run lint`, `npm run typecheck`, and `npm run build` check the app. Use `npm run dev -- --port 3102` to run it beside ReelTone Server on port 3000.

## Docker

The [shared Compose stack](../reeltone-util/README.md#local-development) runs Stream on port 3102 with Reviews and the NestJS server. To run Stream on its own from this repository, start in Demo with the bundled catalog and playback clip.

```sh
docker compose up --build -d --wait
```

For development with Fast Refresh, use the development target and its source mounts.

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d --wait
```

Set `STREAM_LOCAL_PORT` to override the host port. For Live in standalone Docker, put the container-reachable API and Auth addresses in `.env.local` and run `docker compose --env-file .env.local up --build -d --wait`. Util supplies the internal addresses when running the shared stack.

## Pages and source layout

| Area | Contents |
| --- | --- |
| `src/app/(browse)/` | Home, Movies, TV Shows, Documentaries, collections, Search, My List, and Settings |
| `src/app/(browse)/titles/[slug]/` | Shareable title details with title-specific metadata |
| `src/app/(browse)/@modal/` | Title dialogs opened from browsing while the underlying page stays in place |
| `src/app/(playback)/watch/[playableId]/` | One watch route for movies, episodes, and CSV video IDs with DASH manifests, with Cinema Mode and Standard view |
| `src/features/catalog/` | CSV import, editorial metadata, collections, filtering, cards, and title details |
| `src/features/library/` | Browser-local My List, viewing progress, and recent searches |
| `src/features/playback/` | dash.js integration, timeline, controls, and track settings |
| `src/features/account/` | ReelTone sign-in, viewing mode, and preferences |
| `src/components/` and `src/styles/` | Shared navigation, actions, design tokens, and global styles |
| `public/` | Local brand and catalog artwork |

App Router Server Components render the public catalog. Client Components handle interactivity. CSS Modules keep styles with their features. Inter and Manrope are served with the app.

## Live, Demo, and sign-in

Switch modes from the header. Live reads published titles and DASH URLs from the configured `REELTONE_SERVER_URL`. Demo uses metadata from `data/mock_data.csv`, editorial samples, and a locally bundled DASH clip. My List, resume progress, preferences, and recent searches remain in this browser with separate state for each mode.

ReelTone sign-in is available in **Settings** in Live mode. The live catalog remains available to guests. Register a confidential Stream client in the server’s `OIDC_CLIENTS` with the Stream origin followed by `/api/auth/callback`. Set the matching Stream client ID and secret and a separate Stream session secret in the Stream environment. See `.env.example` for local values. Use `STREAM_AUTH_INTERNAL_URL` when Stream reaches Auth over a private address and retain the public issuer in `STREAM_AUTH_ISSUER`.

The browser fetches Live DASH manifests and segments from the delivery origin. Configure CORS for the Stream origin on the playback storage account.

## Featured artwork

The Quiet Tide backdrop is `public/artwork/editorial-quiet-tide.jpg`. It was created with the built-in image generation tool using this prompt.

> Use case: photorealistic-natural. Asset type: wide cinematic backdrop for the featured film The Quiet Tide, displayed in an understated premium streaming service. Make an original atmospheric 2.35:1 widescreen film still of a lone woman in a weathered dark rust raincoat standing on a grass-covered rocky promontory on the right third of the frame, looking toward a small distant lighthouse on the far right coast at late blue hour. A little warm beacon light in drifting sea fog, giant deep slate turquoise ocean, damp dark emerald coastal grasses, low low-key clouds, a dim silvery strip of water. Wide realistic 35mm anamorphic photography, grounded natural textures, premium independent cinematic drama, believable scale and understated cool grading. Keep the left half visually quiet with dark mist and subdued low-contrast ocean to support white interface copy. Put the principal silhouette between 65 and 78 percent of the image width so mobile cropping also works. The image is artwork only, no text, logo, watermark, graphic layout or decorative borders. Use a widescreen landscape output.

See the [Product UI & Design System Specification](references/docs/Product%20UI%20%26%20Design%20System%20Specification.pdf) for the viewer experience and visual design.
