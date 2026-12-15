# Luxury remodeling demo: Ironwood Design & Build

A twelve-page portfolio concept by Rivalto Media. The company and its projects are fictional.
Plain HTML, CSS and JavaScript. Nothing to install: open `index.html` in a browser.

## Rebrand it for a client

1. **Open `settings.js`.** It holds the business name, wordmark, phone, email, hours, region and brand colors. Save it and refresh, and every page updates.
2. **Edit the wording.** Services, questions, process stages and project stories are written directly in each `.html` page.
3. **Swap the photos.** Files are in `images/`. The number at the end of each name is its width in pixels. Keep the same file names and you won't need to change any code.

| Pages | What they are |
|---|---|
| `index`, `services`, `portfolio`, `about`, `contact` | Main pages |
| `project-*.html` | One page for each of the seven concept projects |

**To add a project:** copy a `project-*.html` page, change its text and photos, then copy one `<a class="work">` block in `portfolio.html` and point it at the new page. Its `data-kinds` sets which filters show it: `kitchens`, `bathrooms`, `living`, `whole-homes` or `additions`. Also update the places that say "seven".

The header and footer are repeated on every page, so a menu change has to be made in each one.

## Before a real client goes live

- [ ] **Replace every project with the client's own work.** These are stock photos of other people's homes and must never be presented as a client's finished projects.
- [ ] **Replace the "before" images.** They were created digitally from the finished photos. Use real ones, or remove the comparisons.
- [ ] Set `demo: false` in `settings.js`. This hides the fictional-concept notices.
- [ ] Remove the remaining "concept" wording on the home, portfolio and project pages.
- [ ] Delete `<meta name="robots" content="noindex, nofollow">` from every page, so search engines can list the site.
- [ ] Find and replace the sample name, phone and email in the `.html` files too. Link previews read those before `settings.js` runs.
- [ ] Change the `og:url` and `og:image` lines to the new web address. They currently point to `ironwood.rivaltomedia.com`. Replace `images/share.jpg` as well.
- [ ] **Connect the consultation form.** It doesn't send anything yet, even with demo mode off.
- [ ] Add the client's real licenses, insurance, team and reviews to the About page.
- [ ] Have the client confirm every promise, timeline and technical claim.


## Put it online (Cloudflare)

This demo is published by Cloudflare from its GitHub repository, at **https://ironwood.rivaltomedia.com/**. The repository can be private: Cloudflare reads it directly.

- `wrangler.jsonc` holds the Cloudflare settings. The Worker is named `ironwood-demo`, and the name must match the project in the Cloudflare dashboard.
- `.assetsignore` keeps the README, notes and settings files from being published as web pages.

To set it up:
1. Upload everything inside this folder to the repository (Ctrl + A, then drag in), and commit.
2. In Cloudflare, go to **Workers & Pages > Create application > Import a repository**. Pick the repository, name the project `ironwood-demo`, leave the build command empty, and keep the deploy command as `npx wrangler deploy`.
3. When the deploy finishes, open the Worker, go to **Settings > Domains & Routes > Add > Custom domain**, and enter `ironwood.rivaltomedia.com`.

After that, every commit to the repository updates the live demo.
