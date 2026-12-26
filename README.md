# Jay Ambe Profile — Digital Experience

A responsive, multi-page website and product showcase for Jay Ambe Profile / Germination.

## Public pages
- `index.html` — Home, 3D profile studio, 2026–27 PDF photo selection and catalogue highlights.
- `gallery.html` — PDF-sourced installation photographs, scrolling gallery and image preview.
- `products.html` — Product categories, search, sorting, wishlist, new-in-catalogue shelf, quick view and WhatsApp enquiry basket.
- `ecatalogue.html` — Native JMB-branded interactive catalogue reader. It does not embed Heyzine.
- `contact.html` — Office details, map, telephone, email and social links.
- `terms.html` — Terms and conditions.
- `admin.html` — Private media upload / product and gallery maintenance (requires Supabase setup).

## Experience technology
- HTML, CSS and browser JavaScript power the public website.
- Three.js builds the interactive illustrative 3D aluminium profile model on the home page.
- GSAP and ScrollTrigger animate the page reveals and hero content. CSS and IntersectionObserver provide a reduced-motion / library fallback.
- Product wishlists and enquiry lists are saved locally in the visitor's browser.
- The site is static on GitHub Pages. Python was used as an asset-preparation tool to extract and optimise photographs from the uploaded PDF brochures; it is not a runtime dependency.
- Java is not added to the browser pages because standard web browsers do not execute Java application code. A Java or Python server can be added later only if a dedicated backend is deployed. Supabase currently provides the intended managed upload/database service.

## Brochure photographs and image colour
- The homepage and Gallery use selected real installation/product photographs from the uploaded JMB 2026–27 brochure.
- Product images remain in their original colours; product-photo images use `object-fit: contain` on neutral surfaces. Only the illustrative 3D model's material swatches change.
- The catalogue product list also includes details from the supplied Shutter Brochure, including JMBP-11, JMBP-17, JMBP-12C, JMBP-14, JMBP-21 and JMBP-29/30.
- Failed external image URLs display a neutral placeholder. The Admin page can replace a product image by product code or replace an original gallery image URL once Supabase is configured.

## E-Catalogue
The online reader is a custom JMB-branded HTML catalogue with page controls and a social ticker for:
- jayambeprofile.com
- @the_germination
- Jay Ambe Profile on YouTube and Facebook
- WhatsApp +91 8073843930

The existing Google Drive PDF link is retained as an Open PDF action. The uploaded PDFs are not hosted as public downloads by this repository.

## Hosting
The public site is static and uses GitHub Pages from the repository root. No Python or Java server is required to run the public pages.

## Admin uploads — one-time setup required
GitHub Pages does not provide a secure server-side file-upload endpoint. The private Admin page uses Supabase Auth, Storage and Postgres with Row Level Security.

1. Create a Supabase project at https://supabase.com/.
2. In Supabase SQL Editor, run the full contents of `supabase-setup.sql`.
3. In Supabase Authentication → Users, create an admin user with a strong password. Keep public sign-ups disabled.
4. In SQL Editor, add the same user to the admin allow-list:

   ```sql
   insert into public.catalog_admins(user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
   on conflict (user_id) do nothing;
   ```

5. In Supabase Project Settings → API, copy the Project URL and public anon / publishable key.
6. Add these values to `config.js`:

   ```js
   window.JMB_SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
   window.JMB_SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY";
   ```

7. Commit `config.js`, then open `https://jayambeprofile-prog.github.io/jay-ambe-showcase/admin.html` and sign in.

Uploads accept JPG, PNG and WebP up to 10 MB.

### Security
- Never put a Supabase service-role key, database password or private API key in website code.
- Public visitors can read published catalogue items and media. Only users listed in `catalog_admins` can create, replace or delete uploads.
- Product image overrides are matched by exact product code; Gallery image overrides are matched by the original source URL.

## Official links
- https://www.jayambeprofile.com
- https://www.instagram.com/the_germination
- https://www.youtube.com/@jayambeprofile1462
- https://www.facebook.com/share/1FUC7JG9aN/
