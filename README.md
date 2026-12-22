<div align="center">

<img src="docs/banner.svg" alt="TaskVault" width="100%">

<br>

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Neon](https://img.shields.io/badge/Neon-Postgres-00E599?style=for-the-badge&logo=postgresql&logoColor=black)
![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)

**A secure, multi-list to-do app built with the Next.js App Router.**

[Features](#-features) · [Architecture](#-architecture) · [Quick start](#-quick-start) · [API](#-api-reference) · [Deploy](#-deployment) · [Troubleshooting](#-troubleshooting)

</div>

---

## ✨ Features

| | Feature | Details |
|---|---|---|
| 🔐 | **Sign in your way** | GitHub, Google, or email and password |
| 🗂️ | **Multiple lists** | Create, rename and delete. An Inbox is created for you |
| ✅ | **Tasks** | Add, complete and delete tasks in each list |
| 🛡️ | **Protection** | Arcjet shield, bot detection and rate limiting |
| 🔒 | **Data isolation** | Every list and task query is scoped to the signed-in user |
| 📱 | **Responsive** | Dark slate interface for desktop and mobile |

## 🧱 Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database | Neon Serverless PostgreSQL |
| ORM | Drizzle ORM and Drizzle Kit |
| Auth | Auth.js v5 (JWT sessions), bcryptjs |
| Validation | Zod |
| Security | Arcjet |
| Hosting | Netlify |

## 🏗 Architecture

```mermaid
flowchart LR
    U([Browser]) --> P[Pages and React UI]
    U --> A[API routes]
    A -->|writes and auth POSTs| S{Arcjet}
    S --> V[Session check and Zod validation]
    A -->|reads| V
    P --> D[(Neon Postgres)]
    V --> D
    P -.-> O[GitHub and Google OAuth]
```

### Data model

```mermaid
erDiagram
    user ||--o{ account : links
    user ||--o{ lists : owns
    user ||--o{ todos : owns
    lists ||--o{ todos : contains
    user { text id PK
           text email UK
           text password_hash "nullable" }
    account { text provider PK
              text providerAccountId PK
              text userId FK }
    lists { uuid id PK
            text user_id FK
            text name }
    todos { uuid id PK
            uuid list_id FK
            text user_id FK
            text title
            boolean completed }
```

## 🚀 Quick start

**You need:** Node.js 22 and a [Neon](https://console.neon.tech) database. OAuth apps and an [Arcjet](https://app.arcjet.com) key are optional for local use.

```bash
git clone https://github.com/YOUR-USERNAME/taskvault.git
cd taskvault
npm install
```

Create `.env.local` in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
AUTH_SECRET="your-random-secret"
AUTH_TRUST_HOST="true"
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
ARCJET_KEY=""
```

Generate the secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Create the tables and start the app:

```bash
npm run db:push
npm run dev
```

Open <http://localhost:3000>. Press `Ctrl+C` to stop.

## 🔑 OAuth setup

| Provider | Where | Callback URL |
|---|---|---|
| GitHub | Settings → Developer settings → OAuth Apps | `<origin>/api/auth/callback/github` |
| Google | Cloud Console → Google Auth Platform → Clients | `<origin>/api/auth/callback/google` |

`<origin>` is `http://localhost:3000` locally, or your Netlify URL in production. Use a separate GitHub OAuth app for each.

## 📡 API reference

All list and task routes require a signed-in session.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account |
| `GET` `POST` | `/api/lists` | Get or create lists |
| `PATCH` `DELETE` | `/api/lists/:id` | Rename or delete a list |
| `GET` | `/api/todos?listId=:id` | Get a list's tasks |
| `POST` | `/api/todos` | Create a task |
| `PATCH` `DELETE` | `/api/todos/:id` | Update or delete a task |

Errors: `400` invalid input, `401` signed out, `403` blocked, `404` not found, `409` duplicate email or last list, `429` rate limited.

## 📁 Project structure

```text
taskvault/
├── src/
│   ├── app/
│   │   ├── api/          # auth, lists and todos routes
│   │   ├── dashboard/    # protected page and TodoApp
│   │   ├── AuthForm.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── db/               # schema and client
│   ├── lib/arcjet.ts
│   └── auth.ts
├── drizzle.config.ts
├── netlify.toml
└── package.json
```

## 📜 Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run db:push` | Apply the schema to the database |
| `npm run db:generate` | Generate SQL migrations |

## 🌍 Deployment

1. Push the project to GitHub.
2. In Netlify, add a new project and import the repository.
3. Add the variables from `.env.local` to Netlify's environment variables, using production values.
4. Run `npm run db:push` against the production database.
5. Deploy, then add the production callback URLs to your OAuth apps.

## 🛡 Security

- Passwords are hashed with bcrypt (12 rounds).
- Inputs are validated with Zod.
- OAuth accounts are not automatically linked by email.
- Arcjet is **off** if `ARCJET_KEY` is empty.
- Never commit `.env.local`.

## 🧰 Troubleshooting

| Problem | Fix |
|---|---|
| `db:push` asks for a connection `url` | Set `DATABASE_URL` in `.env.local` |
| `cp` is not recognized (Windows) | Use `copy`, or create the file with `notepad .env.local` |
| `redirect_uri_mismatch` | Match the callback URL exactly |
| Env changes have no effect | Restart the dev server, or redeploy |

## 🗺 Roadmap

- [ ] Email verification
- [ ] Password reset
- [ ] Automated tests and CI
- [ ] Due dates and priorities

## 🤝 Contributing

Fork the repository, create a branch, commit your changes and open a pull request.

## 📄 License

No license has been chosen yet. Add a `LICENSE` file before inviting others to reuse the code.
