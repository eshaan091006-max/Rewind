# Rewind website

The product site for Rewind: home, how it works, security, comparison, pricing and the install guide.
React + Vite, deployed on Vercel. It stores nothing; the survey, Pro waitlist and results live on the
separate survey site in [`../survey`](../survey/README.md).

| Route | What it is |
|---|---|
| `/` | Home, with chapter links |
| `/how-it-works`, `/security`, `/compare`, `/pricing` | Product chapters (`/security#how-we-tested` has the evaluation numbers) |
| `/download` | Installer link and install guide |
| `/privacy`, `/terms` | Policies (they cover the survey site too) |

## Run locally

```powershell
cd website
npm install
copy .env.example .env.local   # then fill in the values
npm run dev                    # http://localhost:5173
npm test
npm run build                  # production build in dist/
```

## Deploy on Vercel

1. Push the repository to GitHub, then in Vercel choose **Add New → Project** and import it.
2. Set **Root Directory** to `website`. Vercel detects **Vite**; `vercel.json` already sends every route to
   `index.html`.
3. Environment variables:

   | Name | Value |
   |---|---|
   | `VITE_DOWNLOAD_URL` | Link to `Rewind-Setup-x.y.z.exe` on a GitHub Release (too big for Vercel). Empty shows "Download coming soon". |
   | `VITE_SURVEY_URL` | The survey site's URL. Empty hides the Survey link and shows "Waitlist opening soon". |
   | `VITE_PRO_PRICE` | Optional. Pro's yearly price in rupees, from the survey's results page once it has 30 responses. |

4. Deploy. Changing a variable later needs a redeploy, because Vite bakes them in at build time.

## Releasing a new installer

Build it with `python packaging/build.py --installer` (see "Building the installer" in the root README), attach `dist\Rewind-Setup-x.y.z.exe` to a new
GitHub Release, update `VITE_DOWNLOAD_URL` in Vercel and redeploy.

## Screenshots

`public/screens/*.webp` are rendered from the real app on made-up demo screens:

```powershell
.venv\Scripts\python scripts\make_demo_data.py
.venv\Scripts\python scripts\website_screens.py
```
