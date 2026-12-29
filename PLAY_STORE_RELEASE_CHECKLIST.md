# MedStudy — Google Play release checklist

Status: preparation in progress. The live website is not yet a Play Store release.

## Existing product features to preserve and test
- [x] 35-day study mission and daily two-session tracker
- [x] Course dashboard and course-outline progress
- [x] Daily Study / Smart Notes
- [x] PDF library with local IndexedDB storage and text search
- [x] Flashcards and separate CBT Centre
- [x] Question bank (5,000 questions are present in the web repository; quality, duplication and answer review remain necessary)
- [x] Weakness detection, Study Smart question-decoding support
- [x] Focus timer, reminders, formula centre and scientific calculator
- [x] Biology diagrams and Nursing learning map
- [x] Founder/About section
- [x] Local backup and restore
- [x] Premium dark/navy and electric-blue interface
- [ ] Full feature-by-feature regression test on phone and desktop
- [ ] Verify all course materials against current lecturer-approved FUOYE Nursing course outlines
- [ ] Verify Smart Notes against the actual uploaded PDFs; add missing course materials to the in-app catalogue
- [ ] Review question quality, answer keys, duplicate concepts and subject balance across all 5,000 questions

## Accounts, cloud and privacy
- [x] Supabase migration defines per-student cloud records and row-level security
- [x] Student sign-up/sign-in and merge-first manual sync code
- [x] Explicit production email-confirmation redirect
- [x] Account deletion UI in the app and an external deletion page
- [x] Server-side deletion endpoint never places the service-role key in browser code
- [x] Public-config endpoint so students do not need to enter Supabase details manually
- [ ] Set Vercel Production environment variables: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SERVICE_ROLE_KEY
- [ ] Test a new student account, email confirmation, sign-in, sync on a second device, sign-out and account deletion using a disposable test account
- [ ] Verify cascade deletion removes student_sync and sign_in_events rows
- [ ] Add a monitored privacy/support contact email to privacy.html
- [ ] Complete a truthful provider/data inventory for Supabase, Vercel and OpenAI before the Play Console Data safety form
- [ ] Review retention, data deletion, privacy wording and any required disclosures
- [ ] Decide whether automatic sync is needed; current sync is manual
- [x] Private owner-only aggregate analytics dashboard and server-side owner-email check
- [ ] Set MEDSTUDY_OWNER_EMAIL in Vercel and test with the owner account; verify non-owner accounts are denied

## AI study features
- [x] Server-side AI endpoint exists at api/study.js
- [x] Wire the student-facing Tutor, flashcard-generation and CBT-generation controls to the secure endpoint
- [x] Require a signed-in account for in-app AI requests and add a rolling 20-request daily account limit
- [ ] Configure OPENAI_API_KEY privately in Vercel if AI features are to be enabled
- [ ] Apply supabase/migrations/002_medstudy_ai_usage.sql before enabling the AI service
- [ ] Test rate limits, failure states, malformed AI output, cost controls and safe Nursing/clinical-study boundaries
- [ ] Confirm AI requests send only necessary excerpts and never upload whole PDF libraries by default

## Android and Google Play
- [x] Capacitor 9 configuration and Android debug-build workflow scaffolded
- [ ] Confirm GitHub Actions workflow runs successfully
- [ ] Generate and install debug APK on a physical Tecno/Android device
- [ ] Test login/confirmation return, API connectivity, PDFs, downloads, offline behavior, back navigation, keyboard, rotation and small screens
- [ ] Confirm Android target SDK is API 36 or higher in the generated native project
- [ ] Add and validate a 512×512 Play Store app icon and required adaptive/maskable icon assets
- [ ] Prepare feature graphic (1024×500) and genuine phone screenshots
- [x] Draft short and full store descriptions in PLAY_STORE_LISTING_DRAFT.md
- [ ] Finalize store descriptions, app category, contact details and support website
- [ ] Complete content rating, target audience, app access and Data safety forms accurately
- [ ] Ensure the external account deletion URL is supplied in Play Console
- [ ] Create a permanent upload key and protect it outside source control
- [ ] Build and verify a signed Android App Bundle (.aab), not just a debug APK
- [ ] Run internal testing and fix all critical issues
- [ ] If the Play Console account is subject to Google's newer personal-account rule, complete the required closed test: at least 12 opted-in testers continuously for 14 days, then apply for production access
- [ ] Submit for review only after all gates are complete

## Current external standards to re-check at submission
- New Google Play apps and updates must target Android 16 / API 36 or higher from 31 August 2026.
- Apps that allow account creation must provide an in-app and external account-deletion route and delete associated account data when fulfilled.
- Google Play requires an accurate, publicly accessible privacy policy linked both in-app and in Play Console.
- New personal developer accounts created after 13 November 2023 are subject to the 12-testers/14-days closed-testing requirement before production access.

## Owner actions still required
1. Add the three Supabase environment variables in Vercel (publishable key is public; service-role key is secret and must remain server-side).
2. Add a monitored privacy/support email to the policy.
3. Configure OPENAI_API_KEY only if the AI tutor/generation features are to be enabled.
4. Confirm a test account can sync, then test deletion with a disposable account.
5. Arrange physical-device testing and the required Play Console testing/review process with the authorized adult account owner where applicable.
