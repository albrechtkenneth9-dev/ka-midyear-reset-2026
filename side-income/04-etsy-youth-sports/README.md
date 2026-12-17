# Etsy: Youth Sports Kit (rebuilt Dec 17, 2026)

Four listings, all built from three tools. Every file here was rebuilt from source and checked:
the workbooks recalculate with zero formula errors, the phone versions were click-tested in a
browser, and each spreadsheet tab prints on one page.

**Listing copy (titles, 13 tags, descriptions, prices) and the 12-pin Pinterest batch:**
the Engine B Launchpad artifact, https://claude.ai/artifact/LrXkWU9wNjpNjXjcanrN5n
(private to you). Read the corrections below before you paste anything from it.

## What to upload to each listing (Etsy limit: 5 files per listing)

| Listing | Price | Files to attach (from `buyer-files/`) | Hero image |
|---|---|---|---|
| True Cost of the Season Calculator | $9 | `Start-Here.pdf`, `1-true-cost/Youth-Sports-True-Cost-Calculator.xlsx`, `1-true-cost/True-Cost-Calculator-Phone-Version.zip` | `listing-images/hero-true-cost.png` |
| Travel Team Scorecard | $12 | `Start-Here.pdf`, `2-travel-team-scorecard/Travel-Team-Scorecard.pdf`, `2-travel-team-scorecard/Travel-Team-Scorecard-Phone-Version.zip` | `listing-images/hero-scorecard.png` |
| Season Command Center | $19 | `Start-Here.pdf`, `3-season-command-center/Season-Command-Center.xlsx` | `listing-images/hero-command.png` |
| Bundle (all three) | $29 | `Start-Here.pdf`, the `.xlsx` from 1, the `.pdf` from 2, the `.xlsx` from 3, `4-bundle-extras/Phone-Versions-All.zip` (exactly 5) | `listing-images/hero-bundle.png` |

The loose `*-Interactive.html` files are the source for the zips. Don't upload them directly:
I couldn't confirm that Etsy accepts `.html` downloads, and a zip is accepted.

## Corrections to the Launchpad copy before you paste it

1. **"Made by a travel-ball parent who needed them too"** (shop announcement) and **"Made by a
   travel-sports parent who learned some of these questions the expensive way"** (Scorecard
   description): keep these only if they're literally true for you. If your experience is
   coaching rec or school softball, say that instead ("made by a youth softball coach and
   parent"). A false origin story counts as a misleading listing.
2. **"WHAT YOU GET: ... An INTERACTIVE version that opens in any browser"**: add "(inside a
   .zip; unzip it, then tap the file)" so phone buyers aren't confused.
3. **Bundle "INCLUDED"**: the bundle also includes both phone versions now. Add a line: "Plus
   the tap-to-use phone versions of the calculator and the scorecard."
4. **"Replace the [YOUR BRAND] blocks"**: this step no longer applies. The rebuilt files carry
   no brand, so they're ready to upload as they are.
5. **Pins `pin-cost-shock`, `pin-scorecard`, `pin-command`**: those 1000×1500 images aren't in
   this folder. Use the hero images for the first batch, or ask me to build the pins.
6. The Launchpad's "Weekly content-batch engine ... running" status dates from August 2026.
   I haven't confirmed that it still runs.

## Before listing

- Etsy charges a one-time shop setup fee (approximately $15–29; it varies by country) plus
  $0.20 per listing. Verify both on Etsy's current fee page; Etsy changes them.
- Etsy's rules on digital products require real previews and ban bot-generated listings. The
  hero images are screenshots of the actual files, with a sample season filled in. Write the
  listing text in your own voice; don't paste it in bulk.
- Pick a shop name (the Launchpad lists ideas). Nothing in the files depends on it.

## Rebuilding

See `../_build/README.md`. The scripts are `youth_xlsx.py` (both workbooks), `youth_web.js`
(phone versions, scorecard PDF, Start Here), and `youth_heroes.js` (listing images).
