# ChemFlow frontend

Next.js 16 frontend for the ChemFlow lab platform. The API lives in the sibling `chem-flow-backend` repository.

## Local setup

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the backend URL (default `http://localhost:5000`).
2. Allow the frontend origin in the backend `CORS_ORIGINS` setting (for local development, `http://localhost:3000`).
3. Install and start the app:

```bash
pnpm install
pnpm dev
```

## Implemented screens

- Public landing, membership information, sign in, and member registration
- Authenticated dashboard, searchable chemical catalog, chemical registration/editing, QR labels and catalog images, verification upload/status, and booking requests with advisory AI risk results
- Staff verification review, booking approvals/check-in/completion, chemical inventory view, equipment catalog, and slot publishing
- Admin chemical inventory management and user directory

Pricing, invoices, payments, expenses, and profit reports are not wired because the current backend does not expose those modules. Google sign-in also needs a frontend OAuth client configuration before it can be enabled.
