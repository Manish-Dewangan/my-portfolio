# Manish Dewangan — Interactive 3D Developer Portfolio

A full-stack creative developer portfolio featuring a custom GLSL liquid-chrome 3D world, GSAP ScrollTrigger choreography, an interactive 3D tech constellation, a live MongoDB-powered project exhibition, and a protected private Admin Dashboard.

## Folder Structure

```text
my-portfolio/
├── frontend/          # React 19 + Vite + Tailwind v4 + Three.js (R3F) + GSAP + Lenis
│   ├── public/        # Static assets (resume PDF, project images, certificates)
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/     # PortfolioPage, AdminLogin, AdminDashboard
│   │   ├── sections/  # Home, About, Skills, Projects, Education, Certificates, Achievements, Contact, Footer
│   │   └── services/  # API client
│   └── .env           # EmailJS public VITE_* keys
├── backend/           # Node.js + Express 5 + Mongoose 9 (MongoDB) + Cloudinary + JWT
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/ # Auth (HttpOnly JWT + revocation + CSRF), magic-byte upload, errors
│   │   ├── models/     # Project, Admin
│   │   ├── routes/     # Public /api/projects & protected /api/admin
│   │   ├── scripts/    # seed.js (initial admin + project migration)
│   │   └── utils/
│   ├── uploads/       # Local upload fallback (ignored by git)
│   └── .env           # Database, JWT, Admin, and Cloudinary secrets (ignored by git)
├── package.json       # Convenience root scripts
├── SECURITY.md        # Security controls & production deployment checklist
└── README.md
```

## Quick Start

### 1. Environment Variables
- **Frontend (`frontend/.env`)**:
  ```env
  VITE_SERVICE_ID=your_emailjs_service_id
  VITE_TEMPLATE_ID=your_emailjs_template_id
  VITE_PUBLIC_KEY=your_emailjs_public_key
  ```
- **Backend (`backend/.env`)** — copy from `backend/.env.example` and populate MongoDB, JWT secret, Admin email/password, and optional Cloudinary keys.

### 2. Seed Admin & Projects (MongoDB)
```bash
npm run seed
```
To sync a changed `ADMIN_PASSWORD` from `backend/.env` and revoke existing sessions:
```bash
npm run seed:reset-admin
```

### 3. Run Locally (Two Terminals)
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run start:backend

# Terminal 2 — Frontend Dev Server (http://localhost:5173)
npm run dev:frontend
```

- Public Portfolio: `http://localhost:5173`
- Private Admin Console: `http://localhost:5173/admin/login`
- Backend Health Check: `http://localhost:5000/api/health`

## Other Scripts
- `npm run build` — Builds `frontend/dist`
- `npm run lint` — Runs ESLint on `frontend/`
- `npm run install:all` — Installs dependencies for both `frontend/` and `backend/`

See [SECURITY.md](./SECURITY.md) for security controls and production checklist.
