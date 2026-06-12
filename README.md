# Atomity Frontend Challenge

Animated single-section submission for Atomity's frontend engineering challenge.

## Submission

- GitHub repository: https://github.com/vinipux28/atomity-technical-task
- Live demo: https://atomity-technical-task.vercel.app/

## What I Built

I implemented Option A from the reference video, focused on the 0:30-0:40 cost allocation drilldown segment.
The section starts from a category-level allocation view and lets the user drill into products and then into
metric-level cost components.

I chose this segment because it maps cleanly to a real cloud optimization workflow:
high-level allocation, then focused investigation, then lower-level detail. It also gives enough room for motion,
state transitions, and responsive layout decisions without turning the task into a broad dashboard.

## Implementation Summary

- The app lives in `atomity-challenge/` and is built with Next.js, React, TypeScript, Tailwind CSS,
  Framer Motion, and TanStack Query.
- DummyJSON product data is fetched dynamically and transformed into a three-level hierarchy:
  categories, products, and metric-level allocation breakdowns.
- Clicking a category drills into its products.
- Clicking a product drills into price, weight, and stock-derived cost components.
- The 7D, 30D, and 90D controls rescale the summary, chart, and table values without changing the underlying data.
- Loading, error, and success states are all rendered explicitly.

## Animation Approach

- Framer Motion drives the entrance sequence, drilldown transitions, and staged count-up behavior.
- Shared layout transitions are used so hierarchy changes feel like a morph rather than a hard swap.
- Motion is staggered to keep the hierarchy readable as the section expands and contracts.
- `prefers-reduced-motion` is respected through `MotionConfig` and supporting CSS.

## Tokens And Styling

- Design tokens are defined as CSS variables in `src/app/globals.css` and mirrored in
  `src/tokens/colors.ts`.
- Components consume token values instead of scattering raw hex values through the codebase.
- Tailwind CSS handles layout and spacing utilities, while feature-specific dashboard styling lives in a scoped
  CSS module.
- Modern CSS is used intentionally where it helps the implementation:
  `clamp()`, logical properties, `color-mix()`, container queries, and `:has()`.
- Dark mode is supported through token overrides, with an explicit light/dark toggle in the section header and
  persistence in local storage.

## Data Fetching And Caching

- Data comes from DummyJSON:
  `https://dummyjson.com/products?limit=100&select=id,title,category,price,stock,weight,discountPercentage,rating,brand`
- TanStack Query handles fetching, caching, retry behavior, and stale state.
- Cached data keeps revisits fast and avoids unnecessary refetching when navigating within the section.
- The loading state mirrors the final chart/table structure to avoid layout jumps.

## Accessibility

- Semantic section, nav, chart group, and table markup are used throughout.
- Breadcrumbs, chart bars, and drilldown rows are keyboard accessible.
- Focus styles are visible and consistent.
- Chart meters expose `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` where appropriate.

## Libraries Used

- Next.js App Router for the page shell and routing model.
- React and TypeScript for component structure and domain typing.
- TanStack Query for public API data fetching and client cache behavior.
- Framer Motion for scroll and data reveal animation.
- Tailwind CSS for utility styling.

No pre-built UI component libraries or templates were used.

## Tradeoffs

- DummyJSON is not cloud data, so the app maps product fields into allocation metrics deterministically.
  That keeps the section dynamic while staying within the public API requirement.
- I kept the submission focused on a single section rather than expanding into a broader dashboard.
- The implementation favors clarity and motion quality over maximizing feature breadth.

## Run Locally

```bash
cd atomity-challenge
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verify

```bash
cd atomity-challenge
npx eslint src --max-warnings=0
npm run build
```

## What I Would Improve Next

- Add a small mocking layer for deterministic visual regression checks.
- Expand automated accessibility checks for the interactive drilldown states.
