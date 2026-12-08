# AGENTS.md

- Dedicated event albums use CDN pointer-backed photo data and prepare original image blobs before a separate download click. Why: downloads retain user activation on mobile and event albums do not depend on the general gallery feed.
- The December album grid uses a separate CDN WebP preview map; only the first preview is eager/high priority, while enlarged views and downloads use original URLs. Why: phone browsing transfers less data without reducing downloadable photo quality.
- December gallery entries and site highlights derive from the dedicated album data; merge them with the main gallery's remote feed at presentation time. Why: all surfaces reuse the same originals without duplicate storage records or dependence on a feed request.

- Homepage event invitations use a campaign flag enabled only after approval and an explicit preview query; persist a campaign-specific seen marker before opening, defer while entering data or in hidden tabs, and stop at event start. Why: review must precede activation and returning visitors must not receive repeat interruptions.
- Nearby-city workshop pages share one page and city data array, including static preview metadata; all directions and registrations point to the actual event venue and form. Why: location targeting must never imply a separate event in each city.
- December event metadata and structured data share one data module; the route HTML renderer supplies visible pre-JavaScript details in generated route HTML. Why: crawlers and visitors without JavaScript need the same verified date, venue, and registration destination as the React page.

- Thought Leadership papers are data entries in `src/data/thoughtLeadership.ts`, rendered by one shared paper page at `/thought-leadership/:slug`. Why: adding a paper should never need a new page file, and published slugs stay stable for op-ed links.
- Hosted PDFs go in `public/papers/` and the entry's `pdfUrl`/`pdfHostedLocally` are updated. Why: the download button switches from an external link to a direct download automatically.
- The Thought Leadership hub grid is driven only by the `library` array in `src/data/thoughtLeadership.ts`; filter chips and "Coming soon" fillers are derived from it. Why: adding a paper, article, talk, or framework is a single array edit.
- Event question helpers answer only from a fixed facts block inside their backend function, return a structured status, and save every question (with optional visitor email for unanswered ones) to `workshop_questions`. Why: the AI must never invent event details, and the team must see what it could not answer.
