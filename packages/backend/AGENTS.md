# Matrix Backend

Follow the [workspace instructions](../../AGENTS.md). This package owns the versioned database structure for Matrix on Supabase Cloud and self-hosted Supabase. Manage target instances and their credentials outside the repository.

## Local development

- Use the Supabase CLI version pinned in `package.json`. The CLI manages local containers through a Docker-compatible runtime. Keep upstream Supabase clones, self-hosted Compose files, and deployment infrastructure outside the repository.
- Install dependencies with `pnpm install` at the workspace root. Run the commands below from the workspace root. Use `pnpm backend:supabase` to pass other commands to the CLI.

```sh
pnpm backend:start
pnpm backend:status
pnpm backend:stop
```

- Track the local CLI configuration, migrations, and tests. Keep credentials, secrets, and real data out of Git. When reproducible fixtures are needed, add them to `supabase/seed.sql` and enable `db.seed.enabled` in the local configuration.

## Database changes

1. Run `pnpm backend:supabase migration new <name>` and add the SQL in `supabase/migrations/`. Version tables, indexes, SQL functions, triggers, grants, and RLS policies as migrations. Use a new migration to change anything already applied to a shared environment.
2. Apply pending migrations with `pnpm backend:supabase migration up`. Verify the schema can be rebuilt with `pnpm backend:supabase db reset`, which replaces local database data. These commands target the local stack by default in CLI v3. Run `pnpm backend:supabase test db` when the change includes pgTAP tests.
3. Check PostgreSQL versions and extension availability in both target environments before using version-specific features. Define explicit grants and RLS policies for tables exposed through the Data API.

Create Edge Functions with `pnpm backend:supabase functions new <name>` and test them with `pnpm backend:supabase functions serve <name>`. Keep their source under `supabase/functions/`.

## Deployments

Apply remote schema changes through versioned migrations. Use `pnpm backend:supabase db push --remote --dry-run` to review the plan for a linked Supabase Cloud project. For a self-hosted instance, use `pnpm backend:supabase db push --remote=<postgres-url> --dry-run` with its PostgreSQL connection URL. Retrieve that URL from the deployment environment.

[Local development](https://supabase.com/docs/guides/local-development) · [Database migrations](https://supabase.com/docs/guides/deployment/database-migrations) · [Local Edge Functions](https://supabase.com/docs/guides/functions/local-quickstart)
