# Darul Huda website: backend setup

The existing React/Vite site stays on GitHub Pages, including the existing hash routing. The admin URL is `https://madrasahdarulhuda.com/#/admin`. A new, dedicated Darul Huda Supabase project is required. Do not run this schema in an unrelated project.

## 1. Supabase
1. Create a new project in your own organization, preferably South Asia region.
2. In its SQL Editor, run `supabase/setup.sql` once. It creates four published departments, prospectus images, fee/syllabus references, editable fee and existing roster drafts, and restricted RLS policies. Admissions start **closed**.
3. In Authentication > Users, create the administrator account using the owner's confirmed email and a strong password. Disable public signups if this project is for the school only. Enable MFA for the administrator where available; review password policies and keep access private.
4. Copy the administrator's actual Auth user UUID. In SQL Editor run `insert into public.dh_admins(user_id) values ('ACTUAL-AUTH-USER-UUID');` (replace the placeholder).
5. Verify with the Supabase security advisor: anon can only read published content; ordinary authenticated accounts cannot view applications or change content. Admin allowlist membership is required. Do not put any secret/service-role key in the browser, repository, GitHub variables or chat.
6. Install Supabase CLI, log in, link the new project and deploy the function: `supabase functions deploy admission --project-ref YOUR_NEW_PROJECT_REF --no-verify-jwt`. Public submits are validated inside the function, and retries require an authenticated allowlisted admin. Set the optional `ALLOWED_ORIGINS` secret to a comma-separated list of exact website origins (default includes madrasahdarulhuda.com and www). Include a local testing origin only while testing.
7. In GitHub repository Settings > Secrets and variables > Actions > Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (from the Supabase Connect / API Keys page). These are public build configuration, not privileged credentials. Run the existing Deploy workflow after merging. For local development use a private `.env.local` file copied from `.env.example`.

## 2. Google Sheets and email notification
1. Make a new **private** Google Sheet. Only share it with authorized admission staff.
2. Extensions > Apps Script; paste the file `integrations/google-apps-script.gs`.
3. Under Project Settings > Script properties set `SHEET_ID` (from sheet URL), `WEBHOOK_SECRET` (long random value), and `NOTIFY_EMAIL` (the owner's confirmed address). Do not commit any of them.
4. Deploy > New deployment > Web app, execute as owner, access Anyone (the endpoint itself checks the shared secret). Authorize Spreadsheet and Mail permissions. Copy the deployed HTTPS `/exec` URL.
5. Set secrets `SHEETS_WEBHOOK_URL` and `SHEETS_WEBHOOK_SECRET` in the new Supabase project's Edge Function secrets. Same random secret as Apps Script. Do not use a public sheet or store privileged secrets in Vite variables.
6. New applications save in Supabase before they attempt sheet sync. The admin application list shows pending/failed/synced; **Retry sync** is available. The script uses application IDs to avoid duplicate rows and protects cells against formula injection. Email contains only ID and department, not contact details. Sheets contains a restricted subset and is an intake log, not the authoritative application status database.

## 3. Before opening admissions
- Confirm four departments and their class/program lists, current fees and syllabus; the supplied printed prospectus is the reference, not automatically a current fee schedule. Review the transcribed fee drafts, then publish once correct. Add further individual fee entries in admin (title = category/class; amount in BDT).
- Review and publish teacher/Hafiz data only with consent; use individual publicly viewable image links, including Google Drive files shared for viewing, not folders or unrestricted private student records.
- Set and verify YouTube and notice links; use draft/published toggle. Archive (unpublish) departments that already have applications rather than deleting.
- Test a fictional submission and verify its reference, database record, private sheet row and email arrival. Verify logged-out visitors and an ordinary account cannot read application records or edit content. Test rejection, approval, sheet retry and an unavailable webhook.
- Add a CAPTCHA or equivalent abuse controls before a high-traffic public launch; the initial form has server-side validation, honeypot and per-phone daily throttling but no independent CAPTCHA. Consider local retention policies and delete old applications in both systems when no longer needed.
- Open Admissions using Admin > Dashboard after testing, not before.

## Development checks
`npm ci`, `npm run build -- --base=./`, `npx tsc --noEmit`.

Until the backend is configured, prospectus, four-department directory and search are available; online admission is explicitly closed and admin login disabled. No false success is displayed. Uploaded images are served from the repository.

## Client content updates

Open https://madrasahdarulhuda.com/admin and sign in using the approved school administrator email. In the relevant content tab, search or filter by department and status; use Add or Edit, select the department, enter the amount/details/link, choose Published, and Save. A draft is not visible to visitors. Use an approved shared individual photo link for teacher/Hafiz profiles, and a specific YouTube watch/shorts link for videos. Never share private student records. Entries update the public website through Supabase without a new deployment. Leave roster entries in draft until their information and image consent are verified.

The approved prospectus seed publication is in `supabase/publish-approved-prospectus.sql`. It updates only matching initial entries; do not rerun the setup SQL against a live project. The original prospectus image is a printed reference; the editable fee and syllabus sections are the current website content.
