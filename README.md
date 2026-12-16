# Desert Line website

Static HTML/CSS/JS site with a blog edited in Sanity. `npm run build` writes the site to `dist/`.

## One-time setup
1. Create a free account and project at https://www.sanity.io/manage. Copy the **Project ID**. Keep the dataset name `production` (public).
2. Publish the editor:
   ```powershell
   cd studio; npm install; $env:SANITY_STUDIO_PROJECT_ID="YOUR_ID"; npm run deploy
   ```
## Host on your own server
Needs Node.js 20 or newer. In the project folder on the server:
```bash
npm install
SANITY_PROJECT_ID=YOUR_ID SITE_URL=https://yourdomain.com npm run build
```
Point the web server (Nginx or Apache) at the `dist/` folder, not at the project folder.

To publish new posts automatically, run the build every 10 minutes with cron (`crontab -e`):
```bash
*/10 * * * * cd /path/to/project && SANITY_PROJECT_ID=YOUR_ID SITE_URL=https://yourdomain.com npm run build
```
After the domain is live, submit `https://yourdomain.com/sitemap.xml` in Google Search Console.

Write posts in the Studio and press **Publish**. A post appears after the next build.

## Preview on your computer
```powershell
npm install; npm run build; python -m http.server 8001 -d dist
```
Without `SANITY_PROJECT_ID` and `SITE_URL` the build uses `sample-posts.json`.
