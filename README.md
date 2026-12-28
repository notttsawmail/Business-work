# दैनिक हिसाब — local version

This is a local Next.js register. It stores its data in `data/register.json` and does not need any external service. Login is temporarily disabled for local use.

## Vercel demo deployment

The app can be deployed to Vercel without Supabase or login. On Vercel, entries and uploads are stored in temporary function storage, so they can disappear whenever Vercel starts a new function instance. Use this only as a UI/demo deployment, not as the permanent business register.

## Start it

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` if you need to configure uploads. Authentication settings are not needed while login is disabled.
3. Run `corepack enable` (once, if needed), then `pnpm install` and `pnpm dev`.
4. Open `http://localhost:3000`.

## Files and backups

Uploaded JPG, PNG and PDF files are stored in `data/uploads`; the register and archive information is stored in `data/register.json`.

Run `pnpm run backup` daily (or schedule it with cron/Task Scheduler). It produces `data/backups/<timestamp>/register.json` and a copy of the upload files. To restore, stop the app, replace `data/register.json` and `data/uploads` with the copies in a backup folder, then restart the app.

For a daily cron job at 1:30 AM: `30 1 * * * cd /path/to/project && pnpm run backup`.
