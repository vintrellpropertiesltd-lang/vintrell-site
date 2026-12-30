# New site: notes

Everything on this branch (`new-site`) is the finished build. It is not live. The live site is `main`, and nothing here changes it until the branch is merged.

Plain HTML, one stylesheet, one script. No build step. `off-market.html` opens at `/off-market`.

## What's where
- `index.html`, `off-market.html`, `how-we-work.html`, `walkthrough.html`, `project-management.html`, `about.html`, `ai.html`: the pages
- `login.html`, `portal.js`, `portal.css`: the investor portal, on its own page. Same database as before.
- `privacy.html`, `terms.html`: moved out of the old home page
- `site.js`: scroll films, forms, menu. Old addresses such as `/#login` and `/#property` are passed on to the new pages.
- `img/living-*.json` and `img/cut.json`: the scroll films, one picture per line. `o` is as bought, `n` is after the work.
- `demo/`: the demo house walkthroughs, kept in parts because they're large
- `.github/workflows/keep-awake.yml`: asks the database one small question every two days so the free plan doesn't switch it off. It only runs once it's on `main`.

## Still to do
1. A photo of Kaden on `index.html` and `about.html`, cropped like Will's (4 wide by 5 high, plain light background).
2. Both stories on `about.html`, in their own words.
3. Check the prices on `ai.html`.
4. Restyle the four search pages, `sell-your-hmo.html` and the two AI pages to match, using `site.css`. They work as they are.
5. Add the new pages to `sitemap.xml`.

## At launch only
Take the `noindex` line and the "Preview, not live" strip off every page, then merge.
