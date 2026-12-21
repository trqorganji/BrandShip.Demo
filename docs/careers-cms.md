# Careers CMS

Careers and Case Studies now share the Sanity editor:
https://brandship-team-6wcaefzi.sanity.studio/.

Sign in with an invited email or Google account, select Careers and add/edit a role.
Provide title, team, location, employment type and 1 to 4 brief requirements. Turn
on Accepting applications and Publish to show it. Turn it off and Publish to close
it. Routine content updates do not require GitHub or a website deployment.

The owner invites members through https://www.sanity.io/manage/project/6wcaefzi.
See `case-studies-cms.md` for role limitations and developer/deployment instructions.

Applications continue to go to labeeb@ourbrandship.com by email. This CMS stores
website content, not applicant CVs or private HR information. With no open roles,
the public page accepts general applications and invents no vacancies.

The initial source snapshot is `public/content/careers.json`. Shared validation in
`src/careers-content.mjs` limits roles to 50, requirements to four per role, validates
team/type values, and prevents line breaks/control characters in text fields.
Sanity Studio uses that contract before publication. The website renders copy as
text, filters closed roles, and shows an unavailable state with a retry button if
live content cannot be loaded. It never substitutes stale jobs from the snapshot
when the live CMS is configured.
