# Brandship CMS

## Editor and access

The team editor is https://brandship-team-6wcaefzi.sanity.studio/.
Owner/project settings: https://www.sanity.io/manage/project/6wcaefzi.
Project ID: `6wcaefzi`; dataset: `production`.

The team signs in with email/password or Google. No GitHub account, repository
access or OAuth service is needed. Use the same sign-in method when accepting an
invitation and later signing in: Sanity treats different providers as separate accounts.

As project owner, open the project's Members/Access area, choose Invite, enter each
team member's email and select an available role. No invitations have been sent by
this implementation. On Free, Administrator can edit/publish and manage the project;
Viewer cannot edit. Restricted Editor permissions require a paid plan. No upgrade
has been purchased. Remove a member in Sanity to revoke their access.

## Editing

1. Open the editor or the website's `/admin/` link.
2. Choose Case Studies, then open a project or create one.
3. Use the tabs: Project details, The story, The work, Images.
4. Upload imagery, add descriptions, and edit the copy and scope. Keep existing
   project URLs unchanged. Lower Display order numbers appear first.
5. Switch on Visible on the website, optionally Feature on Home, then Publish.
6. Refresh the website. Content is read from Sanity directly; there is no Git
   commit or website deployment for routine content edits. Saving a draft alone
   does not publish it. Switch off visibility and Publish to hide a project.

Careers is in the same editor. Add a role, provide 1 to 4 short requirements, turn
on Accepting applications and Publish. Applicants still apply by email.

Empty optional story sections are omitted. Research and results now show clearly
labelled placeholders when no real findings are supplied, including an illustrative
35% result that is explicitly not client performance. Use Research finding and
Verified project results to replace these examples with sourced content. Testimonials
remain withheld until genuine client material is available.

## Developer setup

- Studio source and its own lockfile: `studio/`.
- Install: `npm ci --prefix studio`.
- Develop: `npm run dev --prefix studio`.
- Owner CLI sign-in: `npm run login --prefix studio` (choose email or Google).
- Build/deploy: `npm run build --prefix studio`, `npm run deploy --prefix studio`.
- Import the original ten projects/images: `npm run seed --prefix studio`.
  Import uses the owner's CLI session, skips existing document IDs and never
  overwrites edited project content. Do not use it to restore deleted entries
  unless restoration is intentional.

Public site settings are in `src/content/cms-settings.json`. VITE_SANITY_PROJECT_ID,
VITE_SANITY_DATASET and VITE_SANITY_STUDIO_URL may override them. These are public
identifiers/addresses, not secrets. No write token is included in the website.
The legacy JSON is a setup snapshot only; when Sanity is enabled, failed queries
show unavailable states rather than resurrecting unpublished snapshot content.

The public dataset contains website content only. Keep confidential/client-private
material out of published documents. Unpublished Sanity drafts require authenticated
access; a published document with visibility off is still part of the public dataset.
Queries explicitly use the published perspective and exclude draft IDs.

Add each deployed website origin in Sanity API/CORS with credentials disabled.
Studio hosting manages its own authenticated origin. GitHub Pages path prefixes
remain supported for local site assets, and Sanity-hosted image URLs remain intact.
If the website moves to a new domain, add that exact origin before deploying.

References: [Sanity authentication](https://www.sanity.io/docs/studio/custom-auth),
[roles](https://www.sanity.io/docs/user-guides/roles), and
[published perspectives](https://www.sanity.io/docs/content-lake/perspectives).

## Cinematic case study reader

Case studies keep the same CMS fields and content. The reader uses a stationary
project backdrop and a native scrolling story region. Logos, copy and artwork
flow through that region; the header and chapter controls stay in place.
Visitors can scroll or swipe, use keyboard navigation, jump between chapters,
or start the optional Play flow. Manual interaction stops playback. Reduced
motion disables playback and entrance animations. Existing project URLs and
chapter deep links remain supported.

Run `scripts/check-case-study-cinema.mjs` with the same Playwright/Chrome
environment variables as the other browser checks to verify content retention,
stationary backdrop, chapter navigation, playback, keyboard use and reduced motion.

Scenes now separate the opening, artwork, brief, insight, idea, work, craft,
results and next project. Compact scenes briefly hold inside the viewport; long
copy flows normally. The logo and title reveal in sequence, chapter slates
introduce each passage, and artwork comes into focus as it enters. A quiet scene
indicator tracks the sequence. All effects follow native scrolling; reduced
motion removes holds, transforms and reveals. No additional CMS fields are needed.

## Work film gallery

Our Work uses the same published project documents. Up to three featured projects
lead the page; if none are featured, the first three published projects appear.
Visitors can switch previews with named buttons, arrows or a horizontal swipe.
The gallery alternates a wide project with a pair, regrouping after filters change.
Scope remains available in native expandable details. Sector, practice and
challenge controls retain their existing behavior and approval labels.
Project artwork expands into the case study on ordinary clicks; modified clicks
and reduced motion use standard navigation. No new CMS fields are required.
The browser check is `scripts/check-work-film-gallery.mjs`.
