/**
 * SkillBridge Real-Time Code Execution & Static Backend Server
 * -------------------------------------------------------------------------
 * Primary Remote Execution API : Judge0 CE (https://ce.judge0.com - Free, No Key)
 * Fallback Native Compilers    : gcc, g++, javac/java, python, node
 *
 * Usage: node server.js
 * Endpoint: POST http://127.0.0.1:4199/api/execute
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PORT = Number(process.env.PORT || 4199);
const HOST = '127.0.0.1';
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

const JUDGE0_LANG_IDS = {
  c: 50,          // C (GCC 9.2.0)
  cpp: 54,        // C++ (GCC 9.2.0)
  java: 62,       // Java (OpenJDK 13.0.1)
  python: 71,     // Python (3.8.1)
  javascript: 102 // JavaScript (Node.js 22.08.0)
};

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, status, obj) {
  setCors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function execAsync(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = execFile(cmd, args, {
      cwd: opts.cwd,
      timeout: opts.timeout || 5000,
      maxBuffer: 2 * 1024 * 1024,
      windowsHide: true
    }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        exitCode: err ? (err.code || 1) : 0,
        killed: Boolean(err && err.killed),
        stdout: stdout || '',
        stderr: stderr || (err && !stderr ? err.message : ''),
        elapsedMs: Date.now() - start
      });
    });
    if (child && child.stdin) {
      if (typeof opts.stdin === 'string' && opts.stdin.length > 0) {
        child.stdin.write(opts.stdin);
      }
      child.stdin.end();
    }
  });
}

async function runViaJudge0CE(language, sourceCode, stdin) {
  const langId = JUDGE0_LANG_IDS[language];
  if (!langId) throw new Error(`Unsupported language for Judge0 CE: ${language}`);

  const t0 = Date.now();
  const resp = await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language_id: langId,
      source_code: sourceCode,
      stdin: stdin || '',
      cpu_time_limit: 5,
      wall_time_limit: 10
    }),
    signal: AbortSignal.timeout(15000)
  });

  if (!resp.ok) {
    throw new Error(`Judge0 CE HTTP ${resp.status}`);
  }

  const data = await resp.json();
  const statusId = data.status ? data.status.id : 0;
  const statusDesc = data.status ? data.status.description : 'Unknown';
  // Judge0 status id 3 === Accepted
  return {
    ok: statusId === 3,
    statusId,
    statusDescription: statusDesc,
    stdout: data.stdout || '',
    stderr: data.stderr || data.message || '',
    compileOutput: data.compile_output || '',
    timeMs: data.time ? Math.round(parseFloat(data.time) * 1000) : (Date.now() - t0),
    engine: 'Judge0 CE API'
  };
}

async function runViaNativeCompiler(language, sourceCode, stdin = '') {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb_exec_'));
  const t0 = Date.now();
  try {
    if (language === 'javascript') {
      const file = path.join(workDir, 'main.js');
      fs.writeFileSync(file, sourceCode, 'utf8');
      const r = await execAsync('node', [file], { cwd: workDir, timeout: 4500, stdin });
      return {
        ok: r.ok,
        statusDescription: r.ok ? 'Accepted' : (r.killed ? 'Time Limit Exceeded' : 'Runtime Error'),
        stdout: r.stdout,
        stderr: r.stderr,
        compileOutput: '',
        timeMs: Date.now() - t0,
        engine: 'Local Sandbox (Node.js)'
      };
    }

    if (language === 'python') {
      const file = path.join(workDir, 'main.py');
      fs.writeFileSync(file, sourceCode, 'utf8');
      const r = await execAsync('python', [file], { cwd: workDir, timeout: 4500, stdin });
      return {
        ok: r.ok,
        statusDescription: r.ok ? 'Accepted' : (r.killed ? 'Time Limit Exceeded' : 'Runtime Error'),
        stdout: r.stdout,
        stderr: r.stderr,
        compileOutput: '',
        timeMs: Date.now() - t0,
        engine: 'Local Sandbox (Python 3)'
      };
    }

    if (language === 'c') {
      const src = path.join(workDir, 'main.c');
      const bin = path.join(workDir, process.platform === 'win32' ? 'main.exe' : 'main');
      fs.writeFileSync(src, sourceCode, 'utf8');
      const comp = await execAsync('gcc', [src, '-O2', '-lm', '-o', bin], { cwd: workDir, timeout: 8000 });
      if (!comp.ok) {
        return {
          ok: false,
          statusDescription: 'Compilation Error',
          stdout: '',
          stderr: '',
          compileOutput: comp.stderr || comp.stdout,
          timeMs: Date.now() - t0,
          engine: 'Local Sandbox (GCC C)'
        };
      }
      const run = await execAsync(bin, [], { cwd: workDir, timeout: 4500, stdin });
      return {
        ok: run.ok,
        statusDescription: run.ok ? 'Accepted' : (run.killed ? 'Time Limit Exceeded' : 'Runtime Error'),
        stdout: run.stdout,
        stderr: run.stderr,
        compileOutput: '',
        timeMs: Date.now() - t0,
        engine: 'Local Sandbox (GCC C)'
      };
    }

    if (language === 'cpp') {
      const src = path.join(workDir, 'main.cpp');
      const bin = path.join(workDir, process.platform === 'win32' ? 'main.exe' : 'main');
      fs.writeFileSync(src, sourceCode, 'utf8');
      const comp = await execAsync('g++', [src, '-std=c++17', '-O2', '-o', bin], { cwd: workDir, timeout: 9000 });
      if (!comp.ok) {
        return {
          ok: false,
          statusDescription: 'Compilation Error',
          stdout: '',
          stderr: '',
          compileOutput: comp.stderr || comp.stdout,
          timeMs: Date.now() - t0,
          engine: 'Local Sandbox (G++ C++17)'
        };
      }
      const run = await execAsync(bin, [], { cwd: workDir, timeout: 4500, stdin });
      return {
        ok: run.ok,
        statusDescription: run.ok ? 'Accepted' : (run.killed ? 'Time Limit Exceeded' : 'Runtime Error'),
        stdout: run.stdout,
        stderr: run.stderr,
        compileOutput: '',
        timeMs: Date.now() - t0,
        engine: 'Local Sandbox (G++ C++17)'
      };
    }

    if (language === 'java') {
      const src = path.join(workDir, 'Main.java');
      fs.writeFileSync(src, sourceCode, 'utf8');
      const comp = await execAsync('javac', [src], { cwd: workDir, timeout: 10000 });
      if (!comp.ok) {
        return {
          ok: false,
          statusDescription: 'Compilation Error',
          stdout: '',
          stderr: '',
          compileOutput: comp.stderr || comp.stdout,
          timeMs: Date.now() - t0,
          engine: 'Local Sandbox (OpenJDK)'
        };
      }
      const run = await execAsync('java', ['-cp', workDir, 'Main'], { cwd: workDir, timeout: 4500, stdin });
      return {
        ok: run.ok,
        statusDescription: run.ok ? 'Accepted' : (run.killed ? 'Time Limit Exceeded' : 'Runtime Error'),
        stdout: run.stdout,
        stderr: run.stderr,
        compileOutput: '',
        timeMs: Date.now() - t0,
        engine: 'Local Sandbox (OpenJDK)'
      };
    }

    return { ok: false, statusDescription: 'Unsupported Language', stderr: `Unsupported: ${language}`, compileOutput: '', stdout: '' };
  } finally {
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (_) {}
  }
}

const server = http.createServer(async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${HOST}:${PORT}`);

  if (req.method === 'GET' && parsedUrl.pathname === '/api/health') {
    sendJson(res, 200, {
      status: 'ok',
      service: 'SkillBridge Code Execution Backend',
      languages: Object.keys(JUDGE0_LANG_IDS),
      primaryApi: 'Judge0 CE'
    });
    return;
  }

  if (req.method === 'POST' && parsedUrl.pathname === '/api/execute') {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 512 * 1024) req.destroy();
    });
    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        const language = String(body.language || '').toLowerCase();
        const sourceCode = String(body.sourceCode || '');
        const stdin = String(body.stdin || '');

        if (!JUDGE0_LANG_IDS[language]) {
          sendJson(res, 400, { ok: false, error: `Unsupported language: ${language}` });
          return;
        }
        if (!sourceCode.trim()) {
          sendJson(res, 400, { ok: false, error: 'Source code is empty.' });
          return;
        }

        // Try Judge0 CE free API first; fall back to real native compilation if Judge0 is offline/throttled
        let result;
        try {
          result = await runViaJudge0CE(language, sourceCode, stdin);
        } catch (remoteErr) {
          result = await runViaNativeCompiler(language, sourceCode, stdin);
          result.fallbackReason = remoteErr.message;
        }

        sendJson(res, 200, result);
      } catch (err) {
        sendJson(res, 500, { ok: false, error: err.message || 'Execution backend error' });
      }
    });
    return;
  }

  // Static workspace file server
  let relPath = decodeURIComponent(parsedUrl.pathname === '/' ? '/index.html' : parsedUrl.pathname);
  const resolved = path.resolve(ROOT_DIR, '.' + relPath);
  if (!resolved.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const etag = `"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
    const cacheHeader = ext === '.html' ? 'public, max-age=5, must-revalidate' : 'public, max-age=15, must-revalidate';
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { 'Cache-Control': cacheHeader, 'ETag': etag });
      res.end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': cacheHeader,
      'ETag': etag
    });
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`SkillBridge Code Execution Backend listening at http://${HOST}:${PORT}`);
});
