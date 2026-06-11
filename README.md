# Sollob Try-On Demo

`sollob-tryon` is the production-ready demo application for **sollob tryon**.
It is a mobile-first React + Vite web app designed to be deployed as a static
frontend on `tryon.sollob.com`.

## Features

- React, TypeScript, and Vite
- Device camera access with front/rear switching
- Camera device selector
- MediaPipe Face Landmarker running in video mode
- Debug landmark overlay support for development
- Smoothed, face-scaled virtual earring placement with transparent PNG support
- Smoothed necklace placement anchored from face landmarks
- Category-based product catalog with real-time product switching
- Production try-on mode with screenshot capture, before/after comparison, and fit controls
- On-device processing with no backend or uploads

## Setup

Requirements:

- Node.js 20+ or 22+
- A modern browser with camera support

Install and start the development server:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite and allow camera access. Camera access requires `localhost` or HTTPS.

## Commands

```bash
npm run dev       # Start the Vite development server
npm run build     # Type-check and create a production build
npm run lint      # Run ESLint
npm run preview   # Preview the production build
```

## Production Build

Create a deployable static bundle:

```bash
npm run build
```

Vite outputs the production files to `dist/`. Deploy the contents of `dist/`
behind HTTPS on `tryon.sollob.com` so mobile browsers can access the camera.

If the app will be served from the subdomain root, the current Vite config is
already correct. If it will be served from a nested path later, update the
Vite `base` setting before building.

## Architecture

```text
src/
  components/  UI and camera preview components
  data/        Product configuration
  hooks/       Camera lifecycle and tracking loop hooks
  services/    Browser camera API wrapper
  vision/      MediaPipe initialization and canvas rendering
  pages/       Top-level application pages
  types/       Shared camera and tracking types
```

The MediaPipe WASM runtime and face landmarker model are loaded from pinned
public URLs when the app starts. The video stream and inference results remain
in the browser.

## Earring Renderer

`EarringRenderer` is an imperative canvas overlay designed for real-time updates
without React re-rendering on every camera frame.

```tsx
const productRendererRef = useRef<ProductRendererHandle>(null);

<EarringRenderer
  ref={productRendererRef}
  leftEarringSrc="/assets/left-earring.png"
  rightEarringSrc="/assets/right-earring.png"
  showLeft
  showRight
  smoothing={0.28}
/>
```

Pass each landmark frame to `earringRendererRef.current?.render(frame)`. The
renderer estimates both ear attachment points, scales earrings from face width,
rotates them with head roll, smooths transforms, and briefly holds the last
stable pose during missed detections. PNG transparency is preserved.

The pose-aware placement model estimates yaw, pitch, and roll from stable face
landmarks and MediaPipe's facial transformation matrix. It adjusts each ear
independently for perspective depth, smooths position/scale/rotation
separately, and hides the far-side earring past a 60-degree yaw.

## Products and Categories

Products are configured in `src/data/products.ts` with the shared
`ProductCategory` enum and `Product` model:

```ts
{
  id: "gold-orbit",
  name: "Gold Orbit",
  imageUrl: "/assets/gold-drop-earring.png",
  category: ProductCategory.Earring,
}
```

Product PNGs are preloaded and cached. Selecting a product swaps the renderer
asset without restarting the camera or face tracking pipeline. `ProductRenderer`
routes the selected product by category. `EarringRenderer` and
`NecklaceRenderer` are implemented today, while the other categories remain
wired for future expansion.

`NecklaceRenderer` is now implemented for the `necklace` category and uses the
chin center plus face width to place and scale the necklace under the neck with
smoothed position, scale, and roll-based rotation.

## Production Mode

The production interface keeps face tracking and pose estimation invisible.
Only the camera preview, rendered jewelry, product selector, screenshot button,
and press-and-hold before/after comparison control are shown.

Customer-facing fit controls let the user adjust size and placement without
exposing technical sliders or debug JSON. Product defaults remain in the
catalog, while temporary per-session user adjustments are applied live on top.

## Browser Notes

- Use HTTPS when testing on a phone over a network.
- iOS Safari and Android Chrome require a user camera permission prompt.
- Available camera labels appear after camera permission is granted.
- Performance depends on device GPU, camera resolution, and browser.
