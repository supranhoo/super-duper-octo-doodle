# Optra360 AI Studio

A local, single-user pilot for creating documents from a brief and reference text. Launch with Node.js 22 or newer:

    node server.mjs

Open http://127.0.0.1:3030. Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL in the server environment to enable generation. Without credentials you can still edit, save locally and export Markdown. Each generation sends the brief and reference to Anthropic and may incur charges. The latest draft lives in this browser. Download important work.

## Delivery roadmap

1. Pilot workflow: brief, reference text, editable outline, section generation, usage and Markdown download.
2. Projects, authentication, server-side revisions, role checks and private file ingestion.
3. Background jobs, encrypted administrator-managed credentials, budgets and spend reporting.
4. Rich editing, Word/PDF/HTML/TXT exports, acceptance tests and recovery drills.

Keep this pilot bound to loopback. Shared deployment requires authentication, budgets and private project storage.
