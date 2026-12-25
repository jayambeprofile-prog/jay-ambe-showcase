# Jay Ambe Profile website

A mobile-friendly, multi-page architectural hardware website for Jay Ambe Profile and Germination.

## Pages
- `index.html` — Home
- `gallery.html` — Gallery and installations
- `products.html` — Searchable products, category filters, specifications and WhatsApp enquiry list
- `ecatalogue.html` — Existing 95-page Heyzine flipbook and original Google Drive PDF link
- `contact.html` — Office details, map and social links
- `contact.html` — Contact details, office map and social links
- `terms.html` — Terms & conditions
- `admin.html` — Private media upload and catalogue management

## Brand and image handling
- JMB logo: `jmb-logo.png`
- Germination logo: `germination-logo.png`
- Product image elements use natural colours and `object-fit: contain`; they are not tinted to match the page theme.
- External image links that fail show a neutral placeholder. The admin upload page can replace a product image by code or replace a historic Gallery image by its original source URL.
- The website keeps the static product catalogue in `catalog-data.js`. New uploads are loaded from Supabase and merged into the public pages.

## Local / static hosting
The public pages are static and can be hosted by GitHub Pages. The site is published from the repository root.

## Admin uploads (one-time setup required)
GitHub Pages does not run a private server or provide a secure file-upload endpoint. The admin upload page therefore uses Supabase Auth, Storage and Postgres with Row Level Security.

1. Create a Supabase project at https://supabase.com/.
2. In Supabase, open **SQL Editor**, create a query, paste the entire contents of `supabase-setup.sql`, and run it.
3. In Supabase **Authentication → Users**, add an admin user with your own email and a strong password. Keep public sign-ups disabled.
4. In SQL Editor, run this statement after replacing the email with the exact email of that admin user:

   ```sql
   insert into public.catalog_admins(user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
   on conflict (user_id) do nothing;
   ```

5. In Supabase **Project Settings → API**, copy the Project URL and the **anon / publishable** key.
6. Open `config.js` in this repository and set:

   ```js
   window.JMB_SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
   window.JMB_SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY";
   ```

7. Commit `config.js`, wait for GitHub Pages to deploy, then open:
   `https://jayambeprofile-prog.github.io/jay-ambe-showcase/admin.html`
8. Sign in using the admin user created above. Upload JPG, PNG or WebP images up to 10 MB.

### Security notes
- The browser must only contain the Supabase Project URL and public anon/publishable key.
- Never put a Supabase service-role key, database password, or private API key in `config.js`, HTML, or JavaScript.
- Public users can read active catalogue/gallery records and published media. Only users listed in `catalog_admins` can insert, update or delete records and upload media.
- Product image replacements are matched by exact product code. If codes are duplicated, a replacement affects all static products sharing that code.
- Gallery image replacements are matched by the exact original image URL.

## Existing catalogue links
The E-Catalogue page preserves the supplied Heyzine flipbook and Google Drive PDF link. The flipbook remains hosted by Heyzine.
