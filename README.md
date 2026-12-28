# MedStudy V6 — Premium Nursing Study Centre

## Included
- Personal 35-day mission and two-session daily tracker
- Course organisation for the eight FUOYE theory courses
- Focus timer with elapsed-time correction and active-session recovery after reload
- Local-first notes, flashcards, question bank and study backup/restore
- PDF storage in browser IndexedDB, built-in browser PDF viewing and PDF text extraction
- Local PDF passage finder (no AI key required)
- Secure Vercel AI endpoint for tutor answers, flashcard generation and four-option CBT generation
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
