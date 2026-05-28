# Leads Activity Prototype — Implementation Plan

## Overview
High-fidelity interactive prototype of the G2 Leads Activity page (`/g2-seller-solutions/leads`).
Vite + React, elevate-g2 design system, vendor-admin-shell navigation, localStorage persistence, GitHub Pages deploy.

**Interaction depth**: Functional (filters, sorting, pagination, route-based detail view, share link copy)
**Data**: ~25 dummy leads with realistic companies, industries, and request types
**Nav type**: vendor-admin-shell (my.g2 dashboard sidebar)

---

## Production Reference

- Screenshot (main): `.sisyphus/evidence/production-screenshots/leads-activity-main.png`
- Screenshot (detail): `.sisyphus/evidence/production-screenshots/leads-detail-page.png`
- DOM snapshot captured via Playwright (full structure in session)

### Production Page Structure (from screenshots + DOM)

**Main page (`/leads`):**
1. Breadcrumbs: Home / Buyer Activity / Leads Activity
2. "Learn more about Leads Activity ↗" link (top right, aligned with breadcrumbs)
3. H1: "Leads Activity"
4. Description paragraph
5. Date range pills: 30 Days | 90 Days | **6 Months** (active) | 1 Year | Custom
6. "Lead filters" label
7. Request type dropdown (label "Request type", select defaulting to "All") + Email Contains searchbox (with search icon) + "Clear filters" link
8. Results bar: "8 Leads results found" (left) + "Download Leads" link (right)
9. Table columns: Lead | Industry | Request type | Submission date | (See details link) | (Share icon)
10. Each Lead cell shows: "Company: {name}" + "Company Size: {size}"

**Detail page (`/details?uuid=...`):**
1. Breadcrumbs: Home / Buyer Activity / Leads Details
2. "Learn more about Leads Activity ↗" link
3. H1: "Leads Details"
4. Description paragraph
5. Card with:
   - "Copy link to lead" button (top right)
   - "Lead for G2 Buyer Intent" title
   - "Created {time ago} when {name} {action}" subtitle
   - HR divider
   - Two-column grid:
     - Left: Company name, Company Size, Industry → then "Individual Info" section (First Name, Last Name, Business Email, Company, Country)
     - Right: "Created Date" section (full timestamp) → then "Custom Fields" section (Job Title, Company HQ Country)
   - "Remote IP Details" section (City, Country, Country Iso, Continent, Continent Iso, State, State Iso)

---

## Wave 1: Foundation (Scaffold + Data + CSS)

### Task 1.1: Project Scaffold
- `npm create vite@latest . -- --template react`
- Install: `react-router-dom`
- Create `vercel.json` with SPA rewrite: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- Create `vite.config.js` with base path for GitHub Pages
- Directory structure:
  ```
  src/
    components/       # Shared components
    pages/            # Page components
    data/             # Dummy data
    styles/           # CSS files
    store.js          # State management
    App.jsx           # Router + Shift+R handler
    main.jsx          # Entry point
  public/
    logos/             # G2 logos from elevate-lite
  ```

### Task 1.2: Dummy Data Generation
**File**: `src/data/leads.js`
- Generate 25 lead objects with parameterized seed
- Fields per lead:
  ```js
  {
    uuid: string,           // crypto.randomUUID() style
    company: string,        // from company list
    companySize: string,    // "11-50 employees", "51-200", "201-500", "501-1000", "1001-5000", "5001-10000"
    industry: string,       // from industry list (≥8 unique)
    requestType: string,    // context enum: "Downloaded a document", "Requested to be contacted", "Requested a demo", "Started a free trial", "Requested a custom quote"
    submissionDate: Date,   // random within last 6 months
    // Detail page fields:
    firstName: string,
    lastName: string,
    email: string,
    country: string,        // 2-letter code
    jobTitle: string,
    companyHqCountry: string,
    remoteIp: {
      cityName: string,
      countryName: string,
      countryIsoCode: string,
      continentName: string,
      continentIsoCode: string,
      stateName: string,
      stateIsoCode: string,
    }
  }
  ```
- Industries: Computer Software, Information Technology and Services, Market Research, Financial Services, Healthcare, Education, Marketing and Advertising, Human Resources
- Companies: Mix of real-sounding names (G2, Virima, Cezanne HR, Roots Analysis, TechFlow, Meridian Labs, etc.)
- Request types weighted: ~60% "Downloaded a document", ~30% "Requested to be contacted", ~10% other

### Task 1.3: CSS Integration
- Copy `{ELEVATE_G2}/dist/elevate.css` → `src/styles/elevate.css`
- Copy `{ELEVATE_G2}/src/css/theme-vars.css` → `src/styles/theme-vars.css`
- Extract vendor-shell CSS (lines 10-810) from `{ELEVATE_LITE}/components/templates/navigation/vendor-admin-shell.html` → `src/styles/vendor-shell.css`
- Add nav link specificity override:
  ```css
  .vendor-shell__submenu-link,
  [elv] .vendor-shell__submenu-link {
    color: rgba(255, 255, 255, 0.76);
    text-decoration: none;
  }
  ```
- Create `src/styles/leads.css` for page-specific styles (table, filters, detail card)
- Import order in main.jsx: theme-vars → elevate → vendor-shell → leads
- Google Fonts link for Figtree (via index.html `<link>`)
- Copy G2 logos from `{ELEVATE_LITE}/assets/logos/` → `public/logos/`

---

## Wave 2: Shell + State + Shared Components

### Task 2.1: Vendor-Admin Shell (Layout.jsx)
**See**: `.sisyphus/evidence/production-screenshots/leads-activity-main.png`
**Source**: `{ELEVATE_LITE}/components/templates/navigation/vendor-admin-shell.html` (lines 815-1030 HTML, lines 1146-1187 JS)

- Port the ENTIRE HTML structure to JSX
- Convert: `class=` → `className=`, SVG attributes (clipRule, fillRule, strokeWidth)
- Keep ALL SVG icon paths exactly as-is
- Port accordion JS to React useState (expanded nav sections)
- Sidebar nav items (from production DOM snapshot):
  - Home
  - Product Profile
  - Reviews (NEW badge)
  - Buyer Activity (expandable):
    - Track Your Prospects
    - Profile Visitors
    - **Buyer Intent** (sub-section header):
      - Your Signals
      - Notifications
      - G2 Activate (LABS badge)
    - **Leads** (sub-section header, expanded by default):
      - **Leads Activity** ← active
      - Lead Form
      - Lead Emails
      - Lead Webhooks
      - CTA Settings
  - G2 Advertising
  - Marketing Content
  - Analytics
  - Market Intelligence
  - Custom Research (NEW badge)
  - Integrations
  - ROI
  - Competitive Pulse (BETA badge)
  - Account
  - View product on G2.com
- Headnav bar: G2 Buyer Intent logo + dropdown, Quick nav search, Invite Teammate, Support, User avatar (TH)
- `[elv]` attribute on root div in App.jsx
- Collapsed/expanded toggle via `is-expanded` class

### Task 2.2: State Management (store.js)
```js
const STORAGE_KEY = 'leadsActivityState';
// ES module pattern with useSyncExternalStore
export function getState() { ... }
export function setState(updater) { ... }
export function resetState() { ... }
export function subscribe(listener) { ... }
export function useStore(selector) { ... }
```
- Initial state: `{ dateRange: '6mo', requestTypeFilter: 'all', emailFilter: '', sortField: 'submissionDate', sortDirection: 'desc' }`
- Shift+R reset handler in App.jsx

### Task 2.3: App Router (App.jsx)
- Routes:
  - `/leads` → LeadsActivity page (default)
  - `/leads/details/:uuid` → LeadDetails page
  - `/` → redirect to `/leads`
- Wrap in Layout.jsx
- Shift+R reset handler

---

## Wave 3: Page Assembly

### Task 3.1: Leads Activity Page
**See**: `.sisyphus/evidence/production-screenshots/leads-activity-main.png`

**Structure** (top to bottom):
1. **Breadcrumbs**: `Home / Buyer Activity / Leads Activity` — plain links + text dividers
2. **Learn more link**: Right-aligned, "Learn more about Leads Activity" + external link icon — links to `#`
3. **Page title**: `<h1>Leads Activity</h1>` — large heading
4. **Description**: Paragraph of body text
5. **Date range pills**: Horizontal row of link-styled pills
   - "30 Days", "90 Days", "6 Months" (default active), "1 Year", "Custom"
   - Active pill: filled dark background with white text (like a button)
   - Inactive pills: plain text links
   - Clicking changes active pill + filters table data by date range
6. **Lead filters section**:
   - "Lead filters" label (bold, above the filters)
   - Row: Request type select (label above, `<select>` with "All" + context values) | Email Contains (label above, search input with magnifying glass icon) | "Clear filters" link (right-aligned, purple text)
   - Request type options: All, Downloaded a document, Requested to be contacted, Requested a demo, Started a free trial, Requested a custom quote
7. **Results bar**: "N Leads results found" (left) | "Download Leads" link (right, purple text)
8. **Table**:
   - Headers: Lead | Industry | Request type | Submission date | (no header for actions)
   - Each header is a sort link (click toggles asc/desc)
   - Lead cell: Two lines — "Company: {name}" and "Company Size: {size}" (both as list items)
   - See details: "See details ›" link (purple, right side)
   - Share: Clipboard icon button with tooltip "Share this lead link"
   - Row hover: subtle background change
9. **Pagination**: Bottom, showing page numbers + prev/next

**Functional behaviors**:
- Date range pills filter leads by submission date range
- Request type dropdown filters by context
- Email search filters by email contains (case-insensitive)
- Column headers sort ascending/descending
- "Clear filters" resets all filters to default
- All filter/sort state persisted to localStorage
- Pagination: 25 per page

### Task 3.2: Lead Details Page
**See**: `.sisyphus/evidence/production-screenshots/leads-detail-page.png`

**Structure**:
1. **Breadcrumbs**: `Home / Buyer Activity / Leads Details`
2. **Learn more link**: Same as main page
3. **Page title**: `<h1>Leads Details</h1>`
4. **Description**: "Behold: Below are the details on your new lead..."
5. **Detail card** (white background, rounded, subtle border):
   - **Top right**: "Copy link to lead" link with clipboard icon
   - **Title**: "Lead for G2 Buyer Intent"
   - **Subtitle**: "Created {relative time} when **{firstName} {lastName}** {action}"
   - **HR divider**
   - **Two-column grid**:
     - Left column:
       - **Company section**: Company name (bold header), "Company Size: {size}", "Industry: {industry}"
       - **Individual Info section** (bold header): "First Name: {val}", "Last Name: {val}", "Business Email: {val}", "Company: {val}", "Country: {val}"
     - Right column:
       - **Created Date section** (bold header): Full formatted timestamp (e.g., "March 12, 2026 05:14 AM CDT")
       - **Custom Fields section** (bold header): "Job Title: {val}", "Company HQ Country: {val}"
   - **Remote IP Details section** (full width, below grid): "City Name: {val}", "Country Name: {val}", "Country Iso Code: {val}", "Continent Name: {val}", "Continent Iso Code: {val}", "State Name: {val}", "State Iso Code: {val}"

**Functional behaviors**:
- "Copy link to lead" copies a share URL to clipboard (show tooltip "Copied!")
- Back navigation via breadcrumb links
- Data sourced from dummy data by UUID param

---

## Wave 4: QA + Deploy

### Task 4.1: Visual QA Gate
- Start dev server
- Screenshot each page/state via Playwright
- Compare against production screenshots
- Fix any critical/major visual differences
- Verify all functional behaviors work

### Task 4.2: GitHub Pages Deploy
- Configure `vite.config.js` base path
- Build and deploy
- Verify all routes work on deployed URL

---

## Must NOT Do
- No Material Symbols icons where production uses inline SVGs (copy exact SVG paths from vendor-admin-shell)
- No `overflow: hidden` on containers with dropdown children
- No inline styles where CSS tokens exist
- No `as any` or type suppressions
- No NavLink `to="#"` for placeholder nav items (use plain `<a href="#">`)
- No extra padding in content area (vendor-shell already adds padding)
- No yellow alert banner (excluded per user)
- No "Continue Profile Setup" widget (excluded)
- No Custom date picker calendar (button present but non-functional)
