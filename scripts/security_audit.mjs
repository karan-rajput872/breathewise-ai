import fs from 'fs';
import path from 'path';

const secretPatterns = [
  /AIza[0-9A-Za-z-_]{35}/,
  /ghp_[0-9a-zA-Z]{36}/,
  /sk-[0-9a-zA-Z]{32,}/
];

function scanDir(dir) {
  let issues = [];
  const entries = fs.readdirSync(dir);
  for (const entry of entries) {
    if (entry === 'node_modules' || entry === '.next' || entry === '.git' || entry === '.env.local') continue;
    const fullPath = path.join(dir, entry);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      issues = issues.concat(scanDir(fullPath));
    } else {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        for (const pat of secretPatterns) {
          if (pat.test(line) && !line.includes('your_gemini_api_key_here')) {
            issues.push({ file: fullPath, line: idx + 1 });
          }
        }
      });
    }
  }
  return issues;
}

const findings = scanDir('.');
console.log('Secret Scan Findings Count:', findings.length);
if (findings.length > 0) {
  console.log(findings);
} else {
  console.log('CLEAN: No API keys, tokens, or credentials found in tracked or untracked candidate files.');
}
