# ChemFlow frontend

Next.js 16 frontend for the ChemFlow lab platform. The API lives in the sibling `chem-flow-backend` repository.

## Local setup

1. Copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_API_URL` to the backend URL (default `http://localhost:5000`), and set `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Member registration supports email/password and Google signup; Google signup remains disabled until OAuth is configured.
2. Allow the frontend origin in the backend `CORS_ORIGINS` setting (for local development, `http://localhost:3000`).
3. Set the same Google OAuth web client ID as `GOOGLE_CLIENT_ID` in the backend environment, and allow the frontend origin in that Google OAuth client's authorized JavaScript origins.
4. Install and start the app:

```bash
pnpm install
pnpm dev
```

## Implemented screens

- Public landing, membership information, sign in, and member registration
- Authenticated dashboard, searchable chemical catalog, chemical registration/editing, QR labels and catalog images, verification upload/status, and booking requests with advisory AI risk results
- Staff verification review, booking approvals/check-in/completion, chemical inventory view, equipment catalog, and slot publishing
- Admin chemical inventory management and user directory
- Google-based member registration/sign-in and admin-created manager/lab-assistant accounts

After sign-in, members land on `/dashboard`, managers on `/manager`, lab assistants on `/lab`, and administrators on `/admin`. The admin Users section creates staff accounts; public member registration is linked from the landing page.

Pricing, invoices, payments, expenses, and profit reports are not wired because the current backend does not expose those modules.
