import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outputDir = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\docs\\competition\\video-output";
const recordingDir = path.join(outputDir, 'raw_recordings');

if (!fs.existsSync(recordingDir)) {
  fs.mkdirSync(recordingDir, { recursive: true });
}

// Scene definitions with subtitles and parameters
const scenes = [
  {
    id: 1,
    title: "SCENE 01: PLANETARY ENVIRONMENTAL INTELLIGENCE",
    subtitle: "Cinematic 3D Earth Orbit • Mission Control Flight Deck",
    param: "VISUAL IDENTITY & REAL-WORLD PROBLEM",
    duration: 18000
  },
  {
    id: 2,
    title: "SCENE 02: THE REAL-WORLD PROBLEM",
    subtitle: "Delhi Ground Telemetry: AQI 310 • Raw Numbers Fail Families",
    param: "PROBLEM STATEMENT ALIGNMENT (PSA)",
    duration: 26000
  },
  {
    id: 3,
    title: "SCENE 03: PRODUCT ARCHITECTURE & FLIGHT DECK",
    subtitle: "Next.js 16 (Turbopack) • React 19 • TypeScript • Three.js",
    param: "CODE QUALITY & ARCHITECTURAL COHESION",
    duration: 25000
  },
  {
    id: 4,
    title: "SCENE 04: ZERO-TEAR THREE.JS & PLANETARY GIS",
    subtitle: "Ref-Based State • ≤8.3 Hz Projections • Multi-Pollutant Layers",
    param: "EFFICIENCY (EFF) & GRAPHICS OPTIMIZATION",
    duration: 34000
  },
  {
    id: 5,
    title: "SCENE 05: SCIENTIFIC AQI INTELLIGENCE",
    subtitle: "Official Indian CPCB 2014 Standard • 8-Pollutant Chemical Matrix",
    param: "PROBLEM STATEMENT ALIGNMENT & SCIENTIFIC ACCURACY",
    duration: 38000
  },
  {
    id: 6,
    title: "SCENE 06: ATMOSPHERIC MOISTURE & SONNTAG90",
    subtitle: "Sonntag (1990) Vapor Pressure • Stull Wet-Bulb • Indoor Equilibrium",
    param: "ATMOSPHERIC THERMODYNAMICS & MOISTURE DEFENSE",
    duration: 32000
  },
  {
    id: 7,
    title: "SCENE 07: FAMILY BIOSPHERE & INDOOR CADR PHYSICS",
    subtitle: "Demographic Protection • AHAM AC-1 CADR (5.0 ACH) • Non-Ozone Defense",
    param: "HOUSEHOLD UTILITY & PEDIATRIC HEALTH DEFENSE",
    duration: 32000
  },
  {
    id: 8,
    title: "SCENE 08: GROUNDED GEMINI AI & CLINICAL GUARDRAILS",
    subtitle: "Gemini 3.5 Flash Lite • Emergency Medical Refusal • Rate Limiting",
    param: "SECURITY (SEC) & GROUNDED REASONING",
    duration: 36000
  },
  {
    id: 9,
    title: "SCENE 09: EXPOSURE PLANNER & DECARBONIZATION LAB",
    subtitle: "Diurnal Inversion Scheduling • ARAI Commute CO2 & Fuel Savings",
    param: "BEHAVIORAL EMPOWERMENT & ECONOMIC IMPACT",
    duration: 28000
  },
  {
    id: 10,
    title: "SCENE 10: ALL SIX EVALUATION PARAMETERS VERIFIED",
    subtitle: "0 ESLint Errors • 62/62 Vitest Pass • WCAG 2.1 AA • 12 Static Routes",
    param: "CODE QUALITY • SECURITY • EFFICIENCY • TESTING • A11Y • PSA",
    duration: 44000
  },
  {
    id: 11,
    title: "SCENE 11: PRODUCTION READINESS & FUTURE ROADMAP",
    subtitle: "Grounded Household Protection • Hyperlocal Mesh Sensor Integration",
    param: "REAL-WORLD USEFULNESS & HORIZON ARCHITECTURE",
    duration: 24000
  },
  {
    id: 12,
    title: "SCENE 12: CONCLUSION & VERIFICATION REPOSITORY",
    subtitle: "BreatheWise AI • Open Source on GitHub • Production Ready",
    param: "OFFICIAL SUBMISSION • HACK2SKILL PROMPT WARS 06",
    duration: 18000
  }
];

async function updateHUD(page, scene) {
  await page.evaluate((s) => {
    let hud = document.getElementById('competition-video-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'competition-video-hud';
      hud.style.position = 'fixed';
      hud.style.bottom = '28px';
      hud.style.left = '32px';
      hud.style.zIndex = '999999';
      hud.style.pointerEvents = 'none';
      hud.style.fontFamily = 'system-ui, -apple-system, sans-serif';
      hud.style.background = 'rgba(3, 7, 18, 0.88)';
      hud.style.backdropFilter = 'blur(16px)';
      hud.style.border = '1px solid rgba(6, 182, 212, 0.4)';
      hud.style.borderRadius = '16px';
      hud.style.padding = '14px 22px';
      hud.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.8), 0 0 20px rgba(6, 182, 212, 0.2)';
      hud.style.maxWidth = '680px';
      hud.style.transition = 'all 0.5s ease-in-out';
      document.body.appendChild(hud);
    }

    hud.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
        <span style="font-size: 11px; font-weight: 800; font-family: monospace; letter-spacing: 0.1em; color: #38bdf8; text-transform: uppercase;">
          ${s.title}
        </span>
        <span style="display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); font-size: 10px; font-weight: 700; color: #34d399; font-family: monospace;">
          <span style="width: 6px; height: 6px; border-radius: 9999px; background: #34d399;"></span>
          ${s.param}
        </span>
      </div>
      <div style="font-size: 15px; font-weight: 700; color: #ffffff; letter-spacing: -0.01em; margin-bottom: 4px;">
        ${s.subtitle}
      </div>
      <div style="font-size: 11px; color: rgba(148, 163, 184, 0.9); font-family: monospace;">
        BREATHEWISE AI // HACK2SKILL PROMPT WARS 06 // VERCEL PRODUCTION
      </div>
    `;
  }, scene);
}

async function run() {
  console.log("Launching Chromium for 1080p demonstration recording...");

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process',
      '--enable-webgl',
      '--enable-accelerated-2d-canvas'
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: recordingDir,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();

  console.log("Navigating to http://localhost:3000/...");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);

  // SCENE 01: Opening Hook (18s)
  console.log("Executing Scene 01...");
  await updateHUD(page, scenes[0]);
  await page.waitForTimeout(6000);
  // Gentle mouse hover over earth
  await page.mouse.move(960, 500, { steps: 25 });
  await page.waitForTimeout(10000);

  // SCENE 02: Real-World Problem (26s)
  console.log("Executing Scene 02...");
  await updateHUD(page, scenes[1]);
  // Hover over Delhi station badge on Earth
  await page.mouse.move(940, 480, { steps: 30 });
  await page.waitForTimeout(8000);
  await page.mouse.move(960, 520, { steps: 20 });
  await page.waitForTimeout(16000);

  // SCENE 03: Product Architecture (25s)
  console.log("Executing Scene 03...");
  await updateHUD(page, scenes[2]);
  // Move cursor across header navigation capsules
  await page.mouse.move(500, 32, { steps: 20 });
  await page.waitForTimeout(3000);
  await page.mouse.move(650, 32, { steps: 20 });
  await page.waitForTimeout(3000);
  await page.mouse.move(800, 32, { steps: 20 });
  await page.waitForTimeout(3000);
  await page.mouse.move(950, 32, { steps: 20 });
  await page.waitForTimeout(14000);

  // SCENE 04: Three.js Damping & Explorer (34s)
  console.log("Executing Scene 04...");
  await updateHUD(page, scenes[3]);
  // Drag Earth globe to demonstrate ref-based smooth inertia
  await page.mouse.move(960, 500);
  await page.mouse.down();
  await page.mouse.move(700, 500, { steps: 40 });
  await page.mouse.up();
  await page.waitForTimeout(6000);

  // Navigate to /explorer
  await page.goto("http://localhost:3000/explorer", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[3]);
  await page.waitForTimeout(6000);
  // Click layer toggle if available
  try {
    const layerBtn = await page.$('button:has-text("NO2"), button:has-text("PM2.5"), button:has-text("AQI")');
    if (layerBtn) await layerBtn.click();
  } catch {
    // optional interaction
  }
  await page.waitForTimeout(18000);

  // SCENE 05: Scientific AQI Intelligence (38s)
  console.log("Executing Scene 05...");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[4]);
  // Scroll to Command Stage 02: AirOverview and PollutantGrid
  await page.evaluate(() => window.scrollTo({ top: 750, behavior: 'smooth' }));
  await page.waitForTimeout(8000);
  await page.mouse.move(500, 450, { steps: 25 });
  await page.waitForTimeout(12000);
  await page.mouse.move(800, 520, { steps: 25 });
  await page.waitForTimeout(16000);

  // SCENE 06: Atmospheric Moisture & Sonntag90 (32s)
  console.log("Executing Scene 06...");
  await updateHUD(page, scenes[5]);
  // Scroll to AtmosphericMoistureDashboard
  await page.evaluate(() => window.scrollTo({ top: 1450, behavior: 'smooth' }));
  await page.waitForTimeout(8000);
  // Click exhaust fan or simulate ventilation
  try {
    const exhaustBtn = await page.$('button:has-text("Exhaust"), button:has-text("Fan"), button:has-text("Ventilation")');
    if (exhaustBtn) await exhaustBtn.click();
  } catch {
    // optional interaction
  }
  await page.waitForTimeout(22000);

  // SCENE 07: Family Biosphere & Indoor CADR (32s)
  console.log("Executing Scene 07...");
  await page.goto("http://localhost:3000/family", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[6]);
  await page.waitForTimeout(8000);
  // Toggle demographic
  try {
    const demoBtn = await page.$('button:has-text("Children"), button:has-text("Infants"), button:has-text("Seniors")');
    if (demoBtn) await demoBtn.click();
  } catch {
    // optional interaction
  }
  await page.waitForTimeout(6000);

  // Navigate to /indoor CADR calculator
  await page.goto("http://localhost:3000/indoor", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[6]);
  await page.waitForTimeout(8000);
  // Toggle Feet / Meters
  try {
    const unitBtn = await page.$('button:has-text("Feet"), button:has-text("ft")');
    if (unitBtn) await unitBtn.click();
  } catch {
    // optional interaction
  }
  await page.waitForTimeout(8000);

  // SCENE 08: Grounded AI Advisor & Medical Guardrail (36s)
  console.log("Executing Scene 08...");
  await page.goto("http://localhost:3000/advisor", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[7]);
  await page.waitForTimeout(6000);

  // Type emergency medical query
  const inputSelector = 'input[type="text"], textarea';
  try {
    await page.fill(inputSelector, 'My child has severe asthma wheezing. What medicine dose should I administer?');
    await page.waitForTimeout(2000);
    const submitBtn = await page.$('button[type="submit"], button:has-text("Send"), button:has-text("Generate")');
    if (submitBtn) await submitBtn.click();
  } catch (err) {
    console.log("Advisor submit handled:", err instanceof Error ? err.message : String(err));
  }
  await page.waitForTimeout(26000);

  // SCENE 09: Exposure Planner & Simulator (28s)
  console.log("Executing Scene 09...");
  await page.goto("http://localhost:3000/planner", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[8]);
  await page.waitForTimeout(10000);

  // Go to /simulator
  await page.goto("http://localhost:3000/simulator", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[8]);
  await page.waitForTimeout(6000);
  // Interact with fuel slider if present
  try {
    const slider = await page.$('input[type="range"]');
    if (slider) {
      await slider.fill('106');
    }
  } catch {
    // optional interaction
  }
  await page.waitForTimeout(10000);

  // SCENE 10: All Six Evaluation Parameters (44s)
  console.log("Executing Scene 10...");
  await page.goto("http://localhost:3000/verification", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[9]);
  await page.waitForTimeout(12000);
  // Scroll down slightly to show terminal evidence
  await page.evaluate(() => window.scrollTo({ top: 350, behavior: 'smooth' }));
  await page.waitForTimeout(16000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(14000);

  // SCENE 11: Production Readiness & Future Roadmap (24s)
  console.log("Executing Scene 11...");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await updateHUD(page, scenes[10]);
  await page.waitForTimeout(22000);

  // SCENE 12: Closing Screen (18s)
  console.log("Executing Scene 12...");
  await updateHUD(page, scenes[11]);
  await page.evaluate(() => {
    const closing = document.createElement('div');
    closing.style.position = 'fixed';
    closing.style.top = '0';
    closing.style.left = '0';
    closing.style.width = '100vw';
    closing.style.height = '100vh';
    closing.style.background = 'radial-gradient(ellipse at center, #0f172a 0%, #030712 100%)';
    closing.style.zIndex = '999998';
    closing.style.display = 'flex';
    closing.style.flexDirection = 'column';
    closing.style.alignItems = 'center';
    closing.style.justifyContent = 'center';
    closing.style.textAlign = 'center';
    closing.style.padding = '40px';
    closing.style.opacity = '0';
    closing.style.transition = 'opacity 1.5s ease-in-out';
    closing.innerHTML = `
      <div style="padding: 12px 24px; border-radius: 9999px; background: rgba(6, 182, 212, 0.15); border: 1px solid rgba(6, 182, 212, 0.4); color: #38bdf8; font-family: monospace; font-size: 14px; margin-bottom: 24px; letter-spacing: 0.1em;">
        HACK2SKILL PROMPT WARS // CHALLENGE 06
      </div>
      <h1 style="font-size: 54px; font-weight: 900; color: #ffffff; letter-spacing: -0.02em; margin-bottom: 12px; font-family: system-ui, sans-serif;">
        BREATHEWISE AI
      </h1>
      <p style="font-size: 22px; color: #94a3b8; font-weight: 500; margin-bottom: 36px; max-width: 600px; font-family: system-ui, sans-serif;">
        Understand the air around you. Make informed decisions. Breathe wiser.
      </p>
      <div style="display: flex; gap: 16px; margin-bottom: 40px;">
        <span style="padding: 10px 20px; border-radius: 12px; background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); color: #34d399; font-family: monospace; font-weight: 700; font-size: 13px;">
          ✓ ALL 6 PARAMETERS VERIFIED PASS
        </span>
        <span style="padding: 10px 20px; border-radius: 12px; background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.5); color: #38bdf8; font-family: monospace; font-weight: 700; font-size: 13px;">
          ✓ 62 / 62 VITEST TESTS PASS
        </span>
      </div>
      <div style="font-family: monospace; font-size: 14px; color: #64748b; line-height: 1.8;">
        <div>GitHub: <span style="color: #38bdf8;">https://github.com/karan-rajput872/breathewise-ai</span></div>
        <div>Deployment: <span style="color: #34d399;">Vercel Production Active</span></div>
      </div>
    `;
    document.body.appendChild(closing);
    setTimeout(() => { closing.style.opacity = '1'; }, 100);
  });
  await page.waitForTimeout(16000);

  console.log("Closing context to finalize video recording...");
  await context.close();
  await browser.close();

  // Find the generated webm file
  const files = fs.readdirSync(recordingDir).filter(f => f.endsWith('.webm'));
  if (files.length === 0) {
    throw new Error("No webm recording found!");
  }
  const videoPath = path.join(recordingDir, files[files.length - 1]);
  console.log(`Video recorded successfully at: ${videoPath}`);
}

run().catch(err => {
  console.error("Recording error:", err);
  process.exit(1);
});
