<div align="center" style="padding: 24px; background: #0b1711; color: white; border-radius: 16px;">
  <img src="logo-icon.webp" alt="Reyalo Estate mark" width="54" />
  <h1 style="color: white; margin: 10px 0 6px;">Reyalo Estate</h1>
  <p style="color: #e2ce9b; margin: 0;"><strong>Project walkthrough & interview guide</strong></p>
</div>

## 30-second project introduction

> “Reyalo Estate is a local property marketplace and operations workspace for Ghazipur, Varanasi and Lucknow. The public Next.js app uses REST route handlers backed by MongoDB, with Cloudinary for listing photos. Owners can submit without an account; their listings remain pending until an admin approves them. Admins can manage properties, CRM leads, site visits, employees, deals, commissions and homepage content. Employees only see work assigned to them.”

Before an interview demo, configure `.env.local`, connect MongoDB, add Cloudinary keys, create the first admin, and confirm the APIs are responding. The UI has sample property data as a fallback, so distinguish sample homes from records loaded from MongoDB.

## Setup before showing the project

1. Copy `.env.example` to `.env.local` and add MongoDB, Cloudinary and auth values.
2. Run `npm install` and `npm run db:seed-admin`.
3. Start `npm run dev`, open `/`, then sign in to `/admin`.
4. Submit a test property, review it in the pending queue, approve it, then find it on the public page.
5. Create a test employee, assign a lead or visit, then show the `/employee` workspace.

Do not use real customer personal data in a demo.

## Suggested walkthrough

1. Show the public property search, city/category filters and a listing detail.
2. Submit an owner listing. Point out the generated reference and pending review state.
3. Sign in as admin, approve the listing and show it becoming public.
4. Request a site visit and show the visit and related lead in the admin CRM.
5. Assign the lead or visit to an employee and sign in at `/employee` to update progress.
6. Show deal commission calculation, the activity feed, and the editable homepage content.

## Likely questions

### Why Next.js App Router for the frontend and REST API?

“It keeps the public pages and API route handlers in one deployable application. The App Router provides file-based UI routing, while route handlers expose standard HTTP methods and let the frontend use a clear REST boundary. MongoDB access, Cloudinary credentials and session signing stay in server code.”

### Why MongoDB with Mongoose?

“Property types have shared fields plus optional details such as bedrooms and bathrooms. Mongoose gives us structured schemas and validation while keeping the listing document adaptable. I also added indexes for public filters and operational queues.”

### How do images move through the system?

“The owner form sends multipart data to the server. The route validates count, MIME type and size, then uploads to Cloudinary with server credentials. MongoDB stores each image URL and public ID so the app can display the photo and manage it later. The Cloudinary API secret is never sent to the browser.”

### How do you keep unreviewed properties private?

“Owner submissions start with `pending` status. The public listing endpoint always filters for `approved`; the detail endpoint also requires an approved record unless the requester has an admin session. Only an admin can change the review status.”

### How does admin and employee authorization work?

“Passwords are hashed with bcrypt. On login, the server signs a short-lived JWT and places it in an HTTP-only, same-site cookie. Every protected API route checks the account and role against the database. Employees can access only leads and visits assigned to them; admin-only routes handle approvals and assignments.”

### How do you protect owner phone numbers?

“Owner name and phone are excluded from the public property response and stored as private model fields. The admin review endpoint selects those fields explicitly. Public property details provide Reyalo contact actions instead of exposing the owner’s direct number.”

### How are CRM leads connected to visits?

“A public visit request creates a `SiteVisit` record tied to an approved property and also creates a lead in the CRM. The admin can assign either record to an active employee. Employees can update status and notes only for assigned records.”

### How is the commission amount calculated?

“The API receives a deal amount and commission percentage, validates both, and calculates the commission on the server. It doesn’t trust a commission amount supplied by the browser.”

### What is not finished yet?

“This is a working project foundation, not a claim of production launch. The operator must provide real MongoDB and Cloudinary credentials, production deployment and backups. Email/WhatsApp delivery, password reset, a shared distributed rate limiter and automated end-to-end verification still need implementation or configuration.”

## Architecture at a glance

<table>
  <tr><th align="left">Public experience</th><td>Next.js client UI → REST route handlers → approved MongoDB property records</td></tr>
  <tr><th align="left">Owner listing</th><td>Multipart form → validation → Cloudinary upload → MongoDB pending property → admin approval</td></tr>
  <tr><th align="left">CRM</th><td>Public enquiry/site visit → MongoDB lead and visit records → admin assignment → employee updates</td></tr>
  <tr><th align="left">Staff auth</th><td>bcrypt password verification → jose JWT → HTTP-only cookie → role and assignment checks</td></tr>
  <tr><th align="left">Audit</th><td>Admin/employee change → activity log → admin dashboard feed</td></tr>
</table>

## Practical trade-offs to explain

- The sample cards are a visual fallback, while successful API responses replace them with database results.
- The rate limiter is in-memory and works as a basic single-process safeguard; multi-instance production needs a shared store.
- Property photos can be optional. Cloudinary configuration is required when an upload is included.
- There is no password reset or notification provider in this build yet.
- Admin edits to public content are persisted in MongoDB and returned by the public content endpoint.

## Vocabulary

- **Property submission**: owner-provided details, initially pending.
- **Approved listing**: a property that can appear in public search.
- **Lead**: an enquiry assigned for team follow-up.
- **Site visit**: a requested, confirmed, completed or cancelled property visit.
- **Public ID**: Cloudinary’s asset identifier, used to manage uploaded images.
- **Role check**: a server-side authorization rule for admin or employee actions.

<div style="padding: 14px 17px; border-left: 4px solid #c2a15d; border-radius: 8px; background: #edf5ef; color: #1b3325;">
  <strong>Keep answers accurate:</strong> explain what the code does today, name the external setup that still needs the owner’s credentials, and call future improvements planned work.
</div>
