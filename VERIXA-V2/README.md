# VERIXA AI 2.0
Developed by Sabinesh S

## Local start
Use Node 22.12+ with npm. Open this folder in Antigravity.

    npm ci
    npm run dev

To produce the portable HTML run npm run build. Open dist/index.html in Chromium or serve dist with npm run preview. On Vercel use Vite, npm run build and dist. No rewrite rules are needed for hash navigation.

## First run
Select Get started → Continue as guest → enter your display name → New project. Import a small UTF-8 codebase, add one requirement per line and optionally add Markdown or text documentation. Upload limits are 5 MB per selection, 150 accepted files, 250 KB per file and 3.5 MB of accepted text at import. Excluded paths include .env files and node_modules. Review your input for private data before import. Use trusted archives only.

The four views connect a local import graph, human-reviewed evidence links, documentation revisions and change review. Open a file, edit a draft and approve or reject its diff. History retains up to 40 events and can propose earlier contents for approval. Changes affect a browser copy. Drafts are in memory. Projects use IndexedDB per browser origin. Guest data is shared on the same device and browser profile. Signing out leaves local data intact. Export a ZIP before clearing browser data or changing origins. ZIP contains accepted source and a JSON report, not a full session backup. Re-import the source folder separately.

## Scope
This is a React frontend with local pattern matching. File indexing covers UTF-8 source including Python, JS, TS, Java, C/C++, R and SAS. Syntax highlighting and declaration recognition vary. Matching uses simple Latin keyword overlap and import heuristics. Documentation flags are conservative. A human must validate each link. There is no execution, security audit, automatic test verification, full semantic parsing, RAG, remote repository sync or server storage.

## Optional services
Guest mode needs no keys. Email and OAuth require your own Supabase project. Copy .env.example to .env.local, set only public client values and restart or rebuild. Set confirmation and recovery email templates to use {{ .Token }} and configure provider callbacks and allowed site redirects. Use a hosted HTTPS or localhost origin. This only enables identity. Guest projects do not transfer to an account. External providers need separate setup and testing.

The assistant can submit the selected file contents, filename and prompt to a user-operated Ollama at localhost port 11434 with a model installed and the frontend origin permitted. Use only a trusted local endpoint. Proposed model changes require review. Neither service is bundled.

## Source
main.jsx and Core.jsx implement the scroll tour. Product.tsx handles navigation, identity and project storage. Wizard.tsx handles imports. Studio.tsx implements the workspace. services/api.ts provides local indexing. types/verixa.ts describes project data. The Vite build transpiles TSX without a separate type check.
