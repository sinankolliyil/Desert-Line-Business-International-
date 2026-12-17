# Desert Line website

Static HTML/CSS/JS site with a blog edited in Sanity. `npm run build` writes the site to `dist/`.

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
Add `offer` and `category` to the webhook filter: `_type in ["post","offer","category"]`.

Enquiry forms use FormSubmit. The first message triggers an activation email to the business address; click its link once.

## Host on Vercel
1. Import the GitHub repo in Vercel and pick the branch that has the blog.
2. Add the environment variables `SANITY_PROJECT_ID` and `SITE_URL` (your domain, for example `https://yourdomain.com`).
3. In Vercel: Settings > Git > Deploy Hooks, create a hook.
4. In sanity.io/manage: API > Webhooks, paste that URL (method POST, dataset `production`, trigger on create, update and delete, filter `_type in ["post","offer","category"]`).
5. Add your domain in Vercel, then submit `https://yourdomain.com/sitemap.xml` in Google Search Console.

After that, press **Publish** in the Studio and the site rebuilds by itself.

`yourdomain.com/admin` redirects to the Studio. The address is set in `vercel.json`; change it if the published Studio gets a different name.

## Preview on your computer
```powershell
npm install; npm run build; python -m http.server 8001 -d dist
```
Without `SANITY_PROJECT_ID` the build uses `sample-posts.json`.
