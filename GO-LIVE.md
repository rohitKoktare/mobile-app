# Going live: Jai Ganesh

How to put the app on the free live server and onto the shop phones. Follow the steps in order; each
one says what you should see. Nothing here needs a paid plan.

| Part | Service | Free plan |
|---|---|---|
| Database, logins, bill photos, staff function | Supabase | 500 MB database, 1 GB files, 5 GB downloads a month. No automatic backups. Pauses after 7 days with no use. |
| Android app file (APK) | Expo | 15 Android builds per plan period; a build can wait over an hour at busy times. |
| Code | GitHub | Already set up. |

## 1. Supabase project (once)
1. Sign up at supabase.com and create a project:
   - **Region: South Asia (Mumbai), ap-south-1.** It cannot be changed later.
   - Choose a strong database password and keep it in a password manager. Backups need it.
2. In the dashboard, check these settings:
   - **Authentication > Sign In / Providers:** "Allow new users to sign up" **off**. Email provider on.
   - **Authentication > Sign In / Providers > Email:** minimum password length **8**.
   - **Project Settings > JWT Keys:** the current key should be **ECC (P-256)**. If it is the legacy
     HS256 secret, create a new signing key and rotate to it. The staff screens need this.
   - **Project Settings > API Keys:** note the **publishable** key (`sb_publishable_…`) and the project URL.
     Never put the secret key in the app or in git.

## 2. Database and staff function (from the project folder on the laptop)
```
npx supabase login
npx supabase link --project-ref <your project ref>
npx supabase db push --remote
npx supabase functions deploy staff
```
- Keep `--remote`: without it, `db push` only updates the database on this laptop.
- `db push` lists the migrations it will apply; say yes. It may ask for the database password.
- **Never add `--include-seed`.** The demo shop's logins and password are public in this repository.
- Check: **Table Editor** shows the tables, empty. **Edge Functions** lists `staff`. **Storage** lists the
  private bucket `vendor-bills`.

## 3. Your business and owner login (once)
Open [scripts/new-business.sql](scripts/new-business.sql) and follow the steps at its top: make the owner's
login in the dashboard, fill in the business, shops and owner, and run it in the **SQL Editor**.
You should see "Done: … Sign in to the app with …". Keep your filled-in copy out of git.

## 4. The Android app (from `apps/mobile`)
```
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_URL --value https://<ref>.supabase.co --environment production --visibility plaintext
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value <publishable key> --environment production --visibility plaintext
npx eas-cli@latest build --platform android --profile production
```
- `init` adds the Expo project id to `app.json`; commit that change.
- The build runs on Expo's servers and ends with a download link for the `.apk`.
- The app's Android id is `com.jaiganesh.shop`. It can never change once the app is on Google Play.
- A build that was given a laptop address (`http://…`) stops at start with "This build has no live server
  address", so a test build can never reach the shop by mistake.

**On each shop phone:** open the link, download the APK, allow "Install unknown apps" for the browser when
asked, and install. Sign in with the owner login; then add staff from the app (shop name on Home > Staff).

**Later changes:** each change to the app needs a new build and a new install (about 15 a period for free).
Changes to the database go out with `npx supabase db push --remote`, without a new build.

**Google Play (optional):** a one-time fee, then a closed test with 12 testers for 14 days before the
public listing. Build with `--profile play-store` for the `.aab` file Play wants.

## 5. Backups (every week, at least)
The free plan keeps no backups, so this is yours to do. Once, set up the connection as described at the top
of [scripts/backup.ps1](scripts/backup.ps1). Then, with Docker Desktop running:
```
powershell -File scripts\backup.ps1
```
It saves `backups\jai-ganesh-<date>.dump` (git ignores that folder). Copy it to Google Drive or a pen drive.
Bill photos are files, not in that copy; download the `vendor-bills` bucket from **Storage** now and then.
Restoring a copy is a careful job: try it once on a spare free project before you need it.

## 6. Before the first real bill
- [ ] In the app, **Business & shops**: business name, GSTIN, each shop's address and phone.
- [ ] Staff logins added, each person signed in once.
- [ ] Opening stock entered (Add stock > Already in shop), labels printed and scanned once.
- [ ] Opening customer dues entered.
- [ ] Accountant has seen a simple bill, a GST invoice and a credit note.
- [ ] A day's trial in one shop; then the other shops.
- [ ] First backup taken and copied off the laptop.

## Things to know
- **Owner password:** it cannot be changed in the app yet. Reset it in the dashboard (Authentication > Users).
- **Someone leaves:** switch their login off in Staff. That works at once; a new password alone can take up
  to an hour to reach a phone that is already signed in.
- **Pausing:** a free project pauses after 7 days with no use, and Supabase emails before it does. Daily
  billing keeps it awake; a paused project is restored from the dashboard.
- **Growing out of free:** Supabase Pro (from US$25 a month) adds daily backups and never pauses.
