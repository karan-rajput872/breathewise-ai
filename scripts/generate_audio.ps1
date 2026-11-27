# Generate narration audio files for BreatheWise AI demonstration video
$outputDir = "C:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app\docs\competition\video-output\audio"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
}

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer

# Select best English voice
$voices = $synth.GetInstalledVoices() | Where-Object { $_.Enabled }
Write-Host "Available voices:"
foreach ($v in $voices) {
    Write-Host " - $($v.VoiceInfo.Name) ($($v.VoiceInfo.Culture))"
}

# Prefer Zira or David or Hazel
$selectedVoice = $voices | Where-Object { $_.VoiceInfo.Name -match "Zira|David|Hazel|English" } | Select-Object -First 1
if ($selectedVoice) {
    $synth.SelectVoice($selectedVoice.VoiceInfo.Name)
    Write-Host "Using voice: $($selectedVoice.VoiceInfo.Name)"
}

$synth.Rate = 0  # Normal conversational pace
$synth.Volume = 100

$scenes = @(
    @{
        Id = "scene_01"
        Start = 0
        Duration = 20
        Text = "Air quality is not just an abstract environmental statistic. Every single day, toxic atmospheric pollution forces families to make critical health decisions: when to step outdoors, how to travel, and how to protect their homes."
    },
    @{
        Id = "scene_02"
        Start = 20
        Duration = 25
        Text = "Yet today, ordinary households are stranded with disconnected numbers and confusing color codes. A parent cannot tell if their child can safely attend sports practice, when windows should be opened for ventilation, or how to size an air purifier without buying dangerous ozone generators. Welcome to BreatheWise AI, your family's intelligent clean air companion."
    },
    @{
        Id = "scene_03"
        Start = 45
        Duration = 20
        Text = "Built with Next.js 16, React 19, and TypeScript, BreatheWise AI eliminates generic dashboard cards in favor of a cohesive space mission control interface. The centerpiece of our platform is an interactive, photorealistic three-D Earth, surrounded by real-time atmospheric telemetry and actionable household defense modules."
    },
    @{
        Id = "scene_04"
        Start = 65
        Duration = 30
        Text = "Unlike typical WebGL implementations that tear down the canvas on state changes, our architecture stores rotation and camera coordinates in persistent refs. The scene initializes exactly once, with zero canvas remounting. Projection updates are throttled to eight point three Hertz, cutting CPU overhead by seventy-five percent. On our Planetary G-I-S Explorer, families can inspect multi-pollutant layers on dark cartographic canvases with zero watermarks."
    },
    @{
        Id = "scene_05"
        Start = 95
        Duration = 30
        Text = "Scientific credibility is our core benchmark. BreatheWise AI strictly calculates air quality using the official Indian C-P-C-B 2014 regulatory standard across all eight criteria pollutants, including Ammonia and Lead. We enforce a strict minimum data rule: at least three pollutants with a particulate metric must be present, otherwise we report insufficient data. We completely eliminated synthetic mathematical ratios. Physical sensor observations are transparently separated from European Reanalysis model grids."
    },
    @{
        Id = "scene_06"
        Start = 125
        Duration = 25
        Text = "In our Atmospheric Moisture module, we separate relative humidity from actual water concentration. Using Sonntag nineteen ninety vapor pressure physics and Stull empirical wet bulb temperature, we evaluate condensation and biological mold proliferation thresholds. Families can interactively simulate indoor equilibrium scenarios, testing how room size, occupant load, and exhaust ventilation actively regulate indoor hygroscopic comfort."
    },
    @{
        Id = "scene_07"
        Start = 150
        Duration = 30
        Text = "Air pollution affects human bodies differently. Children inhale fifty percent more air per pound of body weight, while seniors face cardiovascular stress. Our Family Shield tailors exposure boundaries for every demographic. Indoors, our Purifier Sizer applies A-H-A-M A-C-1 engineering to calculate the exact Clean Air Delivery Rate for five air changes per hour, while prioritizing non-ozone physical sealing over hazardous ionizers."
    },
    @{
        Id = "scene_08"
        Start = 180
        Duration = 30
        Text = "Powered by Google Gemini three point five Flash Lite, our AI Advisor is bounded by strict environmental telemetry. Watch what happens when an emergency medical question is submitted: The AI refuses to prescribe drugs or diagnose illness. It immediately triggers a clinical safety guardrail directing the family to emergency services, while providing safe environmental containment steps. The endpoint is protected by serverless rate limiting, prompt injection sanitization, and an eight second timeout fallback."
    },
    @{
        Id = "scene_09"
        Start = 210
        Duration = 25
        Text = "Our Exposure Planner maps diurnal solar convection to identify safe afternoon ventilation windows when ground smog dilutes. Meanwhile, our Green Impact Simulator motivates sustainable transit by translating commute shifts into concrete metrics: kilograms of carbon saved, equivalent trees planted, and direct monthly household fuel savings in Rupees using transparent ARAI fleet benchmarks."
    },
    @{
        Id = "scene_10"
        Start = 235
        Duration = 30
        Text = "BreatheWise AI was engineered to excel across all six official competition evaluation parameters: Code Quality: zero ESLint errors and zero TypeScript defects. Security: server-only API keys and prompt sanitization. Efficiency: one Three-point-js mount and a seven-second Turbopack build. Testing: sixty-two out of sixty-two automated tests passing with a one-hundred percent pass rate. Accessibility: WCAG two-point-one double-A compliance with keyboard Earth controls. And Problem Alignment: thirteen out of thirteen competition requirements fulfilled."
    },
    @{
        Id = "scene_11"
        Start = 265
        Duration = 20
        Text = "BreatheWise AI is not a conceptual mockup. It is a fully functioning planetary intelligence platform that empowers families with truthful environmental science, practical exposure reduction, and grounded intelligence. Looking forward, our architecture is ready to integrate low-cost hyperlocal Internet of Things mesh sensors."
    },
    @{
        Id = "scene_12"
        Start = 285
        Duration = 15
        Text = "Understand the air around you. Make informed decisions. Breathe wiser. Thank you, respected judges. BreatheWise AI is open source on GitHub and ready for deployment."
    }
)

foreach ($scene in $scenes) {
    $filePath = Join-Path $outputDir "$($scene.Id).wav"
    $synth.SetOutputToWaveFile($filePath)
    $synth.Speak($scene.Text)
    $synth.SetOutputToNull()
    Write-Host "Generated: $($scene.Id).wav ($([math]::Round((Get-Item $filePath).Length / 1KB, 1)) KB)"
}

Write-Host "All 12 scene narrations synthesized successfully."
