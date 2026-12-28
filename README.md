# दैनिक हिसाब — local version

This is a local Next.js register. It stores its data in `data/register.json` and does not need any external service. Login is temporarily disabled for local use.

## Vercel demo deployment

The app can be deployed to Vercel without Supabase or login. On Vercel, entries and uploads are stored in temporary function storage, so they can disappear whenever Vercel starts a new function instance. Use this only as a UI/demo deployment, not as the permanent business register.

## Start it

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` if you need to configure uploads. Authentication settings are not needed while login is disabled.
3. Run `corepack enable` (once, if needed), then `pnpm install` and `pnpm dev`.
4. Open `http://localhost:3000`.

## Sales and expenses

Enter the total sale and the portion received through mobile banking. Cash received is calculated as total sale minus mobile receipts. Enter expenses in the cash and/or mobile expense columns; these payments reduce their corresponding balances. The register carries balances across days within a Nepali month and starts each new month at zero.

Older expense amounts remain unchanged. If an older amount has no payment split, it does not reduce either balance until you allocate it to cash or mobile. You can allocate part of it at a time; only the allocated amounts are deducted.

## Files and backups

Uploaded JPG, PNG and PDF files are stored in `data/uploads`; the register and archive information is stored in `data/register.json`.

Run `pnpm run backup` daily (or schedule it with cron/Task Scheduler). It produces `data/backups/<timestamp>/register.json` and a copy of the upload files. To restore, stop the app, replace `data/register.json` and `data/uploads` with the copies in a backup folder, then restart the app.

For a daily cron job at 1:30 AM: `30 1 * * * cd /path/to/project && pnpm run backup`.
