# Matrix workspace

- [`app`](packages/app) contains the Tauri 2 desktop app and its SvelteKit 3 frontend.
- [`bridge`](packages/bridge) provides OAuth for Matrix ERP MCP on Cloudflare Workers. Users sign in with the existing self-hosted Supabase Auth instance.
- [`backend`](packages/backend) owns the database schema for Supabase Cloud and self-hosted Supabase.

## Desktop development

Use Node.js 22.17+ on the 22.x line, 24.x, or 26+, plus pnpm and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your platform. The development toolchain is verified with Node.js 26.

Run these commands from the workspace root.

```sh
pnpm install
pnpm app:tauri dev
```

Run `pnpm app:tauri build` to package the desktop app or `pnpm app:dev` to start the Vite dev server. SvelteKit generates a static SPA in `packages/app/build/` for Tauri. The experimental Svelte and SvelteKit flags match the reference project. Remote functions require a server at runtime, so desktop code calls native functionality through Tauri commands.

The ERP currently runs as a UI preview. Sign-in and password recovery only change the displayed view. You can open the overview with a sample email address and password.

## Matrix Backend

Install the workspace dependencies with `pnpm install` and start a Docker-compatible container runtime. Run these commands from the workspace root.

```sh
pnpm backend:start
pnpm backend:status
```

Open Studio at `http://127.0.0.1:54323`. The local API is at `http://127.0.0.1:54321`. To connect the Bridge to it, set that URL and the local publishable key shown by `status` in the Bridge's `.dev.vars` file.

Run `pnpm backend:stop` to stop the local stack and keep its data. See the [backend instructions](packages/backend/AGENTS.md) for the migration workflow.

## Matrix Bridge

Copy `packages/bridge/.dev.vars.example` to `.dev.vars` in the same folder. Set `SUPABASE_URL` to the base URL of your Supabase gateway and `SUPABASE_KEY` to its publishable or legacy anon key. The sign-in page uses existing accounts with email and password, and supports TOTP for accounts with MFA.

```sh
pnpm bridge:dev
pnpm bridge:test
```

Open `http://127.0.0.1:8787` for local development.

For production, set `BRIDGE_ORIGIN` to the public HTTPS origin without a trailing slash. Configure the Supabase values as Worker variables or secrets. Add your Workers KV namespace ID to the `OAUTH_KV` binding in [`wrangler.jsonc`](packages/bridge/wrangler.jsonc). Bind your private MCP Worker as `MCP_BACKEND` using Wrangler's `services` configuration, then run `pnpm bridge:deploy`.

MCP clients connect to `https://<bridge-host>/mcp`. The Bridge publishes discovery metadata, handles OAuth code exchange with PKCE, and validates tokens for this resource. It forwards MCP requests to the private binding at `https://mcp.internal/mcp` with the verified Supabase user ID in `x-matrix-user-id`. The MCP backend must keep this endpoint private, authorize tool calls and bind MCP sessions to that user ID. The `erp-mcp` package name is reserved for that implementation.

Supabase verifies users at sign-in and consent. The Bridge issues its own OAuth tokens, with a 15-minute access token and a grant that expires after at most one day. Configure the Bridge and MCP backend separately from Supabase's OAuth server.

## Development tools

- `pnpm app:check` and `pnpm bridge:check` check Svelte and TypeScript.
- `pnpm app:lint` and `pnpm bridge:lint` check formatting and run ESLint. Use `pnpm app:format` or `pnpm bridge:format` to apply Prettier.
- `pnpm app:test` and `pnpm bridge:test` install Chromium and run Vitest and Playwright.
- `packages/app/vite.config.ts` configures DevTools, enhanced images, mdsvex and Paraglide. Update the translation catalogs in `packages/app/messages/`. Spanish is available at `/` and English at `/en`.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer).
