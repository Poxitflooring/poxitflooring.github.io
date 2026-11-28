# poxitflooring.com.au

Static website for Poxit Flooring Pty Ltd, hosted on GitHub Pages.

## Things only Dom can do

### 1. Google Analytics 4 (form, call and text tracking)
1. In Google Analytics, open Admin, then Data streams, then your web stream, and copy the Measurement ID (starts with `G-`).
2. In this repo open `js/site.js` and paste it between the quotes on the line `GA_ID: ""`.
3. Commit. Tracking switches on by itself. The site sends three events:
   - `generate_lead` when a quote form is sent
   - `call_click` when someone taps a phone number
   - `text_click` when someone taps a text link
4. In GA4, go to Admin, then Events, wait a day for the events to appear, then switch on "Mark as key event" for all three.

### 2. Google Search Console
Easiest: add a Domain property for `poxitflooring.com.au` and verify with the DNS TXT record Google gives you (done at your domain registrar, no website change needed).
Or: choose the HTML tag method, copy the code, and paste it into the commented line near the top of each page's `<head>` (search for `google-site-verification`). Then submit `https://poxitflooring.com.au/sitemap.xml`.

### 3. Customer confirmation email (free)
Formspree only sends automatic replies on paid plans. This free method sends the email from your own Google account:
1. Go to https://script.google.com while signed in as dominic@poxitflooring.com.au and click New project.
2. Delete the sample code and paste everything from `setup/autoresponder.gs`. Click Save.
3. Click Deploy, then New deployment. Click the gear icon and choose Web app.
4. Set "Execute as" to Me and "Who has access" to Anyone. Click Deploy.
5. Click Authorise access, choose your account, click Advanced, then "Go to project (unsafe)", then Allow. (It's your own script, this warning is normal.)
6. Copy the Web app URL (ends in `/exec`).
7. In `js/site.js` paste it between the quotes on the line `AUTORESPONDER_URL: ""`. Commit.
It sends at most one email per address every 6 hours and 50 a day, so it can't be abused.

### 4. Swap the finish tier photos
The Classic, Gold, Platinum and Black Label cards use stand in photos. Replace these files with your own 480 x 360 WebP photos using the same names:
`img/tier-classic-480.webp`, `img/tier-gold-480.webp`, `img/tier-platinum-480.webp`, `img/tier-black-480.webp`

### 5. Update the Google review count
The count (18) is in the build script. Ask Claude to update it, or search the HTML for `18 Google reviews`.

## Where things live
- Quote form posts to Formspree `xkoegkka`
- Reviews widget: Elfsight `4a4c0d4c-58d3-4bc1-9194-c1d2b0ba8d8f`, with a fallback that shows the rating and a Google link if the widget doesn't load
- Photos: `img/`, compressed WebP in 480, 900 and 1350 px widths
