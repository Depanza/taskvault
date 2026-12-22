# TaskVault

Next.js App Router, Neon + Drizzle, Auth.js v5, Arcjet.

### Local setup (Node 22)
    npm install
    cp .env.example .env.local   # fill in the values
    npm run db:push
    npm run dev

OAuth callback URLs (use your own origin in production):
- http://localhost:3000/api/auth/callback/github
- http://localhost:3000/api/auth/callback/google

A GitHub OAuth app takes one callback URL, so make separate apps for local and production.

### Deploy to Netlify
    git init && git add . && git commit -m "TaskVault"
    git branch -M main
    git remote add origin https://github.com/YOU/taskvault.git
    git push -u origin main

In Netlify, choose Add new project, then import the GitHub repo. Add every variable from
.env.example under environment variables, then deploy. Run `npm run db:push` against the
production DATABASE_URL first.

### Before real users
- Email addresses are not verified, so someone could register another person's address first.
  Add email verification and password reset.
- Without ARCJET_KEY, rate limiting and bot protection are off.
- Commit the package-lock.json created by npm install.
