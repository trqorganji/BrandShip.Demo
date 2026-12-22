# Brandship service request: backend handoff

The form is at `contact.html`. Existing “Let’s talk” and service-page contact links lead there.

## Current behaviour

The form is visible and usable. It validates name, email, service selections,
a short note or proposal, and permission to respond, then offers a review screen.
Visitors can edit, copy the full enquiry or download their brief.

The owner confirmed hello@ourbrandship.com as the recipient and requested that no
setup enquiry or activation email be sent. Therefore `directSubmissionEnabled` is
false in `src/content/enquiry-settings.json`. In this mode, Continue in email opens
a prefilled draft in the visitor's email app. The next screen clearly explains
that the visitor must send it themselves and attach selected original proposal
files. Nothing is sent automatically, and no submission success is fabricated.
For long drafts exceeding common mail-client URL limits, the page explicitly asks
the visitor to paste the copied full enquiry or attach the downloaded brief.
The fallback textarea supports manual copying when clipboard access is unavailable.

The form does not store personal details or documents in local storage or Sanity.

## Prepared direct email delivery

FormSubmit's documented native multipart flow is implemented in
`src/enquiry-delivery.mjs`, including individual attachment fields, its normal spam
check/CAPTCHA and a return URL. Use native multipart rather than assuming its AJAX
endpoint supports attachments. File limits are three files, up to 10 MiB each and
10 MiB combined, matching the provider's documented total limit.

Before enabling:
1. Obtain the owner's approval to send a setup enquiry to hello@ourbrandship.com.
2. Submit that labelled test, open the activation email in that inbox, and activate.
3. Verify an actual enquiry and attachment arrive. No test has been sent yet.
4. Set `directSubmissionEnabled` to true and deploy. Regular visitors can then submit
   directly after review; the provider handles its spam check and redirects back.
5. Review the provider's retention/privacy behaviour before enabling live intake.

Official documentation: https://formsubmit.co/documentation and
https://formsubmit.co/help. The provider says it retains submission text for 30 days
but not uploaded files. The recipient must retain attachments from email as needed.
No account, access token or third-party API secret is embedded in the website.

An alternative approved HTTPS API may still be configured through
`VITE_SERVICE_REQUEST_ENDPOINT` or the form's `data-endpoint`. An explicit endpoint
takes precedence over email/native modes. Query parameters never select a backend.
Only HTTPS is accepted except HTTP on local loopback for development. This custom
API mode uses the request/response contract below, including confirmation of receipt
before clearing the form. Keep API credentials server-side.

## Request contract

`POST` with browser-generated `multipart/form-data`; do not manually set its Content-Type
or boundary. The client sends `Accept: application/json`, omits cookies, and times out after
30 seconds. Configure CORS for the deployed site's exact origin when using another origin.

| Field | Type / meaning |
| --- | --- |
| `form_version` | `2` (short enquiry) |
| `client_request_id` | Opaque idempotency ID; reused when retrying an unchanged review |
| `name` | Required, trimmed, maximum 100 characters |
| `email` | Required valid email, maximum 200 characters |
| `company`, `phone` | Optional; maximum 200, 50 characters respectively |
| `services` | Repeated field: one or more of the service keys below |
| `other_service` | Required if `other` is selected; maximum 500 characters |
| `message` | Up to 4,000 trimmed characters; a nonempty note OR at least one valid proposal is required |
| `consent` | Must equal `yes` |
| `contact_website` | Honeypot; expected to be empty |
| `proposals` | Repeated file field, optional; up to 3 files |

Service keys mirror the website's published catalogue:

- Branding: `strategy`, `visual-identity`, `visual-language`.
- Marketing & communication: `marcom-strategies`, `analytics`, `internal-culture`,
  `sentiment-analysis`, `sonic-branding`, `video-conceptualization`, `ai-lensing`.
- Additional client-defined service: `other`.
- Web Development: `web-development` (also preselected by the practice-page web project CTAs).
- Guidance requested: `not-sure` (clients do not have to know the right service).

The initial view contains name, email, a collapsible service picker, and the note/upload
area. Company and phone sit in a collapsed optional section. Version 2
does not ask for website, project name, brand stage, audience, timing or budget. Do not require legacy
version 1 fields or a minimum note length on the backend. If no valid files are received,
a nonempty trimmed note is required. Review only includes optional answers supplied.

The optional `?service=visual-identity` URL parameter preselects an allowlisted service.
Repeat the parameter to preselect more than one. Unknown values are ignored.

## Responses

Return a 2xx JSON response **only after** the request and its associated files have been
durably accepted by the backend, for example:

```json
{"ok": true}
```

The interface never shows success on a redirect, an HTML page, a plain 2xx response, or a
response without `ok: true`. On network, timeout, validation, server or rate-limit errors,
answers and selected files stay available for editing or retry. Use HTTP 429 for rate
limiting and a suitable 4xx/5xx status for other failures. No server-supplied error text is
rendered as HTML. Honour the idempotency ID so retries cannot duplicate a request that
was accepted before its response was lost.

## Backend responsibilities before launch

Browser validation is a usability feature, **not** a security boundary. The backend must:

- Independently validate every field, service key, consent value and honeypot.
- Enforce at most 3 files, 10 MiB per file and 10 MiB combined; reject empty files.
- Accept PDF, DOC, DOCX, PPT and PPTX only. Check actual file contents/signatures, not just
  client-supplied extensions or MIME types. Scan uploads; handle archive-based Office
  formats safely and reject macro-enabled or unsupported content.
- Set an appropriate request-body limit, rate limits and abuse protection.
- Generate safe storage names; never trust client paths or filenames.
- Keep uploads private and authorised, not in this public repo or a publicly browsable
  bucket. Define and approve access, retention, deletion and notification behaviour.
- Keep email/provider/storage credentials server-side and redact personal details/files
  from application logs. CORS alone is not anti-spam or authorisation.
- Send acknowledgements or staff notifications only through an explicitly configured
  server-side delivery service. No response-time promise has been added to the form.

## Verification

`scripts/check-service-request.mjs` exercises email handoff, catalogue coverage, conditional
Other fields, file selection/removal/limits, review and brief download, safe text rendering,
and mocked failure/success responses. Its POST interceptor prevents real enquiry delivery.
Use the same `PLAYWRIGHT_MODULE`, `CHROME_EXECUTABLE` and `RESPONSIVE_BASE_URL` environment
variables as the existing responsive checks. An end-to-end check of the chosen backend's
storage and delivery is still required after connection.
