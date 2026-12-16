# LetsLearn

A study workspace for university students: subjects, deadlines, documents, Learn & Quiz, Mistake Detective, mind maps, voice learning, progress and analytics, plus an **AI Study Assistant**.

- **Accounts** (email + password) with Supabase Auth.
- **Every chat is saved** to the user's account, along with quizzes, deadlines, documents, progress and mind maps. Sign in on another device and it's all there.
- **Bring your own AI keys.** Each user can save several keys: Google Gemini (free), OpenAI and Anthropic Claude. They can pick a default key, a model for each key, and a different key and model for each chat. If a key runs out of quota or stops working, the next key answers automatically. You can turn that off in Settings.
- **Keys stay secret.** Each key is checked with its provider, encrypted on the server (AES-256-GCM) and never sent back to any browser. Only the last 4 characters are shown.
- **One-click demo.** The demo stays in the browser with no account, so anyone can look around without signing up.

---

## Deploy it (about 15 minutes)

You need three free accounts: **GitHub**, **Supabase** and **Vercel**.

### Step 1 — Set up the database (Supabase)

1. Open <https://supabase.com/dashboard> and either open your project or click **New project**. Reusing an old LearnYourself project is fine, because your old data is kept.
2. Click **SQL Editor** on the left, then **New query**.
3. Open `supabase/schema.sql` from this folder, copy **all** of it, paste it in, and click **Run**. You should see **Success**.
4. Click **Project Settings** (the gear icon) → **API Keys**. Keep this tab open, because you'll copy 3 values from it in Step 3:
   - **Project URL**, which looks like `https://abcd1234.supabase.co` (also shown under Settings → Data API)
   - **Publishable key** (`sb_publishable_…`)
   - **Secret key** (`sb_secret_…`). If there's none, click **New secret key**. Keep it private.
5. For a smooth demo, go to **Authentication → Sign In / Providers → Email** and turn **off** "Confirm email".

### Step 2 — Put the code on GitHub

1. Go to <https://github.com/new>, name the repository `letslearn`, and click **Create repository**.
2. Click **uploading an existing file**.
3. Unzip `letslearn.zip` on your computer and open the `letslearn` folder.
4. Select **everything inside** that folder (`api`, `assets`, `src`, `supabase`, `index.html`, `vercel.json` …) and drag it onto the GitHub page.
   Upload what's *inside* the folder, not the folder itself, so `index.html` ends up at the top of the repository.
5. Click **Commit changes**.

### Step 3 — Deploy on Vercel

1. Go to <https://vercel.com/new> and click **Import** next to `letslearn`.
2. Set **Framework Preset** to **Other**. Leave **Root Directory** as it is, because `index.html` is at the top.
3. Open **Environment Variables** and add these 4:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | the Project URL from Step 1 |
   | `SUPABASE_ANON_KEY` | the publishable key (`sb_publishable_…`) |
   | `SUPABASE_SERVICE_ROLE_KEY` | the secret key (`sb_secret_…`) |
   | `KEY_ENCRYPTION_SECRET` | any made-up text with **40+ random letters and numbers**. Save a copy, and never change it later. |

4. Click **Deploy**. When it says "Congratulations", copy your site address, for example `https://letslearn-xyz.vercel.app`.

### Step 4 — Tell Supabase your site address

In Supabase, go to **Authentication → URL Configuration**:
- **Site URL:** your Vercel address
- **Redirect URLs:** add `https://YOUR-SITE.vercel.app/**`

Click **Save**.

### Step 5 — Test it

1. Open `https://YOUR-SITE.vercel.app/api/config`. You should see your Supabase URL. If you see `"missing"`, an environment variable is wrong; fix it and **Redeploy**.
2. Open your site and click **Create account**. Paste one or more AI keys (or choose "I'll add keys later").
3. Open **AI Study Assistant** and ask "Explain recursion". The answer is labeled with the AI and model that answered.
4. Open the site on your phone and sign in. Your chat is there.

**Where to get AI keys**
- Gemini (free, no card): <https://aistudio.google.com/apikey>. Keys look like `AIza…` or `AQ.…`.
- OpenAI: <https://platform.openai.com/api-keys>. Keys look like `sk-…` and need billing.
- Anthropic Claude: <https://console.anthropic.com/settings/keys>. Keys look like `sk-ant-…` and need credit.

---

## Troubleshooting

| What you see | What to do |
|---|---|
| Vercel shows **404** | `index.html` isn't at the top of the repo. Either re-upload the files themselves, not the folder, or set Vercel → Settings → Build and Deployment → **Root Directory** to the folder that contains `index.html`, then redeploy. |
| "Accounts are unavailable" on sign-up | `/api/config` isn't working. Check the 4 environment variables, then **Redeploy**. |
| Sign-up fails with "Database error saving new user" | An old trigger from another project is left over. In the SQL Editor run `drop trigger if exists on_auth_user_created on auth.users;` |
| "… rejected this key" | Copy the whole key again from the provider's page, without spaces. |
| "hit its rate limit" or "no credit left" | Wait a minute, add credit, or add another key. With 2+ keys, the next key answers automatically. |
| "This saved key could not be decrypted" | `KEY_ENCRYPTION_SECRET` was changed. Delete the key in Settings → AI keys and add it again. |
| Confirmation or reset emails open localhost | Do Step 4. |
| A chat isn't on the other device | Make sure both devices are signed in to the same account (not the demo), then use Settings → Sync → **Sync now**. |

---

## How it works

```
index.html, assets/        the app (prebuilt — Vercel just serves these files)
src/                       app source code (React), built into assets/ by `npm run build:app`
api/config.js              GET  /api/config        public Supabase URL + publishable key
api/keys.js                GET/POST/PATCH/DELETE /api/keys   the user's own AI keys
api/models.js              GET  /api/models?keyId= models a saved key can use
api/ai/chat.js             POST /api/ai/chat       answers with the user's chosen key (with fallback)
api/_lib/                  shared server code (providers, encryption, database access)
supabase/schema.sql        tables + security rules, run once in Supabase
tests/api.test.js          API tests (no network needed)
```

**Data**
- `user_records`: one row per app record. `tbl` is something like `chat_conversations`, `chat_messages`, `deadlines` or `quiz_attempts`, and `data` holds the record as JSON. Row Level Security means each user can only read and write their own rows.
- `chat_history`: a view of a user's saved chats as plain rows.
- `user_ai_keys`: the encrypted keys. Row Level Security is on with **no policies**, so no browser can read this table, even when signed in. Only the Vercel API reads it, using the secret key, and always filtered by the signed-in user's id. Each key is encrypted with AES-256-GCM, with the user id and key id bound in, so a copied ciphertext won't decrypt anywhere else.

**Changing the code**

```bash
npm install          # once
npm run build:app    # after editing anything in src/  → updates assets/ and index.html
npm test             # 28 API tests
```

Commit the updated `assets/` and `index.html`. Vercel doesn't run a build (there is no `build` script); it serves the files and turns `api/` into functions.
