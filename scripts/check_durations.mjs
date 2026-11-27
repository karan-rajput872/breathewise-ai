import { execSync } from 'child_process';
import path from 'path';

const ffmpegPath = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\node_modules\\ffmpeg-static\\ffmpeg.exe";
const audioDir = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\docs\\competition\\video-output\\audio";

const scenes = [
  'scene_01.wav', 'scene_02.wav', 'scene_03.wav', 'scene_04.wav',
  'scene_05.wav', 'scene_06.wav', 'scene_07.wav', 'scene_08.wav',
  'scene_09.wav', 'scene_10.wav', 'scene_11.wav', 'scene_12.wav'
];

let totalDuration = 0;
const sceneInfo = [];

for (const s of scenes) {
  const filePath = path.join(audioDir, s);
  try {
    const out = execSync(`"${ffmpegPath}" -i "${filePath}" 2>&1`).toString();
    const match = out.match(/Duration: (\d{2}):(\d{2}):(\d{2}\.\d+)/);
    if (match) {
      const dur = parseFloat(match[1]) * 3600 + parseFloat(match[2]) * 60 + parseFloat(match[3]);
      sceneInfo.push({ name: s, duration: dur });
      totalDuration += dur;
    }
  } catch (err) {
    const out = err.stdout ? err.stdout.toString() : err.message;
    const match = out.match(/Duration: (\d{2}):(\d{2}):(\d{2}\.\d+)/);
    if (match) {
      const dur = parseFloat(match[1]) * 3600 + parseFloat(match[2]) * 60 + parseFloat(match[3]);
      sceneInfo.push({ name: s, duration: dur });
      totalDuration += dur;
    }
  }
}

console.log('Scene Durations:');
sceneInfo.forEach((s, idx) => console.log(`${s.name}: ${s.duration.toFixed(2)}s`));
console.log(`Total raw speech duration: ${totalDuration.toFixed(2)}s (${Math.floor(totalDuration/60)}m ${Math.round(totalDuration%60)}s)`);
