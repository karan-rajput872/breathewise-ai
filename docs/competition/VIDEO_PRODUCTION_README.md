# BREATHEWISE AI — VIDEO PRODUCTION README
### Master Guide & Step-by-Step Production Order for Competition Video

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_PRODUCTION_README.md`

---

## 1. Introduction

Welcome to the **BreatheWise AI Video Production Hub**. This central document guides you through producing, editing, reviewing, and submitting the official competition demonstration video for Hack2Skill Prompt Wars Challenge 06.

---

## 2. Production Documentation Directory

All video production blueprints are organized within `docs/competition/`:

| Document | Purpose |
| :--- | :--- |
| [VIDEO_PRODUCTION_DELIVERY_REPORT.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_PRODUCTION_DELIVERY_REPORT.md) | **FINAL DELIVERY REPORT: Verified MP4 asset specifications, stream parameters, and playback verification.** |
| [VIDEO_SUBMISSION_REQUIREMENTS.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_SUBMISSION_REQUIREMENTS.md) | Official portal constraints, format specifications, and modular timing. |
| [VIDEO_NARRATION_SCRIPT.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_NARRATION_SCRIPT.md) | Word-for-word spoken voiceover script with pronunciation and interaction cues. |
| [VIDEO_STORYBOARD.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_STORYBOARD.md) | 12-scene second-by-second timeline, visual framing, and parameter alignments. |
| [VIDEO_DEMO_SCENARIOS.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_DEMO_SCENARIOS.md) | Verified live telemetry datasets (New Delhi, Tokyo, Sonntag90, Gemini AI). |
| [VIDEO_RECORDING_GUIDE.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_RECORDING_GUIDE.md) | OBS settings, resolution, frame rate, clean desktop setup, and screen captures. |
| [VIDEO_EDITING_GUIDE.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_EDITING_GUIDE.md) | NLE software setup, EQ voice enhancement, background music ducking, and export settings. |
| [VIDEO_QA_CHECKLIST.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_QA_CHECKLIST.md) | Pre-submission quality control checklist for content, audio, and visual standards. |
| [VIDEO_SCENE_TO_CRITERIA_MAPPING.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_SCENE_TO_CRITERIA_MAPPING.md) | Cross-reference table verifying all six evaluation parameters are covered. |
| [VIDEO_FINAL_SUBMISSION_GUIDE.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_FINAL_SUBMISSION_GUIDE.md) | YouTube Unlisted upload instructions, metadata, incognito test, and portal entry. |

---

## 3. Recommended Production Execution Order

Execute the video production in five distinct phases:

### Phase 1: Environment Preparation
1. Start the verified local application:
   ```powershell
   cd "C:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app"
   npm run dev
   ```
2. Open Chrome at `http://localhost:3000/`. Verify in DevTools that there are **0 errors**. Press `F11` for clean fullscreen.

### Phase 2: Screen Recording
1. Open OBS Studio (Settings: $1920 \times 1080$, $60\text{ FPS}$, CBR $15,000\text{ kbps}$).
2. Record the 8 discrete screen capture clips specified in [VIDEO_RECORDING_GUIDE.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_RECORDING_GUIDE.md).
3. Record the terminal window executing `npx vitest run` showing all 62 tests green.

### Phase 3: Voiceover Recording
1. Follow the exact spoken script in [VIDEO_NARRATION_SCRIPT.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_NARRATION_SCRIPT.md).
2. Record using Audacity, OBS, or your video editor, speaking at a calm, authoritative pace (~145 words/minute).

### Phase 4: Editing & Audio Post-Production
1. Import screen captures and voiceover into DaVinci Resolve, Premiere, or CapCut.
2. Align clips to the 12-scene timeline in [VIDEO_STORYBOARD.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_STORYBOARD.md).
3. Apply voice EQ and duck background music ($-22\,\text{dB}$ below voice) following [VIDEO_EDITING_GUIDE.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_EDITING_GUIDE.md).
4. Export as $1080\text{p}$ MP4 H.264.

### Phase 5: QA & Portal Submission
1. Complete the [VIDEO_QA_CHECKLIST.md](file:///c:/Users/KIIT/OneDrive/Documents/Prompt%20War_6/breathewise-app/docs/competition/VIDEO_QA_CHECKLIST.md).
2. Upload to YouTube as **Unlisted** and test the link in an Incognito window.
3. Paste the URL into the competition submission form under `Project Demo Video Submission`.
