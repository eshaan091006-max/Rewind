# Rewind website

The product site for Rewind: landing page, install guide, market-viability survey with a Pro waitlist,
and a private results page for the team. React + Vite, deployed on Vercel, with Supabase storing
survey answers and waitlist emails.

| Route | What it is |
|---|---|
| `/` | Landing page |
| `/download` | Installer link and install guide |
| `/survey` | Market-viability survey and Pro waitlist |
| `/results` | Survey results and price analysis (team only) |
| `/privacy`, `/terms` | Policies |

## Run locally

```powershell
cd website
npm install
copy .env.example .env.local   # then fill in the values
npm run dev                    # http://localhost:5173
npm test                       # unit and page tests
npm run build                  # production build in dist/
```

Without Supabase values the site still runs: the survey says it can't send, and `/results` says it isn't set up.

## Deploy on Vercel

1. Push the repository to GitHub, then in Vercel choose **Add New → Project** and import it.
2. Set **Root Directory** to `website`. Vercel detects **Vite**; keep its build command (`npm run build`) and
   output directory (`dist`). `vercel.json` already sends every route to `index.html`.
3. Under **Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `VITE_DOWNLOAD_URL` | Link to `Rewind-Setup-x.y.z.exe` on a GitHub Release (the installer is too big to host on Vercel). Leave empty to show "Download coming soon". |
   | `VITE_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
   | `VITE_SUPABASE_ANON_KEY` | Supabase → Project Settings → API Keys → publishable (anon) key. It is safe in the browser: row-level security only lets visitors add rows. |
   | `VITE_PRO_PRICE` | Optional. Pro's yearly price in rupees, e.g. `449`. Leave empty until the survey has 30 responses; the site then shows "Price set by our survey". |

4. Deploy. Changing a variable later needs a redeploy, because Vite bakes them in at build time.

## Supabase setup

1. Run [`supabase/migrations/0001_market_survey.sql`](../supabase/migrations/0001_market_survey.sql) in the
   SQL editor (already applied to the `rewind-web` project). It creates `market_responses`, `waitlist` and
   `admins`, with row-level security: anyone can insert, only admins can read.
2. **Authentication → URL Configuration:** set **Site URL** to your Vercel URL, and add
   `https://<your-site>.vercel.app/results` (and `http://localhost:5173/results` for local testing) to
   **Redirect URLs**. The sign-in email links back there.
3. **Make yourself an admin.** Open `/results`, enter your email and click the link it sends. The page will
   say it's only for the Rewind team. Then, in the SQL editor:

   ```sql
   select id, email from auth.users;               -- copy your id
   insert into admins (user_id) values ('<your user id>');
   ```

   Reload `/results` to see the dashboard. Repeat for each teammate.

## Releasing a new installer

Build it with `python packaging/build.py --installer` (see "Building the installer" in the root README), attach `dist\Rewind-Setup-x.y.z.exe` to a new
GitHub Release, update `VITE_DOWNLOAD_URL` in Vercel and redeploy.

## Screenshots

`public/screens/*.webp` are rendered from the real app on made-up demo screens:

```powershell
.venv\Scripts\python scripts\make_demo_data.py
.venv\Scripts\python scripts\website_screens.py
```
