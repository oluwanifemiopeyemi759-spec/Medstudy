# MedStudy — Nursing Study Centre

## Included
- Personal 35-day mission and two-session daily tracker
- Course organisation for the eight FUOYE theory courses
- Focus timer with elapsed-time correction and active-session recovery after reload
- Local-first notes, flashcards, question bank and merge-first study backup/restore
- Supabase email sign-up/sign-in, sign-out, per-user cloud state sync and sign-in event logging (after project setup)
- PDF storage in browser IndexedDB, built-in browser PDF viewing and coordinate-ordered text extraction
- Private per-student PDF cloud backup/sync when Supabase migration 003 is applied
- Local PDF passage finder (no AI key required)
- Secure Vercel AI endpoint wired to in-app tutor answers, flashcard generation and four-option CBT generation
- Installable PWA shell and offline caching

## Deploy to the existing Vercel project
Keep the existing Git repository/project. Upload the contents of this package to the repository root and deploy a Preview first. The API endpoint is `api/study.js`. Keep `index.html`, `api/`, `manifest.webmanifest`, `service-worker.js`, and `icon.svg` at the repository root.

## Enable AI (optional, requires a paid API account/usage)
In Vercel → Project Settings → Environment Variables, add:
- `OPENAI_API_KEY` = your provider key (never put this in `index.html` or share it in chat)
- `OPENAI_MODEL` = `gpt-4.1-mini` (optional override)

Redeploy after adding the variables. Without the key, all local study tools remain available and the tutor shows a clear setup message. AI requests send only the selected question and a bounded excerpt of the selected PDF text to the provider.

## Important limitations
- AI needs internet and provider usage may cost money.
- PDF uploads, notes and progress are stored in the browser on the current device; they do not automatically sync to another device. Export backups regularly.
- The timer can restore an active countdown after reopening, but browser alarms cannot be guaranteed while the device is shut down or the browser is fully closed.
- Text extraction does not perform OCR on scanned/image-only PDFs.
- Clinical material is for study support, not a substitute for lecturer guidance or supervised clinical training.

## Test checklist
1. Open the deployed app and complete/uncomplete a mission day.
2. Reload and confirm progress remains.
3. Start a short timer, reload, and confirm it resumes.
4. Upload a PDF, open it, extract text, then use the local passage finder.
5. Add/review a flashcard and add a question to the manual bank.
6. Export and restore a backup.
7. After configuring the API key, test AI Tutor, flashcard generation and CBT generation.


## Supabase setup and student accounts

The app now includes email sign-up, sign-in, sign-out and a manual merge-first cloud-sync button. In-app AI tools require a signed-in student and enforce a rolling 20-request-per-account daily limit. The Supabase project URL and publishable key can be entered in the app's Account & Backup section and saved on that device; the AI endpoint receives these public connection values with the authenticated request and verifies the user's access token. A private service-role key is not needed by the AI endpoint. Passwords are sent to Supabase Auth and are not stored by MedStudy. The app does not upload PDF files.

1. In Supabase Dashboard, open project ntkghoijdqrxupzdkmys.
2. Open SQL Editor → New query.
3. Run supabase/migrations/001_medstudy_student_sync.sql, 002_medstudy_ai_usage.sql and 003_medstudy_pdf_cloud_sync.sql in the SQL Editor.
4. In Authentication → URL Configuration, set the Site URL to https://medstudy-weld.vercel.app. Add the current MedStudy Vercel domain to Redirect URLs if Supabase asks for it.
5. In Authentication → Providers → Email, keep Email enabled. For easiest first testing, email confirmation can remain enabled; after signing up, open the confirmation email before signing in.
6. Open MedStudy → Account & Backup. Enter the project URL https://ntkghoijdqrxupzdkmys.supabase.co and the project's publishable key (starts with sb_publishable_). Never use a secret/service-role key.
7. Create an account, confirm the email if prompted, sign in, then press Sync my study data. Repeat sign-in and sync on a second device to test.

The first sync merges local and cloud study records without replacing local progress. After migration 003 is applied, the Sync button also uploads local PDFs to the student's private `medstudy-pdfs` bucket and downloads cloud PDFs missing on the current device. Each file is limited to 50 MB by the bucket policy. PDFs already stored on a device remain there if the cloud service is unavailable. Extracted text is device-local and should be re-extracted after a PDF is downloaded to another device. Keep exporting backups during testing.

### Usage and owner metrics
- Registrations: Supabase Dashboard → Authentication → Users.
- Successful sign-ins: public.sign_in_events records app sign-ins after the migration is run and the user signs in through MedStudy. The current table's row-level security lets each student see only their own events; owner-wide totals should be read in Supabase's dashboard/SQL editor, not exposed to students.
- Play Store downloads and installs: Google Play Console only after an Android release is published. Website visits and PWA installs are different metrics.
- The app does not yet provide an owner-only in-app analytics dashboard or a signed native Android Play Store release bundle. Those are separate release tasks.

Use only the publishable key in browser code. Never place the service_role key or database password in the app or repository.
\n## Account deletion release requirement\n\nA public deletion page and server endpoint are scaffolded at `delete-account.html` and `api/delete-account.js`. They are intentionally not considered active until the Vercel project has these server-only environment variables configured:\n- `SUPABASE_URL` = the MedStudy Supabase project URL.\n- `SUPABASE_SERVICE_ROLE_KEY` = the project's service-role key. This secret must be entered directly in Vercel Environment Variables and must never be committed to GitHub or placed in browser code.\n\nAfter configuring the variables, redeploy and test deletion using a disposable test account first. Verify that the user's `student_sync` and `sign_in_events` rows are removed by the existing foreign-key cascade. Only then expose the deletion link in the app and publish the deletion URL in Play Console. The deletion page requires the user's email/password and an explicit confirmation; it deletes only the authenticated account.\n

## Central student account configuration and account deletion

Students should not need to configure Supabase themselves. In Vercel → Project Settings → Environment Variables, set these values for Production and redeploy:
- `SUPABASE_URL` = `https://ntkghoijdqrxupzdkmys.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = the project's public `sb_publishable_...` key. It is designed for browser use and is returned by `/api/public-config`.
- `SUPABASE_SERVICE_ROLE_KEY` = the private service-role key. This must remain server-side in Vercel and must never be copied into browser code, GitHub, or chat.
- `OPENAI_API_KEY` = the private OpenAI API key, only if the owner chooses to enable paid in-app AI features.

The app fetches the public URL/key from `/api/public-config` so ordinary students can register and sign in without configuring Supabase. The authenticated account-deletion endpoint at `/api/delete-account` verifies the student's access token and deletes only that student's Auth account; the migration's foreign keys cascade-delete their `student_sync` and `sign_in_events` rows. The in-app and external deletion routes require authentication and explicit confirmation. Local-only PDFs and study data remain on each device and are not remotely erased.

**Owner action still required:** add the three Vercel environment variables above, then redeploy and test registration, sign-in, sync and account deletion using a separate test account. Do not test deletion on the owner's primary account.


## Android packaging (early test scaffold)

The repository now has a Capacitor 9 configuration and a GitHub Actions workflow that can generate an Android debug APK for device testing. The workflow copies the static MedStudy app into `www/`, generates the Android project, syncs it, and builds `app-debug.apk`. The generated debug APK is a test build only; it is not a Play Store release bundle and is not signed with the app's permanent upload key.

For a local Android project:
1. Install Node.js 22, Java 21 and Android Studio with Android SDK 36.
2. Run `npm install`.
3. Run `npm run android:add` once to create the Android platform.
4. Run `npm run android:sync` after web-app changes.
5. Run `npm run android:debug` to build a debug APK.

The workflow is `.github/workflows/android-debug.yml`. Its artifact must be installed and tested on a physical Android device before it is considered validated. The project still needs a signed Android App Bundle (AAB), permanent signing-key protection, release icon/graphics, store screenshots, policy declarations, and Play Console testing/review.

## Play Store release gate

See `PLAY_STORE_RELEASE_CHECKLIST.md` for the current release blockers and owner actions. Do not submit until account services, account deletion, privacy contact details, AI configuration, course-content review, Android device testing, signing and all Play Console declarations have been verified.


## Private owner dashboard
The private owner dashboard is available at `/owner-dashboard.html`. It shows aggregate registrations, active accounts, cloud-backup counts and sign-in totals without exposing student emails or study content. Configure `MEDSTUDY_OWNER_EMAIL` in Vercel Production to the exact owner account email. The endpoint verifies the signed-in user's email server-side and requires the private service-role key.