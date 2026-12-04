# Matrix Workspace

Read any package-level `AGENTS.md` before changing that package.

## Workspace layout

| Package | Directory | Responsibility |
| --- | --- | --- |
| `app` | `packages/app` | TypeScript and SvelteKit 3 desktop frontend. Tauri 2 hosts the static SPA in its WebView. |
| `bridge` | `packages/bridge` | SvelteKit OAuth bridge on Cloudflare Workers. Supabase Auth verifies users. |
| `backend` | `packages/backend` | Versioned database structure for Supabase Cloud and self-hosted Supabase. See the [backend instructions](packages/backend/AGENTS.md). |

## Language and wording

- Write all repository content in English, including code, identifiers, filenames, comments, documentation, tests, diagnostic messages, and commit or PR text. Only i18n content may use another language. Keep i18n keys in English and write translated values in the target language.
- Do not use `so` as a connector. Omit filler transitions and use short, direct sentences. Preserve exact spelling when quoting identifiers, commands, or upstream errors.

## Project structure

- Follow the owning package's directory structure and use neighboring modules as a reference. Place feature code in its module and promote code to a shared directory when multiple features reuse it.
- In the ERP, keep screen-level components in `src/lib/modules/<feature>/views`, feature components in `ui`, data access and models in `data`, type declarations in `types`, and helpers in `utils`. Keep cross-feature types in `src/lib/types` and reuse the existing `src/lib/shared` directories for shared components and utilities.
- Preserve reserved directories with a `.gitkeep` file until they contain tracked project files.

## Code organization and formatting

- Order declarations as imports, constants, variables and state, then functions and remaining logic. When an initializer depends on a declaration, place the dependency first and keep related declarations together.
- Indent each nested block consistently with the surrounding file. Use tabs for TypeScript and Svelte in the apps. Align closing braces and tags with their opening lines.
- Leave a blank line between logical groups, such as imports, declarations, functions, and distinct steps in a function. Keep statements that form one operation together.
- In Svelte and HTML, put nested elements and component children on their own indented lines. Write multiline content between matching opening and closing tags. Keep simple text-only elements and self-closing components on one line when they fit comfortably.
- Add a short comment where intent, an invariant, or a complex step is difficult to infer. Explain the reason or constraint in terms a maintainer can use.

## Code and UI

- Reuse existing modules, Svelte components, and Fluent UI tokens. Match established naming, types, and public APIs. Prefer existing code or platform APIs before adding dependencies. Put runtime imports in the owning package's `dependencies`.
- Keep SvelteKit configuration in each app's `vite.config.ts`. Keep ERP browser code compatible with the static build and Tauri WebView. Use Tauri commands for native capabilities. Keep Worker bindings and server secrets in server-side Bridge code.
- Prefer Svelte bindings and reactive primitives when they express the behavior directly. Reuse `fluentui-svelte` components and `fluentui-icons-svelte` icons. Preserve keyboard interaction and accessible labels. Check affected UI in light and dark themes.
- Put translatable UI copy in the owning app's `messages/` catalogs. Update `en.json` and `es.json` together and preserve matching interpolation variables.

## Verification

- Check types, formatting, and behavior in each affected package.
- Keep tests focused on behavior that can regress, including public APIs, keyboard interaction, forms, and edge cases. Follow existing test patterns. Report failed or blocked checks with the specific error.
- Follow the backend instructions to verify schema changes. Keep instance credentials, deployment infrastructure, and real data outside the repository.
