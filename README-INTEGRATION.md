# MedStudy V6 — 13-PDF Library Integration

This build includes a built-in catalogue of 13 uploaded course PDFs. The PDFs are not all downloaded automatically. In the app's PDF Library, choose **Add to this device** beside a document. The app downloads that selected PDF once and stores it in IndexedDB on the current browser/device. It can then be opened offline and its text can be extracted for the tutor, flashcards and CBT tools.

## Included course materials
- PHY 101: 1000 Points in Physics; PHY 101 Lecture Manual; Dimensional Analysis; INIOLUWA; Past Questions
- BIO 101: Old Manual
- MTH 101: Manual
- CSC 101: CSC Manual
- GST 101: Concord; Objective Questions; Communication; Lecture PDF
- GST 103: Possible Questions and Answers

## Deployment
Upload the contents of this folder (including `api/`, `study-library/`, `study-library.json`, and the root app files) to the connected Vercel project/repository. Do not upload the ZIP file itself as the app root. Keep the API key configured only as a Vercel environment variable; never put it in client-side files.

## Storage and data
The full PDF set is about 83 MB, but learners only download the PDFs they choose. Added PDFs and extracted text are stored locally in that browser's IndexedDB. Browser data is not automatically synced between laptop and phone. Existing study progress remains tied to the browser origin/storage; export a backup before changing domains or clearing site data.

## Important
The included PDFs are the uploaded source files. Scanned pages may have little or no extractable text; those need OCR before AI grounding will work reliably. AI tutor/flashcard/CBT calls also require a working `/api/study` deployment and configured server-side API access.
