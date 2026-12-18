# Student Showcase

A portfolio site for your students. Each student gets a public page at `yoursite.com/<name>` showing their projects as cards. Each card opens a project page with a large screenshot, a write-up, and buttons to open the live project or view the code on GitHub.

You manage everything from `/admin`: add students, add projects, upload screenshots, and copy share links.

Built with Next.js 16 (App Router), Tailwind CSS 4 and Supabase (database, login and image storage).

---

## What's inside

| Page | Who sees it | What it does |
|---|---|---|
| `/` | Everyone | Directory of students (you can hide any student from here) |
| `/asha` | Anyone with the link | Asha's portfolio: photo, headline, bio and a card for each project |
| `/asha/maze-runner` | Anyone with the link | One project: big screenshot, write-up, "Open the project" and "View the code" buttons |
| `/admin` | Only you | Add and edit students and projects, upload images, copy links |

Shared links show the project screenshot as the preview image on WhatsApp, Slack, LinkedIn and so on.

---

## Supabase setup (about 10 minutes)

### 1. Create a project

1. Go to [supabase.com](https://supabase.com) and sign in, then click **New project**.
2. Give it a name (e.g. `student-showcase`), set a database password (save it somewhere), and pick the region closest to your visitors (for India, **Mumbai**).
3. Wait a minute or two for it to finish setting up.

### 2. Create the tables, security rules and image storage

1. In the left sidebar open **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` from this project, copy all of it, paste it in, and click **Run**.
3. You should see "Success. No rows returned".

This creates:
- `students` and `projects` tables
- an `admins` table that controls who can edit
- security rules: **anyone can read**, **only admins can add, edit or delete**
- a public storage bucket called `portfolio` for screenshots and photos (5 MB limit, images only)

It's safe to run again if you change something.

### 3. Create your admin login

1. Open **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter your email and a password, and tick **Auto Confirm User**.
3. Then turn off public sign-ups so nobody else can create an account: **Authentication** → **Sign In / Providers** → switch off **Allow new users to sign up** → **Save**.

### 4. Make that login an admin

Back in **SQL Editor**, run this with your email:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';
```

(If you skip this, the admin area shows you the exact line to run after you sign in.)

To add another admin later, create their user in step 3 and run the same line with their email.

### 5. Copy your keys

Click **Connect** at the top of the Supabase dashboard (or **Project Settings** → **API Keys**). You need:

- **Project URL**, like `https://abcdxyz.supabase.co`
- **anon / publishable key** (the public one; never use the `service_role` or secret key here)

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
cp .env.example .env.local      # on Windows: copy .env.example .env.local
```

Open `.env.local` and paste in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdxyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
NEXT_PUBLIC_SITE_NAME=Student Showcase
```

Then:

```bash
npm run dev
```

Open http://localhost:3000/admin, sign in, and add your first student.

---

## Put it online (Vercel, free)

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) click **Add New** → **Project** and import the repo.
3. Under **Environment Variables**, add the same three values from `.env.local`.
4. Click **Deploy**. Your site will be at `your-project.vercel.app` (you can add your own domain in Vercel later).

Then share `your-project.vercel.app/asha` with Asha's parents.

---

## Using the admin area

**Add a student.** Name, link (filled in from the name, e.g. `asha-menon`), a one-line headline such as "Grade 7, building games in Python", a short bio, and an optional photo. Untick "Show on the home page" if the portfolio should only be reachable by its link.

**Add a project.** From a student's page click **Add project**:
- **Screenshot**: drag a file in, click to choose one, or paste straight from your clipboard. 1600 × 1000 (16:10) looks best; if the shape is different, the top of the image is kept.
- **Title** and **one-line summary** appear on the card. The **full write-up** appears on the project page (line breaks are kept).
- **Live link** (Scratch, Replit, Vercel, itch.io, Google Sites…) and/or **GitHub link**. You can leave off `https://`.
- **Built with**: comma-separated tags like `Python, Pygame`.
- **Order**: lower numbers appear first.

The **card preview** on the right updates as you type, so you see exactly how it will look before you save.

**Tips for good screenshots**
- Capture just the project, not the whole desktop (Windows: `Win + Shift + S`, Mac: `Cmd + Shift + 4`).
- Show the project mid-action (a game in play, a filled-in dashboard) rather than a blank start screen.
- Browser zoom at 100–125% keeps text crisp.

Replacing or removing an image deletes the old file from storage, and deleting a student removes all their projects and images.

---

## Customising

- **Site name**: `NEXT_PUBLIC_SITE_NAME` in `.env.local` / Vercel.
- **Colours**: the `@theme` block at the top of `src/app/globals.css`.
- **Fonts**: Bricolage Grotesque and Instrument Sans are bundled in `src/app/fonts` (SIL Open Font License), so the site never depends on Google Fonts.
- **Home page copy**: `src/app/page.tsx`.

## Project map

```
supabase/schema.sql          Tables, security rules, storage bucket
src/proxy.ts                 Keeps the admin signed in; guards /admin (Next 16's name for middleware)
src/lib/supabase/            Supabase clients (server, browser, public read-only)
src/lib/data.ts              Public data loading
src/app/page.tsx             Home / directory
src/app/[student]/           Student portfolio page
src/app/[student]/[project]/ Project page
src/app/admin/               Login, dashboard, forms, server actions
src/components/              Browser frame, project card, avatar, uploader…
```

## Troubleshooting

| Problem | Fix |
|---|---|
| "Connect Supabase to get started" | `.env.local` is missing or the dev server wasn't restarted after editing it. |
| "One more step: make yourself an admin" | Run step 4 with the email you signed in with. |
| Upload fails with "row-level security" or "Unauthorized" | Your login isn't in `admins` (step 4), or `schema.sql` wasn't run. |
| "Invalid login credentials" | The user wasn't auto-confirmed. In **Authentication → Users**, open the user and confirm them, or delete and recreate with **Auto Confirm User** ticked. |
| Images don't show on a custom Supabase domain | Set `NEXT_PUBLIC_SUPABASE_URL` to that domain and redeploy; `next.config.ts` allows it automatically. |
| "That link is already taken" | Two students (or two projects for the same student) can't share a link. Change the link field. |
