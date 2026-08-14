require('dotenv').config();
const express = require('express');
const { logClick } = require('./sheets');

const app = express();
const PORT = process.env.PORT || 3000;

// Map of short keys -> destination OneLink URLs.
// Add/remove entries here whenever your set of campaign links changes.
const LINKS = {
  english: process.env.ONELINK_URL_ENGLISH || 'https://redtag.onelink.me/DKsU/eng2ftd8',
  arabic: process.env.ONELINK_URL_ARABIC || 'https://redtag.onelink.me/DKsU/70yntnuu',
  'ksa-english': process.env.ONELINK_URL_KSA_ENGLISH || 'https://redtag.onelink.me/DKsU/aatpy3sq',
  'ksa-arabic': process.env.ONELINK_URL_KSA_ARABIC || 'https://redtag.onelink.me/DKsU/exb3hynp',

  // Tanishq "Festival of Diamonds" - same destination, 4 different CTA text variants.
  // The link key tells you which text drove each click.
  'tanishq-shine-brighter': process.env.TANISHQ_URL || 'https://www.tanishq.co.in/festival-of-diamond?lang=en-IN',
  'tanishq-sparkles-everyday': process.env.TANISHQ_URL || 'https://www.tanishq.co.in/festival-of-diamond?lang=en-IN',
  'tanishq-diamond-designs': process.env.TANISHQ_URL || 'https://www.tanishq.co.in/festival-of-diamond?lang=en-IN',
  'tanishq-exciting-offers': process.env.TANISHQ_URL || 'https://www.tanishq.co.in/festival-of-diamond?lang=en-IN',
};

// GET /r/:linkKey/:phone  ->  logs the click, then redirects to the matching OneLink URL
app.get('/r/:linkKey/:phone', async (req, res) => {
  const { linkKey, phone } = req.params;
  const baseUrl = LINKS[linkKey];

  if (!baseUrl) {
    return res.status(404).send('Unknown link');
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  const userAgent = req.headers['user-agent'] || '';

  // Pass the phone number through to AppsFlyer too, as af_sub1,
  // so it also shows up in AppsFlyer's own dashboard/install attribution.
  // Use "&" instead of "?" if the destination URL already has query params
  // (e.g. the Tanishq link already has ?lang=en-IN).
  const separator = baseUrl.includes('?') ? '&' : '?';
  const destinationUrl = `${baseUrl}${separator}af_sub1=${encodeURIComponent(phone)}`;

  try {
    // Log first so we never lose a click even if the redirect somehow fails downstream
    await logClick({ phone, linkKey, ip, userAgent, destinationUrl });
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
