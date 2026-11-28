import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

const ffmpeg = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\node_modules\\ffmpeg-static\\ffmpeg.exe";
const audioDir = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\docs\\competition\\video-output\\audio";
const outputDir = "C:\\Users\\KIIT\\OneDrive\\Documents\\Prompt War_6\\breathewise-app\\docs\\competition\\video-output";

const sceneTimeline = [
  { id: 'scene_01', targetDuration: 18.0 },
  { id: 'scene_02', targetDuration: 26.0 },
  { id: 'scene_03', targetDuration: 25.0 },
  { id: 'scene_04', targetDuration: 34.0 },
  { id: 'scene_05', targetDuration: 38.0 },
  { id: 'scene_06', targetDuration: 32.0 },
  { id: 'scene_07', targetDuration: 32.0 },
  { id: 'scene_08', targetDuration: 36.0 },
  { id: 'scene_09', targetDuration: 28.0 },
  { id: 'scene_10', targetDuration: 44.0 },
  { id: 'scene_11', targetDuration: 24.0 },
  { id: 'scene_12', targetDuration: 18.0 },
];

console.log('Padding and matching audio scenes...');

const concatList = [];
let accumulatedTime = 0;

for (let i = 0; i < sceneTimeline.length; i++) {
  const item = sceneTimeline[i];
  const inputWav = path.join(audioDir, `${item.id}.wav`);
  const paddedWav = path.join(audioDir, `${item.id}_padded.wav`);

  // Pad file to targetDuration with apad / atrim
  const cmd = `"${ffmpeg}" -y -i "${inputWav}" -filter_complex "apad=whole_dur=${item.targetDuration}" -c:a pcm_s16le "${paddedWav}"`;
  execSync(cmd, { stdio: 'inherit' });

  concatList.push(`file '${paddedWav.replace(/\\/g, '/')}'`);
  console.log(`Scene ${i+1} (${item.id}): Start ${accumulatedTime.toFixed(1)}s, Duration ${item.targetDuration}s`);
  accumulatedTime += item.targetDuration;
}

const listFilePath = path.join(audioDir, 'concat_list.txt');
fs.writeFileSync(listFilePath, concatList.join('\n'), 'utf8');

const masterWav = path.join(outputDir, 'narration_master.wav');
console.log(`Concatenating master audio to: ${masterWav}...`);

const concatCmd = `"${ffmpeg}" -y -f concat -safe 0 -i "${listFilePath}" -c:a pcm_s16le "${masterWav}"`;
execSync(concatCmd, { stdio: 'inherit' });

console.log(`Master narration generated! Total duration: ${accumulatedTime}s (${Math.floor(accumulatedTime/60)}m ${accumulatedTime%60}s)`);
