# BREATHEWISE AI — VIDEO EDITING & POST-PRODUCTION GUIDE
### Video Editing Specifications, Audio Balancing & Export Profiles

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_EDITING_GUIDE.md`

---

## 1. Recommended Video Editing Software

Any professional multi-track non-linear video editor (NLE) may be used:
- **DaVinci Resolve** (Free & Studio) — *Highly Recommended for professional audio & color.*
- **Adobe Premiere Pro**
- **CapCut Desktop** (Free & Fast)
- **Shotcut / Kdenlive** (Open Source)

---

## 2. Project Timeline & Canvas Settings

- **Canvas Size:** $1920 \times 1080$ pixels (Horizontal 16:9).
- **Timebase / Frame Rate:** $30.00\text{ FPS}$ (or $60.00\text{ FPS}$).
- **Audio Sample Rate:** $48.000\text{ kHz}$, 24-bit stereo.

---

## 3. Audio Mixing & Voiceover Post-Processing

Voice clarity is paramount for competition judges. Apply the following audio processing chain to the narration track:

1. **Noise Reduction:**
   - Apply subtle noise suppression ($-6\,\text{dB}$ to $-10\,\text{dB}$) to eliminate ambient room hum or PC fan noise.
2. **Equalization (Parametric EQ):**
   - High-Pass Filter: Cut frequencies below $80\,\text{Hz}$ to eliminate mic rumble.
   - Low-Mid Dip: Cut $-2.5\,\text{dB}$ around $300\,\text{Hz}$ to remove boxy room tone.
   - High-Mid Boost: Boost $+2.0\,\text{dB}$ around $3.5\,\text{kHz}$ to enhance vocal articulation and presence.
   - High-Shelf: Gentle $+1.5\,\text{dB}$ air above $10\,\text{kHz}$.
3. **Compression:**
   - Threshold: $-18\,\text{dB}$, Ratio: $2.5:1$, Attack: $15\,\text{ms}$, Release: $60\,\text{ms}$.
   - Ensures volume remains even whether the speaker leans closer or farther.
4. **Volume Levels & Hierarchy:**
   - **Narration Dialogue:** Peak between $-6.0\,\text{dB}$ and $-3.0\,\text{dB}$ (Target: $-14\,\text{LUFS}$ integrated).
   - **Background Music (Optional):** Maintain between $-24.0\,\text{dB}$ and $-28.0\,\text{dB}$ (Always $18\text{--}22\,\text{dB}$ below voice track). Use subtle, non-copyrighted instrumental atmospheric synth tones.
   - **Auto-Ducking:** Duck background music by $-4\,\text{dB}$ whenever narration speech is present.

---

## 4. Visual Styling, Lower-Thirds & Captions

- **Font Family:** Inter or Roboto (Clean, modern sans-serif).
- **Telemetry Tag Font:** JetBrains Mono or Courier New (Monospace, cyan `#38bdf8` accent).
- **Lower-Third Overlay Style:**
  - Background: Translucent cosmic slate `rgba(6, 12, 28, 0.85)` with a $1\text{ px}$ cyan border `rgba(56, 189, 248, 0.4)`.
  - Corner HUD accents matching the application's `.hud-bracket` design.
- **Captions / Subtitles:**
  - Provide baked-in subtitles or upload an accompanying `.srt` file.
  - Subtitle styling: White text, semi-transparent black background pill, centered at bottom ($Y=92\%$).

---

## 5. Master Export Profile (YouTube / Web Standard)

Export the finalized demonstration video using these exact settings:

| Setting | Export Specification |
| :--- | :--- |
| **Format** | **MP4** |
| **Video Codec** | **H.264 / AVC** (High Profile, Level 4.2) |
| **Resolution** | $1920 \times 1080$ |
| **Frame Rate** | Same as project ($30$ or $60\text{ FPS}$) |
| **Bitrate Encoding** | Variable Bitrate (VBR), 2-pass |
| **Target Bitrate** | $12.0\,\text{Mbps}$ ($12,000\,\text{kbps}$) |
| **Maximum Bitrate** | $16.0\,\text{Mbps}$ ($16,000\,\text{kbps}$) |
| **Audio Codec** | **AAC** (Stereo) |
| **Audio Bitrate** | $320\,\text{kbps}$ |
| **Expected File Size** | $\approx 350\text{--}450\,\text{MB}$ for 4.5 minutes (Well within all hosting limits) |
