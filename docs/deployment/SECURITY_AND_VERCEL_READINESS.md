# BREATHEWISE AI — SECURITY AND VERCEL READINESS
## Pre-Deployment Audit, Environment Isolation & Cloud Configuration

**Platform**: Next.js 16.4.6 / Turbopack / Node.js Runtime
**Target Hosting**: Vercel Platform
**Readiness**: 100% Prepared for Release

---

### 1. Environment Variable Protection & Git Security

1. **API Key Security (Server-Side Isolation)**:
   - `GEMINI_API_KEY` is referenced exclusively inside server-side route handler `src/app/api/advisor/route.ts`.
   - The key is not prefixed with `NEXT_PUBLIC_` and cannot be accessed from client-side bundles.
   - Codebase search reveals zero client-side leaks of private credentials.
2. **`.gitignore` Policy**:
   - Strictly ignores `.env`, `.env.local`, `.env*.local`, `.env.development.local`, and `.env.production.local`.
   - The sanitized template `.env.example` is explicitly tracked with placeholder tokens (`your_gemini_api_key_here`).
3. **No Hardcoded Localhost Production URLs**:
   - All internal client fetches use relative URLs (e.g., `fetch('/api/advisor', ...)`).
   - No hardcoded `http://localhost:3000` URLs exist in production fetch calls.

---

### 2. Vercel Cloud Compatibility

1. **Framework Preset**: Vercel automatically detects Next.js 16.4.6.
2. **Build Settings**:
   - Build Command: `npm run build`
   - Install Command: `npm install`
   - Output Directory: `.next`
   - Node.js Runtime: Node.js 18.x / 20.x+
3. **Static Prerender Safety**:
   - All 8 frontend routes compile cleanly as static pages (`○`) with client-side hydration.
   - The AI advisor endpoint compiles as a dynamic on-demand serverless function (`ƒ`).
   - No blocking `new Date()` prerender evaluation errors remain.

---

### 3. Step-by-Step Vercel Deployment Commands

```powershell
# 1. Initialize git repository
cd "C:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app"
git init
git add .
git commit -m "feat: master production readiness complete for Hack2Skill Challenge 06"
git branch -M main
git remote add origin https://github.com/<your-username>/breathewise-ai.git
git push -u origin main

# 2. Deploy on Vercel
# Import repository in Vercel dashboard and add:
# GEMINI_API_KEY = your_gemini_api_key_here
```
