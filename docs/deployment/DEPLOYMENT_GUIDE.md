# DEPLOYMENT GUIDE — BREATHEWISE AI
## Production Deployment to Vercel, Node.js, and Edge Environments

This guide provides instructions for deploying BreatheWise AI to **Vercel** or any cloud container environment.

---

### 1. Prerequisites
- Node.js 18.x or 20.x+
- Git repository
- Vercel Account or generic Node.js hosting platform
- Google Gemini API Key (obtain from [Google AI Studio](https://aistudio.google.com))

---

### 2. Vercel Deployment (Recommended)

#### Option A: Deploy via Vercel CLI
1. Open PowerShell or terminal inside the application folder:
   ```powershell
   cd "Prompt War_6\breathewise-app"
   ```
2. Install the Vercel CLI and link:
   ```powershell
   npm install -g vercel
   vercel
   ```
3. Set your production environment variables when prompted:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
4. Deploy to production:
   ```powershell
   vercel --prod
   ```

#### Option B: Deploy via Vercel Web Dashboard (GitHub Import)
1. Push the repository to GitHub.
2. In the Vercel Dashboard, click **Add New Project** and select your repository.
3. In **Root Directory**, enter `breathewise-app`.
4. In **Build and Output Settings**:
   - Framework Preset: `Next.js`
   - Build Command: `npm run build`
   - Output Directory: `.next`
5. In **Environment Variables**, add:
   - `GEMINI_API_KEY`: *(Your Google AI Studio Gemini API Key - Optional)*
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite` *(Default stable model - Optional)*
6. Click **Deploy**.

---

### 3. Local Production Execution

To run the optimized production build locally:
```powershell
cd "Prompt War_6\breathewise-app"
npm run build
npm start
```
The application will listen on `http://localhost:3000`.

---

### 4. Automated Verification Suite

Run all verification suites prior to deployment:
```powershell
cd "Prompt War_6\breathewise-app"

# Run 21 automated unit tests
npx vitest run

# Run 10-scenario AI Advisor automated validation suite
node scripts/test_advisor_scenarios.mjs

# Verify production compilation
npm run build
```

---

### 5. Health Check & Route Verification
Once deployed, verify that the following endpoints respond with HTTP 200:
- `GET /`: Main Dashboard & 3D Earth
- `GET /planner`: Personalized Planner
- `GET /indoor`: Indoor Air Optimizer (Metric/Imperial CADR)
- `GET /family`: Family Protection & Vulnerability Toggles
- `GET /simulator`: Green Impact & Fuel Savings Simulator
- `GET /advisor`: AI Advisor Interface with Session Chat
- `GET /explorer`: Geospatial Map with Pollutant Layers
- `GET /settings`: Profile & Privacy Controls
- `POST /api/advisor`: Gemini AI Edge Endpoint with Schema Enforcement
