<div align="center" style="padding: 28px; background: #0b1711; color: #fff; border-radius: 18px;">
  <img src="logo.png" alt="Reyalo Estate mark" width="64" />
  <h1 style="margin: 12px 0 4px; color: #fff;">Reyalo Estate</h1>
  <p style="margin: 0; color: #e2ce9b;"><strong>Find. Buy. Sell. Invest.</strong></p>
  <p style="margin: 12px 0 0; color: #d5e0d8;">Property marketplace and operations workspace for Ghazipur, Varanasi and Lucknow.</p>
</div>

<br />

<div style="padding: 16px 18px; border-left: 4px solid #c2a15d; border-radius: 10px; background: #edf5ef; color: #1b3325;">
  <strong>Scope</strong><br />
  The project includes customer-facing pages, REST route handlers, MongoDB models, Cloudinary photo uploads, admin tools and an employee workspace. Add your own MongoDB and Cloudinary credentials before using data features. Sample homes remain as a visual fallback when the database is not connected.
</div>

## Stack

| Area                 | Technology                                                     |
| -------------------- | -------------------------------------------------------------- |
| Web app and REST API | Next.js 15 App Router, React, TypeScript                       |
| Styling and icons    | Tailwind CSS, Lucide React, React Icons                        |
| Data                 | MongoDB with Mongoose                                          |
| Property photos      | Cloudinary signed server-side uploads                          |
| Authentication       | bcrypt password hashes, jose-signed JWT in an HTTP-only cookie |
| Typography           | Google Fonts: DM Sans, Manrope and Cormorant Garamond          |

## Frontend views

| Route                   | Purpose                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Discover homes, use quick search and city/type/budget/sort filters, view details, contact the team and request a visit |
| `/buy`                  | Dedicated home, land and commercial search with city, type, text, price-range and sort filters                         |
| `/rent`                 | Dedicated rental search with city, type, text, monthly budget and sort filters                                         |
| `/about-us`             | About Reyalo Estate and its local approach                                                                             |
| `/services`             | Buyer, renter, owner-listing and visit services                                                                        |
| `/contact`              | Contact options and service locations                                                                                  |
| `/privacy-policy`       | Information submitted through the website and how it is handled                                                        |
| `/terms-and-conditions` | Website use, listing enquiries and visit request terms                                                                 |
| `/property-disclaimer`  | Listing accuracy, availability and buyer verification notice                                                           |
| `/admin`                | Admin dashboard, listing approval, CRM assignment, site visits, employees, deals and homepage content                  |
| `/employee`             | Employee sign-in and assigned lead/site-visit workspace                                                                |

The floating call/WhatsApp button is available across pages. Listing and content areas show loading placeholders while data loads; property cards and page sections use reduced-motion-aware transitions and entrance effects.

Owner submissions do not require a customer account. They enter the database with `pending` status. Only approved records are returned from public property endpoints.

## Local setup

### Requirements

- Node.js 20.19 or newer
- npm
- A MongoDB database (MongoDB Atlas or local MongoDB)
- A Cloudinary account for photo uploads

### 1. Configure environment variables

Copy `.env.example` to `.env.local`. Fill in the values from MongoDB and Cloudinary. `.env.local` is ignored by Git; never commit real keys.

Generate a signing secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Paste the result into `AUTH_SECRET`. Set `ADMIN_SEED_EMAIL` and a unique `ADMIN_SEED_PASSWORD` with at least 12 characters. Cloudinary keys are needed when uploading listing photos; MongoDB and `AUTH_SECRET` are needed for data and login features.

| Variable                                           | Required for                            | Where to get it                            |
| -------------------------------------------------- | --------------------------------------- | ------------------------------------------ |
| `MONGODB_URI`                                      | Database and REST data routes           | MongoDB connection settings                |
| `MONGODB_DB`                                       | Database name                           | Choose a project database name             |
| `CLOUDINARY_CLOUD_NAME`                            | Listing photo uploads                   | Cloudinary Console                         |
| `CLOUDINARY_API_KEY`                               | Listing photo uploads                   | Cloudinary Console → API Keys              |
| `CLOUDINARY_API_SECRET`                            | Signed uploads                          | Cloudinary Console → API Keys; server only |
| `AUTH_SECRET`                                      | Admin and employee sessions             | Generate a random 48-byte secret           |
| `ADMIN_SEED_EMAIL`                                 | First admin account                     | Choose an admin email                      |
| `ADMIN_SEED_PASSWORD`                              | First admin account                     | Set a unique password (12+ chars)          |
| `CONTACT_PHONE`, `WHATSAPP_PHONE`, `CONTACT_EMAIL` | Public contact and initial site content | Reyalo Estate contact details              |
| `NEXT_PUBLIC_SITE_URL`                             | Canonical app URL                       | Local URL or deployed domain               |

No real API keys are included in this repository. `.env.local` is a private blank starter; `.env.example` is the shareable template.

### 2. Install and start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The sample property photography uses remote Unsplash URLs.

### 3. Create the first admin

```bash
npm run db:seed-admin
```

This command creates the admin only if that email does not already exist. It does not reset or overwrite accounts. After it succeeds, remove `ADMIN_SEED_PASSWORD` from `.env.local`, then sign in at `/admin`.

Employees are created from **Admin → Team** and sign in at `/employee`. Use a unique temporary password and share it securely with the employee.

### Production commands

```bash
npm run build
npm run start
```

Set environment values in the hosting provider’s secret manager. Do not expose MongoDB, Cloudinary API secret, seed password or `AUTH_SECRET` as `NEXT_PUBLIC_*` variables.

## REST API

All responses use `{ "success": true, "data": ... }` or `{ "success": false, "error": ... }`.

| Method        | Endpoint                | Access                                      | Purpose                                                                         |
| ------------- | ----------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| `GET`         | `/api/health`           | Public                                      | MongoDB connection status                                                       |
| `GET`         | `/api/content`          | Public                                      | Homepage copy and contact information                                           |
| `GET`         | `/api/properties`       | Public                                      | Approved property search, filters, sorting and pagination                       |
| `POST`        | `/api/properties`       | Public, rate limited                        | Create pending owner submission; accepts multipart fields and up to five photos |
| `GET`         | `/api/properties/:id`   | Public for approved listings; admin for all | Property detail                                                                 |
| `PATCH`       | `/api/properties/:id`   | Admin                                       | Approve/reject/archive, feature or edit price/description                       |
| `DELETE`      | `/api/properties/:id`   | Admin                                       | Archive listing and remove its Cloudinary images                                |
| `POST`        | `/api/leads`            | Public, rate limited                        | Create a CRM enquiry                                                            |
| `GET`         | `/api/leads`            | Admin or assigned employee                  | View CRM records                                                                |
| `PATCH`       | `/api/leads/:id`        | Admin or assigned employee                  | Update status, notes or admin assignment                                        |
| `POST`        | `/api/visits`           | Public, rate limited                        | Request a visit; also creates a related CRM lead                                |
| `GET`         | `/api/visits`           | Admin or assigned employee                  | View site visits                                                                |
| `PATCH`       | `/api/visits/:id`       | Admin or assigned employee                  | Update visit status, notes or admin assignment                                  |
| `POST`        | `/api/auth/login`       | Public, rate limited                        | Start an admin/employee session                                                 |
| `POST`        | `/api/auth/logout`      | Signed-in browser                           | Clear the session cookie                                                        |
| `GET`         | `/api/auth/me`          | Signed-in user                              | Current account and role                                                        |
| `GET`         | `/api/admin/dashboard`  | Admin                                       | Operational summary and recent activity                                         |
| `GET`, `POST` | `/api/admin/properties` | Admin                                       | Review queue and admin-created listings                                         |
| `GET`, `POST` | `/api/admin/users`      | Admin                                       | List employees and create employee accounts                                     |
| `PATCH`       | `/api/admin/users/:id`  | Admin                                       | Update employee name or access                                                  |
| `GET`, `POST` | `/api/admin/deals`      | Admin                                       | Report deals and commission values                                              |
| `PATCH`       | `/api/admin/deals/:id`  | Admin                                       | Update deal outcome and notes                                                   |
| `GET`, `PUT`  | `/api/admin/content`    | Admin                                       | Read and publish homepage content                                               |

## Admin workflow

1. Review new submissions in **Properties → Pending**. Owner name and phone are visible to admins only.
2. Approve a listing to make it visible in public search; reject or archive it when needed.
3. New enquiries and visit requests appear in **Leads & CRM** and **Site visits**.
4. Assign work to active employees. Employees can update only their assigned leads and visits.
5. Create employee access, record deal values and commission rates, and edit public homepage text from their respective tabs.
6. Review recent admin actions in the dashboard activity feed.

## Data and security notes

- API input is validated server-side with Zod. Public writes have basic per-process rate limits and same-origin checks.
- Sessions are signed, `httpOnly`, `sameSite=lax` cookies. Passwords are hashed with bcrypt.
- Cloudinary API secrets stay on the server. Uploaded files are limited to JPG, PNG or WebP, five files and 5 MB per file.
- Public property responses omit owner contact fields and include approved properties only.
- Admin changes are written to the activity log.
- The starter rate limiter is in-memory. For multi-instance production deployment, replace it with a shared rate-limit store at the edge or in Redis.
- Configure MongoDB network access, backups, Cloudinary usage limits and production secrets before launch. Email/WhatsApp delivery, password reset and automated notifications are not configured in this build.

## Project map

```text
app/
  api/                 REST route handlers
  admin/               Admin workspace
  employee/            Assigned work workspace
  page.tsx             Public property marketplace
  globals.css          Tailwind directives and Google Fonts import
lib/                   Database, auth, Cloudinary, HTTP and security helpers
models/                Mongoose property, user, lead, visit, deal and content models
scripts/seed-admin.mjs First administrator setup
public/logo-icon.webp  Reyalo Estate mark
tailwind.config.ts     Brand theme, font families and shadow tokens
.env.example           Safe environment-variable template
README.md              Setup and operations guide
interview.md           Project walkthrough and interview prep
```

See [interview.md](./interview.md) for the system walkthrough and likely interview questions.
