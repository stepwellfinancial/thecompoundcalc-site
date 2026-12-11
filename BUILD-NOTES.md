# Calc polish 10 Dec 2026: build notes

Branch calc-polish-2026-12-10, from origin/main 83c5f44. Written UNRUN: no server, browser, check script or test was run. Quinn reads it before any run; Knox PASS is needed before any push.

## Hash-checked files
app.js, calc.js, styles.css, scenario.js, saved.js and shared.sha256 are untouched (git shows no change to them). No formula, rounding rule, limit or number changed.

## Files changed
- site/index.html and the five worked-example pages (100-a-month-for-20-years, 10000-for-10-years, compound-vs-simple-interest, daily-compound-interest-calculator, how-long-to-double-money): see items below.
- site/404.html: footer "not financial advice" sentences only.
- New: site/extras.js, site/extras.css, site/print.css, BUILD-NOTES.md.

## Item 1: "not financial advice" removed
Every occurrence on all 7 pages (disclaimer panel, body paragraphs, both footer lines, 404). Footer line 1 now "Money education and free tools."; footer line 2 now "For education only." (kept: it is not the banned phrase; delete it if Ernie wants the line gone). The results-panel disclaimer now starts "For education only. The 5% starting rate is only an example..." Where a paragraph ended "For illustration only. Real returns vary and are not guaranteed. For education only, not financial advice." the last sentence was dropped. Two home lines that began or sat mid-paragraph with "For education only." were deleted cleanly. grep -i advice on site/ should return nothing. Not done: the audit's wider cut of the repeated "For illustration only" lines; left as is (copy decision for Clara).

## Item 3: SEO
- Titles and og:title (all 60 characters or fewer, suffix dropped): home 55, $100 page "$100 a Month for 20 Years: Compound Interest Calculator" (54, matches H1 and URL), compound-vs-simple 54, daily 53, how-long 50, $10,000 page "$10,000 for 10 Years: Compound Interest Calculator" (50). 404 title left alone (not one of the six).
- WebApplication JSON-LD on the five pages, in the home page's style, name = new title, url = canonical, description = the page's meta description, publisher as on home. No offers, price, rating or review (the home block's offers is not copied, per "do not claim prices"). BreadcrumbList kept.
- Not done: the longer unique-text work (audit change 3, new fixed tables and questions; figures must come from calc.js and go through QA). Later.
- Not done (not asked): body links on the home page, visible breadcrumbs, site-name alignment, sitemap lastmod.

## Item 6: flow (extras.js, extras.css, print.css; linked on all six calculator pages)
Order of loading: styles.css, extras.css, print.css (media=print); extras.js after app.js.
- Result sentence: a hook exists without editing a hash-checked file. extras.js watches #out-summary and #out-final (app.js rewrites both on every update) and builds the sentence from the typed inputs (read with CompoundCalc.parseAmount, the page's own reader) and the text already in the first tile. No arithmetic. Example: "$10,000 to start, plus $100 at the end of each month, at 5% a year compounded monthly, grows to $31,998.32 in 10 years." Hidden while the results show an error or "$...". During a half-typed number (which keeps the last result) it keeps the last sentence. The word "grows to" and the wording are mine: Clara or Bree to set the final copy, and the new copy goes through Vivian's checklist. It is inserted by JS, so it is not in the static HTML (no sentence for a visitor without JS, who has no working calculator anyway).
- Input errors: hooks on the four error paragraphs. Only the exact message "Enter a number." is replaced: empty gives "Enter a number, like 10,000."; unfinished gives "This number looks unfinished. Write it like 10,000."; other unreadable text gives "Use digits only, like 10,000. Letters are not accepted." Range messages, the comma message for the rate and calc.js validate are untouched. Risk for QA: the replacement happens after app.js writes the message, so a screen reader may announce "Enter a number." and then the new text (role=alert); check with VoiceOver. A test that reads the error text after update in a real page will see the new text.
- Hints: a line under each of the four fields (static HTML, linked with aria-describedby ahead of the error id): 0 to 100,000,000; 0 to 1,000,000; 0 to 50 with up to 2 decimals and a dot; whole years 1 to 100. These repeat the limits in calc.js LIMITS by hand; if the limits ever change the hints must too (QA: add a check).
- Table copy and CSV: two buttons and a status line inside the year-by-year details. Values come from the table's own cells (the only hook; res.yearly is not published), with "$" and "," stripped, so each is the exact two-decimal figure shown. Every cell must match a plain number pattern or nothing is written (no text can become a formula). Copy is tab-separated with the header, using navigator.clipboard with a message if blocked. CSV uses a Blob and a temporary download link, as saved.js does, file name compound-interest-year-by-year.csv, CRLF lines. Not tested: the CSV download path under this CSP (same API as saved.js, so expected to work).
- Print stylesheet (print.css): hides the header, buttons, hints, saved scenarios, guide text and footer; forces dark ink on white by overriding the colour variables (so dark mode does not print light text); the chart keeps its solid, dotted and dashed lines. extras.js opens the table details on beforeprint and restores it on afterprint. Not tested in any browser; check Safari and Chrome print previews.
- Jump to results: a link after the buttons to #results (the results panel got id="results" and tabindex="-1"); shown only at 820px and narrower (matches the single-column breakpoint in styles.css).
- Not done: the sticky result strip (needs a layout tested at 360px), calmer announcements, reset message, chart readout, enterkeyhint. "Remember my numbers" is not built (not approved).

## For QA and Knox
- Run scripts/check-shared.sh and check-placeholders.sh after reading; the five hashed files are unchanged so they should pass.
- No inline script or style was added; no network, cookie, storage or analytics.
- The sitemap is unchanged. Titles in og:title now equal the page titles.
