# Desert Line website

Plain HTML/CSS/JS site with blog, offers, brand logos and product categories edited in Sanity. On Vercel, `api/render.mjs` builds each page from Sanity when it is visited. `npm run build` writes a full static copy to `dist/` for preview.

## One-time setup
1. Create a free account and project at https://www.sanity.io/manage. Copy the **Project ID**. Keep the dataset name `production` (public).
2. Publish the editor:
   ```powershell
   cd studio; npm install; $env:SANITY_STUDIO_PROJECT_ID="YOUR_ID"; npm run deploy
   ```
## Offers and products
The Studio has three sections: Blog, Offers and Products. To copy the current product categories into Sanity once, after creating the project:
```powershell
cd studio; node make-import.mjs; $env:SANITY_STUDIO_PROJECT_ID="YOUR_ID"; npx sanity dataset import categories.ndjson production
```
Enquiry forms open the visitor's mail app or WhatsApp with the message already written; no form service is used.

## Host on Vercel
1. Import the GitHub repo in Vercel. Keep **Root Directory** as the top folder and the preset **Other**.
2. Set `desertlineoman.com` as the production domain in Vercel and redirect `www.desertlineoman.com` to it. Production uses the bare domain in `site.mjs`. Remove any placeholder `SITE_URL` or set it to `https://desertlineoman.com`, then redeploy.
3. Verify the URLs in `https://desertlineoman.com/sitemap.xml` and submit that sitemap in Google Search Console.

Press **Publish** in the Studio and the change shows on the site in about a minute. No webhook or redeploy is needed.

`desertlineoman.com/admin` redirects to the Studio. The address is set in `vercel.json`; change it if the published Studio gets a different name.

## Preview on your computer
```powershell
npm install; npm run build; python -m http.server 8001 -d dist
```
Without `SANITY_PROJECT_ID` the build uses `sample-posts.json`.
