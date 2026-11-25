# Show Your Work backend

The hosted Supabase project is **Webmaster 26-27** (`kmnotlbxvlvqjkgpurlj`) in the **Webmaster** organization (`zyprvtmoiuopqozwlwhh`). It runs on Supabase Free in `us-east-1` with both checked-in migrations applied. Enable Anonymous Sign-Ins in the dashboard before turning on the hosted boards. The Local board and puzzle progress work with both settings unset.

### Vercel setup

1. In Supabase, open the Webmaster 26-27 project. Enable **Anonymous Sign-Ins** under **Authentication → Sign In / Providers**. Copy the project URL from the **Connect** dialog and the publishable key from **Project Settings → API Keys**.
2. In Vercel, open the site's **Settings → Environment Variables**. Set `PUBLIC_SUPABASE_URL` to the project URL and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the publishable key for Production. Set them for Preview if previews should use the same leaderboard. Use `.env.example` as the template for a local `.env`.
3. Redeploy the site so Astro reads the values at build time. Open the Global tab or complete a puzzle to start the anonymous session and choose a nickname. The first online action loads the SDK.

Keep the database password and secret or service-role keys in the Supabase project administration settings.

## Data and privacy

Students sign in anonymously and choose a nickname. Ask them to use a made-up handle and leave names, school details, contact information, and other identifiers out of their work. Nicknames are unique regardless of case and have a small profanity and impersonation blocklist. An anonymous session lives in the browser that created it. Clearing site data or signing out can end access to that account.

The application tables store no email addresses, real-name fields, or IP addresses. Supabase Auth and hosting may process connection metadata for service operation and abuse controls. The app does not copy that data into its tables. Player-owned records use an Auth UUID internally and are deleted when an administrator deletes that anonymous account. A friend code can be shared intentionally and is visible to its owner.

- **Puzzles and leagues** store outcomes, timings, hint use, rating changes, and weekly XP. The first correct solve for a puzzle adds 16 rating points and 10 XP, or 8 rating points and 5 XP with a hint. An incorrect attempt before the first solve subtracts 12 rating points, down to 100. XP accrues for players who have joined that UTC week's league. The week starts on Monday, placement is based on rating at join time, and each bucket holds up to 30 players. The database accepts timing and correctness from the static site, so these scores are for classroom play.
- **Human or AI** keeps one vote per anonymous account and item within a round. The API returns a count and percentage correct after at least five votes. Individual votes and identities stay private.
- **Promptathon** stores one entry per account and challenge, of up to 2,000 characters. Peers can see the nickname and entry text. The submission check blocks common contact patterns. Peer scores run from 1 to 5, with one score per entry and no self-votes. The API returns ranked entries with average scores and counts.
- **Spectator mode** is opt-in when the UI calls `publishLiveSession`. It shares a nickname and progress from 0 to 100 through an ephemeral session ID. Viewers do not receive guesses, prompt text, friend codes, or Auth UUIDs. Call `stopLiveSession` when play ends. The snapshot stops listing sessions after five minutes without an update.

## Database access

Every application table has row-level security. An unauthenticated client has no application table or RPC access. Signed-in anonymous players can read and change their own profile nickname, insert their own puzzle attempts, and read friendship edges touching their account. Other reads and writes use narrowly scoped RPCs. The Global and Friends boards rank by online rating overall and by each player's best correct, unassisted solve time for a selected puzzle. The Friends board includes the caller and their friends. League standings are restricted to league members. Private database functions serve the RPCs and enforce caller identity. The Realtime publication includes `live_sessions`, and spectators subscribe to sanitized events on private Broadcast channels.

If a public setting is missing, the client wrappers return `null`. When configured, they surface backend errors to the caller. Call `signInAnonymously` before online actions and `setNickname` before using features that require a player profile.

## Migrations and hosted settings

The connector recorded `20261124203751_webmaster_backend.sql` and `20261124204011_leaderboard_and_rls.sql`. The follow-up adjusted the RLS policies flagged by the Performance advisor and added the ranked-solve endpoint. The Security and Performance advisors currently report informational findings for RPC-only tables and indexes on the new project.

1. Use the Supabase connector to apply the checked-in SQL from `supabase/migrations/` to the intended project. With an already linked Supabase CLI, use `supabase db push`. Check migration history first and use one method for each migration. If the connector records a different timestamp, match the filename prefix to the recorded version before future CLI pushes.
2. Under **Authentication → Sign In / Providers**, enable anonymous sign-ins. Disable email, phone, and other identity providers and keep manual linking disabled. The public wrapper accepts a CAPTCHA token if the project enables bot protection.
3. Run the Security and Performance advisors. Check that the Data API exposes `public` and that `backend_private` stays outside the exposed schemas.
4. Use the connector's TypeScript generator for `src/core/backend/database.types.ts`, then build and check the static site again.
