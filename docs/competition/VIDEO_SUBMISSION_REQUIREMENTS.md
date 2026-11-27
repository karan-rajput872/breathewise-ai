# BREATHEWISE AI — VIDEO SUBMISSION REQUIREMENTS
### Official Competition Video Guidelines & Submission Portal Compliance

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**SUBMISSION FIELD:** `Project Demo Video Submission`  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_SUBMISSION_REQUIREMENTS.md`

---

## 1. Confirmed Submission Portal Requirements

From inspecting the Hack2Skill Prompt Wars Challenge 06 submission portal and repository artifacts:

| Requirement Area | Specification / Setting | Source of Requirement | Verification Status |
| :--- | :--- | :--- | :---: |
| **Submission Field Label** | `Project Demo Video Submission` | Portal Input Form | **CONFIRMED** |
| **Input Type** | Public URL / Web Link | Portal Text Input Field | **CONFIRMED** |
| **Live Product Demonstration** | Mandatory (Actual working software must be demonstrated) | Challenge Evaluation Guidelines | **CONFIRMED** |
| **Core Problem Explanation** | Mandatory (Explain user problem & real-world relevance) | Hack2Skill Evaluation Rubric | **CONFIRMED** |
| **Technical Credibility** | Mandatory (Explain data provenance, AI grounding, math) | Competition Six Parameters | **CONFIRMED** |
| **Evaluation Parameters** | Must demonstrate all 6 parameters (Code, Sec, Eff, Test, A11y, PSA) | Challenge Evaluation Interface | **CONFIRMED** |

---

## 2. Recommended Video Format & Hosting Specifications

Because the portal accepts an accessible URL link, the following best-practice industry specifications are enforced:

### 2.1 Video Hosting Platforms
- **Primary Recommendation:** **YouTube** (Set as **Unlisted** or **Public**).
  - Ensures zero codec compatibility issues.
  - Generates instant streaming at 1080p60/30 across all evaluator devices.
  - Unlisted prevents public indexing while allowing judges direct, login-free viewing.
- **Secondary Backup:** **Google Drive** (Set sharing permission to: *"Anyone with the link can view"*).
  - Provide direct video link in comments or README as a contingency.
- **Tertiary Backup:** **Loom** / **Vimeo** (Public link, no password).

### 2.2 Technical Video Specifications
- **Resolution:** $1920 \times 1080$ (Full HD 1080p).
- **Aspect Ratio:** $16:9$ Widescreen.
- **Frame Rate:** $30\text{ FPS}$ (or $60\text{ FPS}$ for optimal Three.js 3D Earth fluid rotation).
- **Container / Codec:** MP4 container with H.264 / AVC video and AAC stereo audio (192 kbps, 48 kHz).
- **Video Bitrate:** 8,000 – 12,000 kbps (constant or two-pass VBR).

---

## 3. Duration Architecture: Modular Timing Strategy

To satisfy different potential hackathon judging time constraints, the video narration and storyboard are engineered into **three modular cut options**:

1. **Master Standard Video (4:30 Minutes — Recommended Default):**
   - Covers all 12 scenes in full depth: Hook, Problem, 3D Earth, AQI Engine, Sonntag90 Moisture, Family Shield, Indoor CADR, AI Advisor, Decarbonization Simulator, Six Evaluation Parameters evidence, Real-World Value, and Outro.
2. **Compact 3-Minute Video (3:00 Minutes — Quick Cut):**
   - High-energy walkthrough focusing on 3D Earth, CPCB 8-pollutant engine, Indoor CADR, Gemini AI Advisor, and the 6-parameter scorecard summary.
3. **Deep-Dive Technical Video (6:00 Minutes — Extended Master):**
   - Includes live code inspections of `src/lib/aqi/cpcb.ts`, `open-meteo.ts`, and Vitest terminal test runs.

*The primary storyboard and narration script provide the 4:30 master baseline, with explicit visual markers for 3:00 trimming.*

---

## 4. Narration & Presentation Rules

- **Spoken Language:** Fluent, professional English. Confident, objective, and scientifically grounded tone.
- **No Exaggeration:** Avoid marketing buzzwords (*"revolutionary"*, *"flawless"*). Ground all claims in verified telemetry, actual formulas, and test evidence.
- **Real Screen Captures Only:** No static screenshot slides or mockups where live UI interactions should occur.
- **Data Authenticity:** Clearly distinguish official CAAQMS station telemetry from 11 km grid reanalysis models.
- **Privacy:** Ensure no personal Google account credentials, `.env.local` files, or private API keys appear on screen.
