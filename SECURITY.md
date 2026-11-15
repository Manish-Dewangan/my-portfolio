# Security & Production Deployment Checklist

This document summarizes the security controls implemented across the portfolio and the required external configuration before deploying to production.

## Implemented Controls

- **Database Isolation:** MongoDB is accessed exclusively by the Express backend (`backend/`). Zero database URIs, passwords, or Cloudinary secrets exist in `frontend/src/` or `frontend/dist/`.
- **Patched MongoDB Driver:** `mongoose` upgraded to `9.13.6+` (pulling patched `mongodb` `7.9+` driver).
- **Strict HttpOnly Cookie Auth:** Admin JWTs are issued exclusively via `HttpOnly` cookies (no unused `Bearer` fallback) with `SameSite=Strict` + `Secure` in production (`NODE_ENV=production`).
- **Matching Logout Cookie Clearing:** `POST /api/admin/logout` passes matching `{ path, httpOnly, secure, sameSite }` flags.
- **Server-Side JWT Revocation:** `Admin.tokenVersion` is embedded in every JWT (`ver`) and checked against MongoDB on every admin request. Both `POST /api/admin/logout` and `npm --prefix backend run seed -- --reset-admin` increment `tokenVersion`, instantly invalidating previously issued tokens.
- **CSRF / Origin Validation:** All state-changing `/api/admin/*` requests (`POST`, `PUT`, `PATCH`, `DELETE`) enforce explicit `Origin`/`Referer` allowlist matching against `CLIENT_URL` and reject cookie-authenticated mutations missing origin headers.
- **Cache Protection:** All admin and auth responses send `Cache-Control: no-store, no-cache, must-revalidate, private` and `Pragma: no-cache`.
- **File Upload Signature Validation:** `backend/src/middleware/upload.js` validates binary **magic bytes** for real JPEG (`FF D8 FF`), PNG (`89 50 4E 47...`), GIF (`GIF87a`/`GIF89a`), and WebP (`RIFF...WEBP`) files, ignoring client-supplied extensions/MIME headers.
- **Rate Limiting & Proxy Awareness:**
  - General `/api/*`: `200` requests / 15 min per IP
  - `POST /api/admin/login`: `8` **failed** attempts / 15 min per IP
  - Authenticated `/api/admin/*`: `120` requests / 15 min per IP
  - `POST /api/admin/upload`: `30` uploads / 15 min per IP
  - `app.set("trust proxy", env.trustProxy)` configured cleanly via `TRUST_PROXY`.
- **Minimal Public Disclosure:** Public `/api/projects*` strips `__v` and `status`; `/api/health` returns only `{ status, timestamp }`.
- **Scoped Helmet Headers:** Global Helmet defaults keep `Cross-Origin-Resource-Policy: same-origin` on JSON APIs and allow `cross-origin` + `nosniff` strictly on `/uploads`.

## Required Production Checklist

### 1. Backend Environment (`backend/.env` / Hosting Secrets)
- [ ] Set `NODE_ENV=production` (activates `Secure` + `SameSite=Strict` cookies and `trust proxy=1`).
- [ ] Set `CLIENT_URL` to your exact HTTPS frontend origin(s), e.g. `https://yourdomain.com`.
- [ ] Set `TRUST_PROXY=1` (or your host's exact reverse-proxy hop count).
- [ ] Set a strong `JWT_SECRET` (minimum 32 chars; recommended 48+ random bytes hex).
- [ ] Keep `JWT_EXPIRES_IN=24h` (or shorter).
- [ ] Add an explicit database name in `MONGODB_URI`, e.g. `/manish_portfolio` before `?`.
- [ ] Rotate `ADMIN_PASSWORD` if needed, then run `npm --prefix backend run seed -- --reset-admin`.

### 2. MongoDB Atlas Security
- [ ] Use a dedicated least-privilege DB user (`readWrite` on the portfolio database only — not `atlasAdmin`).
- [ ] Restrict **Network Access** IP allowlist to your production backend's static/egress IPs (avoid `0.0.0.0/0` where your host supports fixed IPs).
- [ ] Enable automated backups / point-in-time snapshots if on an eligible tier.

### 3. Cloudinary Security
- [ ] Keep `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` strictly in backend env vars (never `VITE_*`).
- [ ] Optionally restrict upload presets/folders in Cloudinary Console to `portfolio/projects`.

### 4. EmailJS Abuse Protection (Frontend Public Keys)
Because `VITE_SERVICE_ID`, `VITE_TEMPLATE_ID`, and `VITE_PUBLIC_KEY` are intentionally embedded in the browser bundle:
- [ ] In the **EmailJS Dashboard → Account → Security**, enable **Allow only requests from specified origins** and add only your production domain (plus `http://localhost:5173` during development).
- [ ] Enable **reCAPTCHA** or **Turnstile** verification on the EmailJS template if spam increases.
- [ ] Monitor monthly EmailJS quota alerts.

### 5. Remaining Risks to Know
- **Password Strength:** Keep `ADMIN_PASSWORD` long and unique (password manager recommended).
- **EmailJS Client Key:** Any browser visitor can inspect `VITE_PUBLIC_KEY`; origin restrictions + CAPTCHA in EmailJS are the required control.
- **No Built-in 2FA Yet:** Adding TOTP/2FA to `/admin/login` is an optional future hardening step.
- **Local Upload Disk Storage:** On ephemeral cloud hosts (e.g., Render/Railway free tiers), local files in `backend/uploads` vanish on restart — keep Cloudinary enabled in production.
