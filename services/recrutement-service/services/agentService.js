import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const AGENT_PATH = join(__dirname, '..', 'agent', 'main.py');

function runAgent(input, timeout = 30000) {
  return new Promise((resolve) => {
    const child = spawn('python', [AGENT_PATH], { timeout });
    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => { stdout += data.toString(); });
    child.stderr.on('data', (data) => { stderr += data.toString(); });
    child.on('close', (code) => {
      if (code !== 0) {
        console.error(`Agent exit code ${code}`);
        if (stderr) console.error(`Agent stderr: ${stderr}`);
        resolve(null);
        return;
      }
      if (stderr) console.log(`Agent stderr: ${stderr}`);
      try { resolve(JSON.parse(stdout)); }
      catch { resolve(null); }
    });
    child.on('error', (err) => {
      console.error('Agent spawn error:', err);
      resolve(null);
    });
    child.stdin.write(JSON.stringify(input));
    child.stdin.end();
  });
}

export async function evaluateCandidature(input) {
  return runAgent({ ...input, _mode: 'individual' }, 30000);
}

export async function evaluateBatch(input) {
  return runAgent({ ...input, _mode: 'batch' }, 120000);
}

export async function sendEmail(input) {
  return runAgent({ ...input, _mode: 'individual', _send_email: true }, 15000);
}
