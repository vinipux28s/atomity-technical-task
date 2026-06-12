# Atomity Frontend Challenge

Single-section implementation for Atomity's frontend engineering challenge. The app lives in
`atomity-challenge/` and implements Option A from the reference video, the 0:30-0:40 cost allocation
drilldown segment.

## Submission Links

- GitHub repository: add the public repository URL after pushing.
- Live demo: deploy from GitHub with Vercel and add the production URL here.

Deployment was not performed from this local environment. For Vercel, set the project root to
`atomity-challenge/`.

## Feature Choice

I chose Option A because it is closest to the core cloud optimization workflow: start with a high-level
allocation view, identify the heavy areas, then drill into lower-level detail. The implementation keeps
the clean green analytics language from the video, but maps DummyJSON product data into a three-level
hierarchy: product categories, individual products, and product metrics.

## Animation Approach

- Framer Motion powers the entrance, shared-layout drilldown, and number-counting animations.
- The allocation panel animates after the API-backed data is ready.
- Chart bars and table rows use shared layout transitions so hierarchy changes morph instead of hard-swapping.
- Chart bars use staggered, eased motion so the hierarchy resolves in a clear order.
- `prefers-reduced-motion` is respected through `MotionConfig` and global CSS that reduces animation and
  transition duration.

## Tokens And Styling

- Design tokens are defined as CSS variables in `src/app/globals.css` and mirrored in
  `src/tokens/colors.ts`.
- Components use token variables rather than scattered raw color values.
- Tailwind CSS is used for layout utilities, while the feature-specific dashboard styling lives in a
  scoped CSS module.
- Modern CSS is used intentionally: `clamp()`, logical properties, `color-mix()`, container queries,
  `:has()`, and native CSS nesting-compatible output from the build.
- `:has()` is used to dim non-active table rows and bars while keeping the hovered or focused item emphasized.
- Dark mode is supported through token overrides.

## Data Fetching And Caching

- Data is fetched from DummyJSON products:
  `https://dummyjson.com/products?limit=100&select=id,title,category,price,stock,weight,discountPercentage,rating,brand`.
- TanStack Query handles caching, stale state, retry, and refetch behavior.
- Query caching keeps revisits instant and avoids flashing the loading skeleton when navigating back up the hierarchy.
- Product categories form the top level; total cost is the sum of product prices in that category.
- Clicking a category column drills into individual products in that category.
- Clicking a product column drills into metric-level cost components: price maps to CPU, weight maps
  to RAM, and stock maps to Storage.
- The 7D, 30D, and 90D range control rescales the visible summary, chart, and table values.
- Loading, error, and success states are rendered explicitly.
- The loading state mirrors the real chart and table structure to avoid layout jumps.
- Query defaults cache data for fast revisits and avoid redundant refetching on window focus.

## Libraries Used

- Next.js with the App Router for the page shell.
- React and TypeScript for component structure and domain typing.
- TanStack Query for public API data fetching and client cache behavior.
- Framer Motion for scroll and data reveal animation.
- Tailwind CSS for utility styling.

No pre-built UI component libraries, templates, or shadcn/MUI/Chakra-style components are used.

## Accessibility

- Semantic section, navigation, chart group, and table markup are used throughout.
- Breadcrumbs, chart bars, and drilldown rows are keyboard accessible.
- Chart meters expose `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` for assistive tech.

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

Responsive checks were performed at desktop, tablet, and mobile widths.

## Tradeoffs

- DummyJSON is not cloud data, so the data layer deterministically maps product fields into allocation
  metrics. This keeps the UI dynamic while staying within the public API requirement.
- Deployment is documented but not completed locally; the live URL should be added after Vercel deployment.
- With more time, I would add an explicit light/dark toggle and a small API mocking layer for deterministic
  visual regression checks.
