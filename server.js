require('dotenv').config();
const express = require('express');
const { logClick } = require('./sheets');

const app = express();
const PORT = process.env.PORT || 3000;

// The real OneLink URL you want to send people to
const ONELINK_BASE_URL = process.env.ONELINK_BASE_URL || 'https://redtag.onelink.me/DKsU/aatpy3sq';

// GET /r/:phone  ->  logs the click, then redirects to OneLink
app.get('/r/:phone', async (req, res) => {
  const phone = req.params.phone;
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  const userAgent = req.headers['user-agent'] || '';

  // Pass the phone number through to AppsFlyer too, as af_sub1,
  // so it also shows up in AppsFlyer's own dashboard/install attribution.
  const destinationUrl = `${ONELINK_BASE_URL}?af_sub1=${encodeURIComponent(phone)}`;

  try {
    // Log first so we never lose a click even if the redirect somehow fails downstream
    await logClick({ phone, ip, userAgent, destinationUrl });
  } catch (err) {
    // Don't block the user's redirect just because logging failed -
    // log the error server-side and continue.
    console.error('Failed to log click to Google Sheets:', err.message);
  }

  res.redirect(302, destinationUrl);
});

app.get('/health', (req, res) => res.send('ok'));

app.listen(PORT, () => {
  console.log(`Link tracker listening on port ${PORT}`);
});
