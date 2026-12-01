# bijehgames.com — static site for GitHub Pages

Built 2026-11-30 from the "Bijeh Games Website" design. Plain HTML, no build step.
Upload **everything in this folder** (including the hidden `.nojekyll` file) to the root of the GitHub repository `bijehgames/bijehgames.github.io`.

## Pages
| URL | File |
|---|---|
| / and /id/ | studio home (EN / ID) |
| /solitaire/ and /id/solitaire/ | Solitaire |
| /privacy/ and /id/privacy/ | privacy policy |
| /terms/ and /id/terms/ | terms of use |
| /support/ and /id/support/ | support + FAQ |
| /test/ and /id/test/ | tester sign-up (says "opening soon" until the test links exist) |
| /404.html | not-found page |

Not published yet (decided 2026-11-30): Green Dawn TD page, press kit.

## Language
English is the default. A visitor whose browser language is Indonesian is sent to the /id/ version on their first visit. Clicking EN / ID overrides that and is remembered (assets/js/site.js).

## Email signup
The signup boxes post to the Brevo form "Website - Launch news" (double opt-in, list "Launch news") and open Brevo's confirmation in a new tab. Test it once after going live with your own email.

## GitHub Pages setup (once)
1. In the repo: Settings → Pages → Source: **Deploy from a branch**, branch **main**, folder **/ (root)**.
2. Custom domain: **bijehgames.com** (the `CNAME` file already says this). Tick **Enforce HTTPS** once it becomes available.
3. Organization Settings → Pages → **Add a verified domain** → bijehgames.com. GitHub shows one TXT record to add at Dewaweb.

## DNS at Dewaweb (add, don't remove the Zoho or Brevo records)
| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | bijehgames.github.io |
| TXT | _github-pages-challenge-bijehgames | (value shown by GitHub in step 3) |

If an old A record or a "parking" record for @ or www already exists at Dewaweb, remove only that one.

## Still to add later
- app-ads.txt (AdMob / LevelPlay / Unity Ads lines) before Solitaire goes live on Play
- Solitaire screenshots, trailer, store title, Remove Ads price
- Tester links (Google Group, opt-in link, dates)
- Studio story text, social links
