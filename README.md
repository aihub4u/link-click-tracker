# Link Click Tracker (Phone Number → Google Sheets)

Logs every click on your personalized link to a Google Sheet (with phone number, timestamp,
IP, and user agent), then redirects the user on to your AppsFlyer OneLink URL.

## 1. Create a Google Cloud service account

1. Go to https://console.cloud.google.com/ → create/select a project.
2. Enable the **Google Sheets API** (APIs & Services → Enable APIs → search "Google Sheets API").
3. Go to **IAM & Admin → Service Accounts → Create Service Account**.
4. Give it any name (e.g. `link-tracker`). No special roles needed.
5. Open the service account → **Keys → Add Key → Create new key → JSON**. Download it.
6. Note the service account's email address, e.g. `link-tracker@your-project.iam.gserviceaccount.com`.

## 2. Create and share the Google Sheet

1. Create a new Google Sheet.
2. Add a header row: `Timestamp | Phone Number | IP | User Agent | Destination URL`
3. Click **Share** and add the service account's email (from step 1) as an **Editor**.
4. Copy the Sheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/THIS_PART_IS_THE_ID/edit`

## 3. Configure environment variables

Copy `.env.example` to `.env` and fill in:

- `GOOGLE_SERVICE_ACCOUNT_JSON` — the **entire contents** of the JSON key file, as a single-line string
- `SPREADSHEET_ID` — the Sheet ID from step 2
- `SHEET_NAME` — tab name (defaults to `Clicks`)
- `ONELINK_BASE_URL` — your OneLink URL (defaults to the one you gave me)
- `PORT` — defaults to 3000

## 4. Install and run locally

```bash
npm install
npm start
```

Test it:
```
http://localhost:3000/r/919876543210
```
This should log a row to your sheet, then redirect you to the OneLink URL.

## 5. Deploy (e.g. on Render, matching your existing setup)

1. Push this folder to a GitHub repo.
2. On Render: New → Web Service → connect the repo.
3. Build command: `npm install`, Start command: `npm start`.
4. Add the same environment variables in Render's dashboard (paste the full JSON key
   as the value for `GOOGLE_SERVICE_ACCOUNT_JSON` — Render handles multi-line/long values fine).
5. Once deployed you'll have something like `https://your-service.onrender.com`.

## 6. Generate personalized links for your campaign

For each phone number in your list, the link to actually send is:

```
https://your-service.onrender.com/r/<phone_number>
```

e.g. `https://your-service.onrender.com/r/919876543210`

You can generate these in bulk with a quick script or spreadsheet formula, e.g. in Sheets:

```
="https://your-service.onrender.com/r/" & A2
```

## Notes / things to double check

- **Rate limits**: Google Sheets API allows 60 write requests/minute per user by default —
  plenty for typical SMS/WhatsApp campaign click volumes. If you expect very high concurrent
  click bursts, consider batching writes or switching to a proper database (Postgres) with
  a periodic sync to Sheets instead of writing on every click.
- **Duplicate/repeat clicks**: this logs every click, including someone clicking the same
  link twice. If you only want unique clicks, dedupe in the sheet (or check by phone number
  before appending, at the cost of an extra read call per click).
- **Phone number format**: make sure you use a consistent format (e.g. always include the
  country code) when generating links, so you can match up rows later.
