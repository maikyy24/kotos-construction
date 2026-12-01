# Koto's Construction website (Vercel)

Planned address: **https://www.kotosconstruction.com** (preview: kotos-construction.vercel.app)

```
index.html              the whole site (Home, Reviews, Availability, Contact, Estimates & receipts)
img/                    logo and project photos
thumb.png               link-preview image (shows when the link is texted or posted)
api/availability.js     saves Koto's availability calendar (Vercel serverless function)
```

## 1. Deploy to Vercel

**Option A: Vercel CLI (no GitHub needed)**

```bash
npm i -g vercel
cd koto-vercel
vercel          # answer the prompts: new project, name it "kotos-construction"
vercel --prod
```

**Option B: GitHub**
Push this folder to a new GitHub repo, then on vercel.com click **Add New → Project** and import the repo. Leave Framework Preset as **Other**. You don't need a build command.

## 2. Put it under your domain

Go to Vercel → the project → **Settings → Domains**, add `koto.mikeanthony.work`.

- If mikeanthony.work already uses Vercel's nameservers, it connects automatically.
- Otherwise, add this record at your domain registrar:
  `CNAME  koto  →  cname.vercel-dns.com`

If you use a different address, change the one `og:image` line near the top of `index.html` to match, so link previews show the picture.

## 3. Turn on the availability calendar

1. Vercel → the project → **Storage** → **Create Database** → choose **Upstash for Redis** (free tier is plenty) → connect it to this project.
   This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
2. **Settings → Environment Variables** → add `EDIT_PIN` = a PIN only Koto knows (e.g. 6 digits).
3. **Deployments → ⋯ → Redeploy** so the new settings take effect.

Until this is done, the calendar shows "being set up" and the rest of the site works normally.

**How Koto edits:** open the site → Availability → **Owner sign-in** → enter the PIN.
That unlocks calendar editing and shows the **Estimates & receipts** tab in the menu.
He can also go straight to `koto.mikeanthony.work/#receipts` (bookmark it).

## 4. Swap in the real phone and email

In `index.html`, find this line and edit it, then redeploy:

```js
const CONTACT={phone:'(000) 000-0000',email:'email@example.com',placeholder:true};
```

Set `placeholder:false` to remove the "placeholder contact info" note.
