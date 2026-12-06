# Optra360 AI Studio completion plan

## Goal

Deliver a single-owner workflow that turns approved references into an editable, branded landscape PowerPoint and a matching video. Complete the remaining functional requirements from the BRD/PRD in staged releases. The immediate release gate is a usable presentation and video; enterprise work follows the owner pilot.

Baseline: BRD/PRD v1.0, 5 December 2026. Existing pilot features enter regression testing. An unchecked requirement means evidence is pending; it does not imply the feature is absent.

## Milestones and release gates

### 1. Single-owner presentation release

Start with a redacted training brief, approved reference, and an example containing percentages and thresholds. Add 16:9 slide preview, a source-driven chart/diagram chooser, image placement and reusable layouts. Let the owner revise one selected slide with Claude, compare, apply or discard, and undo. Add brand profiles for logos, colours, fonts, covers, footers, terms and slide masters.

**Acceptance test.** Open the exported deck in desktop PowerPoint without a repair dialog. Edit a chart or shape, verify units against the source and confirm a one-slide change preserves the other slides. Confirm a saved revision restores the same deck.

### 2. Video from the approved revision

Use the approved slide revision as the source. Preview scenes, edit captions and timing, record and replay WebM. Add narration, editable audio levels, transitions and MP4 delivery as the requested media expansion. Keep a silent option. Decide on the voice provider and associated data handling before integrating it.

**Acceptance test.** Play the exported video end to end. Check caption readability, audio sync, slide order and the final frame. Retry an interrupted render from the saved storyboard without a second Claude charge.

### 3. Reliable generation and spend controls

Add durable section jobs, AI outlines, streaming, stop, selective regeneration, checkpoints, reconnection and restart recovery. Add a server usage ledger, configurable model pricing with effective dates, request/project/user cost, monthly dashboard, daily/monthly budgets, atomic reservation and settlement. Add output limits, timeout settings, controlled retry/backoff, credential-change audit and permitted fallback.

**Acceptance test.** Interrupt a chapter, restart the server, resume it and compare completed sections. Submit two jobs against the remaining budget; excess spend is blocked. Reconcile usage and confirm historical cost survives a price change.

### 4. Authoring workspace

Add project rename/archive, objectives and instructions, structured audience/tone/language/depth fields, rich editing, tables/images, undo and selection-based AI rewriting. Add configurable prompt/template libraries with categories, variables, mandatory sections, global/project instructions, versioning and deactivation.

**Acceptance test.** Build a reusable training template, use it in two projects with distinct instructions, rewrite one passage, undo it, reopen the document and verify formatting.

### 5. Sources, research and quality

Add persistent project source folders, access-controlled retrieval, file/page citations, source versions and expiry. Add Research Studio with approved domains, research budgets, dated sources, conflict handling and claim checking. Apply the PRD section 22 weighted rubric with actionable feedback. Record unsupported critical claims for owner resolution.

**Acceptance test.** Trace a numerical slide claim to its source passage. Flag an unsupported claim, retire a source and verify it disappears from subsequent retrieval. Save the quality report alongside the reviewed revision.

### 6. Professional exports and production recovery

Complete configurable size/margins/orientation, images, wide tables, cover/headers/footers, numbering, contents, preview and clipping checks. Verify all MVP formats, then implement later format and batch-export requirements. Add audited operations, backup, restore, retention, failure recovery and accessibility checks.

**Acceptance test.** Open DOCX and PPTX in desktop Office, inspect PDF/HTML and compare against the saved revision. Restore into a clean workspace and re-export the approved deck and storyboard.

### 7. Team, integration and advanced workflows

After the owner pilot, add managed user creation, reset, activation/deactivation and restrictions; project membership, tenant isolation, mandatory approval, collaboration, SSO and audit access. Complete OCR, Drive/OneDrive, spreadsheet bulk generation, multi-step workflows, model comparison and later provider integrations. Keep optional team controls out of the owner’s default workflow.

**Acceptance test.** Exercise creator/reviewer/admin scenarios across two test organisations, reject cross-tenant access, block publication before required approval, import a spreadsheet, retry failed rows and verify separate charges.

## Execution and evidence

Implement and test a thin end-to-end path in milestone 1 first. Develop the usage ledger before enabling automatic retries or chargeable batch operations. Research depends on source management, and team deployment depends on isolation and recovery. Keep project records and user material private. Use synthetic fixtures in public tests.

Engineering owns implementation and regression evidence. The product owner verifies presentation quality, approved branding and the actual desktop/video experience. Record the commit, test result and any owner observation against each applicable requirement. Keep environment-blocked tests open. Confirm optional external providers and pricing separately. Milestones are sequenced without a committed calendar date.

## Requirement and acceptance register

- [ ] **BO-01** Reduce preparation time (At least 60% reduction)
- [ ] **BO-02** Standardise content (90% template adherence)
- [ ] **BO-03** Optimise AI expenditure (100% usage traceability)
- [ ] **BO-04** Reduce repetitive work (Reusable workflows)
- [ ] **BO-05** Utilise organisational knowledge (Central repository)
- [ ] **BO-06** Improve quality (Configurable validation)
- [ ] **BO-07** Professional documents (Multiple export formats)
- [ ] **BO-08** Commercial scalability (Multi-tenant-ready architecture)
- [ ] **BO-09** Reduce dependency on individual subscriptions (Central API access)
- [ ] **BO-10** Protect information (Role-based access and audit trails)
- [ ] **AUTH-01** Secure login/logout (P0)
- [ ] **AUTH-02** Admin-controlled user creation (P0)
- [ ] **AUTH-03** Role-based access (P0)
- [ ] **AUTH-04** Password reset (P0)
- [ ] **AUTH-05** Activate/deactivate users (P0)
- [ ] **AUTH-06** User-specific usage restrictions (P0)
- [ ] **AUTH-07** Session expiry and management (P0)
- [ ] **AUTH-08** MFA (P1)
- [ ] **AUTH-09** Organisation-level permissions (P1)
- [ ] **AUTH-10** Microsoft/Google SSO (P2)
- [ ] **PRJ-01** Create, rename, archive projects (P0)
- [ ] **PRJ-02** Project description and objective (P0)
- [ ] **PRJ-03** Project AI instructions (P0)
- [ ] **PRJ-04** Reference uploads (P0)
- [ ] **PRJ-05** Multiple documents per project (P0)
- [ ] **PRJ-06** Project knowledge repository (P1)
- [ ] **PRJ-07** Project token and cost budget (P1)
- [ ] **PRJ-08** Sharing and collaboration (P1)
- [ ] **PRJ-09** Duplicate projects (P1)
- [ ] **PRJ-10** Activity and revision history (P1)
- [ ] **GEN-01** Natural-language generation (P0)
- [ ] **GEN-02** Select content type (P0)
- [ ] **GEN-03** Model selection (P0)
- [ ] **GEN-04** Target audience (P0)
- [ ] **GEN-05** Tone and language (P0)
- [ ] **GEN-06** Length and depth (P0)
- [ ] **GEN-07** Reference attachments (P0)
- [ ] **GEN-08** Structured outline (P0)
- [ ] **GEN-09** Section-wise generation (P0)
- [ ] **GEN-10** Streaming (P0)
- [ ] **GEN-11** Stop/cancel (P0)
- [ ] **GEN-12** Regenerate selected sections (P0)
- [ ] **GEN-13** Continue incomplete generation (P0)
- [ ] **GEN-14** Multiple variations (P1)
- [ ] **GEN-15** Multiple languages (P1)
- [ ] **GEN-16** Tables, charts, flowcharts (P1)
- [ ] **GEN-17** Automated quality review (P1)
- [ ] **GEN-18** Bulk generation from spreadsheet (P2)
- [ ] **GEN-19** Configurable multi-step workflows (P2)
- [ ] **GEN-20** Compare model outputs (P2)
- [ ] **LNG-01** Divide into chapters/sections (P0)
- [ ] **LNG-02** Editable outline (P0)
- [ ] **LNG-03** Independent chapter generation (P0)
- [ ] **LNG-04** Document-level context (P0)
- [ ] **LNG-05** Chapter completion status (P0)
- [ ] **LNG-06** Resume interrupted generation (P0)
- [ ] **LNG-07** Preserve completed sections (P0)
- [ ] **LNG-08** Terminology/glossary consistency (P1)
- [ ] **LNG-09** Detect cross-chapter duplication (P1)
- [ ] **LNG-10** Automatic table of contents (P1)
- [ ] **LNG-11** Numbering and cross-references (P1)
- [ ] **LNG-12** Chapter cost monitoring (P1)
- [ ] **EDT-01** Rich text (P0)
- [ ] **EDT-02** Headings, paragraphs, lists (P0)
- [ ] **EDT-03** Tables and images (P0)
- [ ] **EDT-04** Undo/redo (P0)
- [ ] **EDT-05** Auto-save (P0)
- [ ] **EDT-06** AI revision of selection (P0)
- [ ] **EDT-07** Expand, shorten, simplify, rewrite (P0)
- [ ] **EDT-08** Spellcheck (P1)
- [ ] **EDT-09** Version history (P1)
- [ ] **EDT-10** Comments (P1)
- [ ] **EDT-11** Find/replace (P1)
- [ ] **EDT-12** Version comparison (P1)
- [ ] **EDT-13** Page layout and print preview (P1)
- [ ] **EDT-14** Drag-and-drop section ordering (P1)
- [ ] **EDT-15** Track changes and revision approval (P2)
- [ ] **PMT-01** Create/save prompts (P0)
- [ ] **PMT-02** Categorise prompts (P0)
- [ ] **PMT-03** Prompt variables (P0)
- [ ] **PMT-04** Edit/deactivate (P0)
- [ ] **PMT-05** Global instructions (P0)
- [ ] **PMT-06** Project instructions (P0)
- [ ] **PMT-07** Prompt versioning (P1)
- [ ] **PMT-08** Testing environment (P1)
- [ ] **PMT-09** Share prompts (P1)
- [ ] **PMT-10** Multi-step prompt chains (P2)
- [ ] **KB-01** Upload PDF, DOCX, text (P0)
- [ ] **KB-02** Extract XLSX, CSV, PPTX (P1)
- [ ] **KB-03** Extract text/metadata (P0)
- [ ] **KB-04** Folders/categories (P0)
- [ ] **KB-05** Attach sources to projects (P0)
- [ ] **KB-06** Retrieve relevant sections (P1)
- [ ] **KB-07** Document-based responses (P1)
- [ ] **KB-08** Source references (P1)
- [ ] **KB-09** Duplicate detection (P1)
- [ ] **KB-10** Versions and expiry (P1)
- [ ] **KB-11** OCR (P2)
- [ ] **KB-12** Drive/OneDrive integration (P2)
- [ ] **KB-13** Semantic search (P1)
- [ ] **KB-14** Organisation isolation (P0)
- [ ] **RES-01** Enable/disable web research (P1)
- [ ] **RES-02** Research plan (P1)
- [ ] **RES-03** Multiple sources (P1)
- [ ] **RES-04** Approved-domain restrictions (P1)
- [ ] **RES-05** Source URL and retrieval date (P1)
- [ ] **RES-06** Inline citations (P1)
- [ ] **RES-07** Distinguish facts and interpretation (P1)
- [ ] **RES-08** Compare conflicting sources (P2)
- [ ] **RES-09** Verify important claims (P2)
- [ ] **RES-10** Research spending limits (P1)
- [ ] **API-01** Add/replace credentials without deployment (P0)
- [ ] **API-02** Encrypt credentials at rest (P0)
- [ ] **API-03** Never expose credentials to frontend (P0)
- [ ] **API-04** Test connectivity (P0)
- [ ] **API-05** Default model (P0)
- [ ] **API-06** Configurable model registry (P0)
- [ ] **API-07** Max output tokens (P0)
- [ ] **API-08** Request timeout (P0)
- [ ] **API-09** Handle rate limits (P0)
- [ ] **API-10** Retry eligible failures (P0)
- [ ] **API-11** Credential change audit (P0)
- [ ] **API-12** Multiple keys (P1)
- [ ] **API-13** Organisation credentials (P1)
- [ ] **API-14** Model fallback (P1)
- [ ] **API-15** Additional providers (P2)
- [ ] **CST-01** Actual input/output token usage (P0)
- [ ] **CST-02** Request cost (P0)
- [ ] **CST-03** User expenditure (P0)
- [ ] **CST-04** Project expenditure (P0)
- [ ] **CST-05** Monthly dashboard (P0)
- [ ] **CST-06** Daily/monthly limits (P0)
- [ ] **CST-07** Pre-generation budget checks (P0)
- [ ] **CST-08** Block exhausted budgets (P0)
- [ ] **CST-09** Cost estimation (P1)
- [ ] **CST-10** Threshold alerts (P1)
- [ ] **CST-11** Prompt caching where supported (P1)
- [ ] **CST-12** Batch processing where supported (P2)
- [ ] **CST-13** Export usage report (P1)
- [ ] **CST-14** Historical pricing (P0)
- [ ] **CST-15** Reconcile provider usage (P1)
- [ ] **DOCX** Editable text, tables, images, pagination (P0)
- [ ] **PDF** Print-ready pages (P0)
- [ ] **HTML** Responsive styled document (P0)
- [ ] **Markdown** Structured text (P0)
- [ ] **TXT** Plain text (P0)
- [ ] **PPTX** Editable slides, charts and shapes (P1)
- [ ] **XLSX** Structured data (P1)
- [ ] **EPUB** Digital books (P2)
- [ ] **ZIP** Related documents (P1)
- [ ] **DOC-01** Page size/orientation (P0)
- [ ] **DOC-02** Margins (P0)
- [ ] **DOC-03** Organisation logo (P1)
- [ ] **DOC-04** Headers/footers (P1)
- [ ] **DOC-05** Cover page (P1)
- [ ] **DOC-06** Table of contents (P1)
- [ ] **DOC-07** Page numbering (P1)
- [ ] **DOC-08** Heading hierarchy (P0)
- [ ] **DOC-09** No overlapping content (P0)
- [ ] **DOC-10** Tables across pages (P1)
- [ ] **DOC-11** Preview (P1)
- [ ] **DOC-12** Reusable layouts (P1)
- [ ] **DOC-13** Watermarks (P2)
- [ ] **DOC-14** Batch export (P2)
- [ ] **PDF** Playwright rendering
- [ ] **NFR-01** Routine page response (Under 2 seconds)
- [ ] **NFR-02** AI feedback (Streaming/status updates)
- [ ] **NFR-03** Concurrent users (25–50, load test required)
- [ ] **NFR-04** Availability (99.5%)
- [ ] **NFR-05** Browsers (Current Chrome, Edge, Firefox, Safari)
- [ ] **NFR-06** Responsive (Desktop, tablet, mobile web)
- [ ] **NFR-07** Accessibility (WCAG 2.2 AA target)
- [ ] **NFR-08** Backup (Daily)
- [ ] **NFR-09** RPO (24 hours)
- [ ] **NFR-10** RTO (4 hours)
- [ ] **NFR-11** Auto-save (Within 10 seconds)
- [ ] **NFR-12** Upload size (Configurable, default 25 MB)
- [ ] **NFR-13** Scalability (External database/storage migration)
- [ ] **NFR-14** Maintainability (Modular, documented, version-controlled)
- [ ] **NFR-15** Observability (App/API/job monitoring)
- [ ] **NFR-16** Retention (Configurable per organisation)
- [ ] **NFR-17** Export reliability (No silent truncation)
- [ ] **NFR-18** Recovery (Resume eligible interrupted jobs)
- [ ] **BR-01** Only authorised administrators configure credentials
- [ ] **BR-02** Every chargeable request has user/system identity
- [ ] **BR-03** Check budgets before API calls
- [ ] **BR-04** Reserve estimated budget for concurrent jobs
- [ ] **BR-05** Do not silently overwrite approved documents
- [ ] **BR-06** Section regeneration preserves unrelated sections
- [ ] **BR-07** Published documents retain approved revisions
- [ ] **BR-08** Exclude deleted/expired knowledge from retrieval
- [ ] **BR-09** Do not present unsupported citations as verified
- [ ] **BR-10** Cancellation does not imply token refund
- [ ] **BR-11** Fallback respects budget and security
- [ ] **BR-12** Isolate organisation data
- [ ] **BR-13** Enforce mandatory review before publication
- [ ] **BR-14** Price changes do not modify historical costs
- [ ] **BR-15** No unauthorised cross-organisation content reuse
- [ ] **BR-16** Validate untrusted AI output
- [ ] **UAT-01** Valid API key (Connection succeeds, key masked)
- [ ] **UAT-02** Invalid API key (Safe error)
- [ ] **UAT-03** Create project (Saved and accessible)
- [ ] **UAT-04** Generate content (Returned and saved)
- [ ] **UAT-05** Upload PDF (Relevant text available)
- [ ] **UAT-06** Multi-chapter book (Chapters stored separately)
- [ ] **UAT-07** Interrupted generation (Completed sections intact)
- [ ] **UAT-08** Regenerate chapter (Other chapters unchanged)
- [ ] **UAT-09** Word export (Valid editable DOCX)
- [ ] **UAT-10** PDF export (Valid unclipped PDF)
- [ ] **UAT-11** Spending limit (New calls blocked)
- [ ] **UAT-12** Other tenant files (Access denied)
- [ ] **UAT-13** Rotate key (New requests use new key)
- [ ] **UAT-14** Rate limit (Controlled retry/queue)
- [ ] **UAT-15** Cancel (Remaining work stopped)
- [ ] **UAT-16** Server restart (Job state retained)
- [ ] **UAT-17** Restore version (Previous content recovered)
- [ ] **UAT-18** Reject review (Return for revision)
- [ ] **UAT-19** Malicious file instructions (Security remains enforced)
- [ ] **UAT-20** Concurrent users (Separate accurate usage)
- [ ] **UAT-21** Pricing update (Historical costs unchanged)
- [ ] **UAT-22** Unsupported claims (Flag in review)
- [ ] **UAT-23** Retrieve credentials (Full secret never returned)
- [ ] **UAT-24** Concurrent budget exhaustion (Excess requests rejected/queued)
- [ ] **UAT-25** Export failure (Original preserved)

## Completion rule

Close each milestone after its acceptance scenario passes. Close the overall goal when all listed deliverables have evidence, all applicable PRD acceptance scenarios pass, and the owner accepts the actual exported presentation and video. Record any scope change explicitly.
