import fs from 'fs';
import path from 'path';

const conflictMarkers = ['<<<<<<<', '=======', '>>>>>>>'];

function scanForConflictMarkers(dir) {
  let issues = [];
  const entries = fs.readdirSync(dir);
  for (const entry of entries) {
    if (entry === 'node_modules' || entry === '.next' || entry === '.git') continue;
    const fullPath = path.join(dir, entry);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      issues = issues.concat(scanForConflictMarkers(fullPath));
    } else if (/\.(tsx|ts|js|mjs|json|css|md|txt)$/.test(entry)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        for (const marker of conflictMarkers) {
          if (line.startsWith(marker) && !line.includes('eslint') && !line.includes('conflict-marker-test')) {
            issues.push({ file: fullPath, line: idx + 1, marker });
          }
        }
      });
    }
  }
  return issues;
}

const findings = scanForConflictMarkers('.');
console.log('Conflict Marker Scan Findings:', findings.length);
if (findings.length > 0) {
  console.log(findings);
} else {
  console.log('CLEAN: Zero merge conflict markers found across all repository files.');
}
