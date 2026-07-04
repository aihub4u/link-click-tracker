const { google } = require('googleapis');

// Auth using a Google service account (JSON key stored as env var, see README)
function getAuth() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME || 'Clicks';

/**
 * Appends a single click record to the sheet.
 * Columns: Timestamp | Phone Number | IP | User Agent | Destination URL
 */
async function logClick({ phone, ip, userAgent, destinationUrl }) {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A:E`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        new Date().toISOString(),
        phone,
        ip,
        userAgent,
        destinationUrl,
      ]],
    },
  });
}

module.exports = { logClick };
