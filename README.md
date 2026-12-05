# Optra360 AI Studio

A local, single-user pilot for creating documents from a brief and reference text. Launch with Node.js 22.13 or newer:

    npm install
    npm start

Open http://127.0.0.1:3030. Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL in the server environment to enable generation. Without credentials you can still edit, save locally and export Markdown. Each generation sends the brief and reference to Anthropic and may incur charges. The latest draft lives in this browser. Use Saved revisions to keep a snapshot on this computer, or download important work.

## Import references

Select a PDF, DOCX or UTF-8 TXT file in the document brief. Extracted text is appended with its filename and can be edited before generation. PDF extracts include page numbers. Scanned pages require OCR before import. Each upload is limited to 8 MB and combined reference text to 80 KB. Extraction runs locally. Generation sends the resulting reference text with the brief to Claude.

## Delivery roadmap

1. Pilot workflow: brief, reference text, editable outline, section generation, usage and Markdown download.
2. Projects, authentication, server-side revisions, role checks and private file ingestion.
3. Background jobs, encrypted administrator-managed credentials, budgets and spend reporting.
4. Rich editing, Word/PDF/HTML/TXT exports, acceptance tests and recovery drills.

Keep this pilot bound to loopback. Shared deployment requires authentication, budgets and private project storage.
