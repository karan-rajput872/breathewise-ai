import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

const ffmpeg = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\node_modules\\ffmpeg-static\\ffmpeg.exe";
const videoOutputDir = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\docs\\competition\\video-output";
const recordingDir = path.join(videoOutputDir, 'raw_recordings');
const masterAudio = path.join(videoOutputDir, 'narration_master.wav');
const finalMp4 = path.join(videoOutputDir, 'BREATHEWISE_AI_COMPETITION_DEMO.mp4');

// Find latest webm in raw_recordings
const webmFiles = fs.readdirSync(recordingDir)
  .filter(f => f.endsWith('.webm'))
  .map(f => ({
    name: f,
    path: path.join(recordingDir, f),
    mtime: fs.statSync(path.join(recordingDir, f)).mtimeMs
  }))
  .sort((a, b) => b.mtime - a.mtime);

if (webmFiles.length === 0) {
  console.error("No webm recordings found!");
  process.exit(1);
}

const rawVideo = webmFiles[0].path;
console.log(`Using raw video capture: ${rawVideo}`);
console.log(`Using master narration: ${masterAudio}`);
console.log(`Output target: ${finalMp4}`);

console.log("Starting ffmpeg transcode & muxing (H.264 / AAC 1080p 16:9)...");

const cmd = `"${ffmpeg}" -y -i "${rawVideo}" -i "${masterAudio}" -c:v libx264 -pix_fmt yuv420p -preset medium -crf 20 -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "${finalMp4}"`;

execSync(cmd, { stdio: 'inherit' });

if (fs.existsSync(finalMp4)) {
  const stat = fs.statSync(finalMp4);
  const sizeMb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log(`\n========================================`);
  console.log(`SUCCESS! Final competition video created:`);
  console.log(`Path: ${finalMp4}`);
  console.log(`Size: ${sizeMb} MB`);
  console.log(`========================================\n`);

  // Probe output properties
  try {
    const probe = execSync(`"${ffmpeg}" -i "${finalMp4}" 2>&1`).toString();
    console.log("Media stream verification:");
    const lines = probe.split('\n').filter(l => l.includes('Duration:') || l.includes('Stream #0:0') || l.includes('Stream #0:1'));
    lines.forEach(l => console.log(l.trim()));
  } catch (e) {
    const probe = e.stdout ? e.stdout.toString() : e.message;
    const lines = probe.split('\n').filter(l => l.includes('Duration:') || l.includes('Stream #0:0') || l.includes('Stream #0:1'));
    lines.forEach(l => console.log(l.trim()));
  }
} else {
  console.error("Transcoding failed, final MP4 not found!");
  process.exit(1);
}
