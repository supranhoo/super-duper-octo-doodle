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

## Export a draft

Choose an export format below the editor. Word exports editable headings, paragraphs and tables. HTML and print use the same document structure. Choose landscape for wide scorecards. For PDF, choose Print / Save as PDF and select the PDF destination in the browser print dialog. Markdown preserves the full source. Plain text uses tabs between table cells.

## Account workspaces

For account mode, set OPTRA_ACCOUNTS_JSON to a JSON object mapping lowercase usernames to distinct passwords of at least 16 characters in the server environment before startup. Keep the actual value outside Git. Restart after changing accounts. An absent variable enables the original local pilot. Invalid configuration stops startup.

Each signed-in account gets its own server revision directory. Existing single-user revisions stay in the original workspace. Sessions expire after eight hours or on restart. Drafts autosave in browser storage under the account name. Use separate OS or browser profiles on shared computers because users of a browser profile can inspect its local storage. Save a server revision before changing devices. The server continues to bind to loopback. Account mode currently supports private workspaces; project sharing and role delegation are pending.

### Creator and viewer accounts

Existing password-string accounts keep creator access. To give an account read-only access, set its configuration value to an object with password and role fields. Supported roles are creator and viewer. Restart after changing configuration.

Creators can select a saved revision, enter another configured username and send a copy. The recipient can open it under Saved revisions after refreshing their page. This shares all fields of that snapshot, including its reference text. Subsequent changes stay private until a new revision is shared. Viewers can read and export their revisions. The server rejects their generation, import, save and share requests.
