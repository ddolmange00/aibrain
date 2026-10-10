#!/usr/bin/env node
// render.mjs — frame-exact renderer for code-driven motion (zero npm dependencies).
// Drives the installed Chrome over the DevTools protocol (Node 22+ built-in WebSocket),
// freezes the page at t = i / fps for every frame and saves PNGs, optionally muxing an MP4.
//
// usage:
//   node render.mjs anim.html 6 60                     # all frames -> out/frames/0000.png ...
//   node render.mjs anim.html 6 60 --stills 0,84,85    # only these frames -> out/stills/
//   node render.mjs anim.html 6 60 --size 1080x1080 --mp4 out/anim.mp4
//   node render.mjs anim.html 6 60 --range 80-90 --out lab
// options:
//   --size WxH        viewport (default 1080x1080)
//   --out DIR         output root (default out)
//   --stills a,b,c    render only these frame indices into DIR/stills
//   --range a-b       render only frames a..b (inclusive) into DIR/frames
//   --mp4 FILE        after a full render, encode H.264 High yuv420p CRF 18 faststart
//   --workers K       parallel Chrome processes (default 4). Frames are independent, so this
//                     scales until the GPU/CPU is saturated. One process per worker, not one tab
//                     per worker: background tabs stop requestAnimationFrame and hang.
//   --allow-software  do not abort when WebGL falls back to a software renderer
//   --timeout MS      page readiness and per-frame timeout (default 30000)
// env: CHROME_PATH overrides Chrome discovery.
//
// Page contract (domains/create/video/10-코드-구동-모션-렌더-계약.md): every frame is a pure function of t.
// Expose window.renderAt(t) for JS-driven motion (may return a Promise); CSS / WAAPI
// animations are frozen via document.getAnimations(). Set window.__ready = true when
// async setup (fonts, bakes) is done if the page needs it. The page is opened with ?t=0,
// so pages following the contract never start their own requestAnimationFrame loop.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

class RenderError extends Error {}
const fail = (msg) => { throw new RenderError(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseArgs(argv) {
  const pos = [];
  const opt = { size: '1080x1080', out: 'out', timeout: '30000', workers: '4' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { pos.push(a); continue; }
    const key = a.slice(2);
    if (key === 'allow-software') { opt.allowSoftware = true; continue; }
    const val = argv[++i];
    if (val === undefined) fail(`missing value for ${a}`);
    opt[key] = val;
  }
  const [file, secs, fps] = pos;
  if (!file || !secs || !fps) fail('usage: node render.mjs <file.html> <seconds> <fps> [options]');
  if (!existsSync(file)) fail(`no such file: ${file}`);
  const FPS = Number(fps);
  const N = Math.round(Number(secs) * FPS); // frames 0..N-1; frame N would repeat frame 0 in a loop
  if (!(FPS > 0) || !(N > 0)) fail('seconds and fps must be positive numbers');
  const m = /^(\d+)x(\d+)$/.exec(opt.size);
  if (!m) fail(`bad --size ${opt.size}`);
  let frames = [...Array(N).keys()];
  let dir = join(opt.out, 'frames');
  if (opt.stills) {
    frames = opt.stills.split(',').map((s) => Number(s.trim()));
    dir = join(opt.out, 'stills');
  } else if (opt.range) {
    const r = /^(\d+)-(\d+)$/.exec(opt.range);
    if (!r) fail(`bad --range ${opt.range}`);
    frames = frames.filter((f) => f >= Number(r[1]) && f <= Number(r[2]));
  }
  if (frames.some((f) => !Number.isInteger(f) || f < 0 || f >= N)) fail(`frames must be integers in 0..${N - 1}`);
  if (opt.mp4 && (opt.stills || opt.range)) fail('--mp4 needs a full render (no --stills / --range)');
  const workers = Math.max(1, Math.min(Number(opt.workers) || 1, frames.length));
  return { file: resolve(file), FPS, N, W: Number(m[1]), H: Number(m[2]), frames, dir, workers, timeout: Number(opt.timeout), opt };
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const hit = candidates.find((p) => existsSync(p));
  if (!hit) fail('Chrome not found. Install Chrome or set CHROME_PATH.');
  return hit;
}

class CDP {
  constructor(url) {
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ws = new WebSocket(url);
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? rej(new Error(`${msg.error.message} ${msg.error.data ?? ''}`)) : res(msg.result);
      } else if (msg.method) {
        (this.listeners.get(msg.method) ?? []).forEach((fn) => fn(msg.params));
      }
    };
  }
  open() {
    return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = () => rej(new Error('CDP socket error')); });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  once(method) {
    return new Promise((res) => {
      const fn = (p) => { this.listeners.set(method, (this.listeners.get(method) ?? []).filter((f) => f !== fn)); res(p); };
      this.listeners.set(method, [...(this.listeners.get(method) ?? []), fn]);
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  }
  close() { this.ws.close(); }
}

// The timer is unref'd so a finished or failed render never waits out the timeout before exiting.
function withTimeout(p, ms, what) {
  let timer;
  const t = new Promise((_, rej) => {
    timer = setTimeout(() => rej(new RenderError(`${what} did not finish within ${ms} ms`)), ms);
    timer.unref();
  });
  return Promise.race([p, t]).finally(() => clearTimeout(timer));
}

// One headless Chrome process with one page on the file under test, ready to be frozen.
async function launchWorker(chrome, file, W, H, timeout) {
  const profile = mkdtempSync(join(tmpdir(), 'motion-video-'));
  const proc = spawn(chrome, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    `--window-size=${W},${H}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--ignore-gpu-blocklist',
    '--force_high_performance_gpu', // dual-GPU laptops: use the discrete GPU, not the integrated one
    '--enable-gpu-rasterization',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--allow-file-access-from-files',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
    'about:blank',
  ], { stdio: 'ignore' });
  let cdp;
  const close = async () => {
    cdp?.close();
    if (proc.exitCode === null) {
      // Windows: kill the whole Chrome tree synchronously; proc.kill() alone leaves the
      // 'exit' event pending for seconds while child processes hold the profile.
      // Async so several workers shut down in parallel. On Windows wait for taskkill itself:
      // the parent can exit before its children do. The fallback timer is unref'd so it never
      // keeps Node alive after cleanup.
      const done = process.platform === 'win32'
        ? new Promise((r) => spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }).once('exit', r))
        : (proc.kill(), new Promise((r) => proc.once('exit', r)));
      await Promise.race([done, new Promise((r) => setTimeout(r, 5000).unref())]);
    }
    for (let i = 0; i < 20; i++) {
      try { rmSync(profile, { recursive: true, force: true }); return; } catch { await sleep(100); }
    }
  };
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    const t0 = Date.now();
    while (!existsSync(portFile) || readFileSync(portFile, 'utf8').split('\n').length < 2) {
      if (Date.now() - t0 > 15000) fail('Chrome did not open a DevTools port within 15 s');
      await sleep(50);
    }
    const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
    const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
    if (!page) fail('no page target in headless Chrome');
    cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.open();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    const url = pathToFileURL(file);
    url.searchParams.set('t', '0');
    const loaded = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: url.href });
    await withTimeout(loaded, timeout, 'page load');
    await withTimeout(cdp.eval(`(async () => {
      await document.fonts.ready;
      while ('__ready' in window && !window.__ready) await new Promise((r) => setTimeout(r, 50));
    })()`), timeout, 'fonts / window.__ready');
    return { cdp, close };
  } catch (e) {
    await close();
    throw e;
  }
}

// Runs in the page: freeze every animation at time t (seconds), then wait two frames so the
// compositor has presented the frozen state before the screenshot is taken.
const FREEZE = `async (t) => {
  if (typeof window.renderAt === 'function') await window.renderAt(t);
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}`;

const PROBE = `(() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  let gpu = 'no WebGL';
  if (gl) {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  }
  return { gpu, renderAt: typeof window.renderAt === 'function', animations: document.getAnimations().length };
})()`;

async function main() {
  const { file, FPS, N, W, H, frames, dir, workers, timeout, opt } = parseArgs(process.argv.slice(2));
  const chrome = findChrome();
  const pool = [];
  try {
    const launched = await Promise.allSettled(Array.from({ length: workers }, () => launchWorker(chrome, file, W, H, timeout)));
    for (const r of launched) if (r.status === 'fulfilled') pool.push(r.value);
    const failed = launched.find((r) => r.status === 'rejected');
    if (failed) throw failed.reason;

    const probe = await pool[0].cdp.eval(PROBE);
    console.log(`render: GPU = ${probe.gpu}`);
    if (/swiftshader|llvmpipe|software|microsoft basic render/i.test(probe.gpu) && !opt.allowSoftware) {
      fail('WebGL is running on a software renderer. Fix GPU access or pass --allow-software.');
    }
    if (!probe.renderAt && probe.animations === 0) {
      fail('the page exposes no window.renderAt(t) and has no CSS/WAAPI animations: nothing to freeze.');
    }

    mkdirSync(dir, { recursive: true });
    const started = Date.now();
    await Promise.all(pool.map(async ({ cdp }, w) => {
      const writes = [];
      for (let k = w; k < frames.length; k += workers) {
        const i = frames[k];
        await withTimeout(cdp.eval(`(${FREEZE})(${i / FPS})`), timeout, `frame ${i}`);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, optimizeForSpeed: true });
        writes.push(writeFile(join(dir, `${String(i).padStart(4, '0')}.png`), Buffer.from(shot.data, 'base64')));
      }
      await Promise.all(writes);
    }));
    const secs = (Date.now() - started) / 1000;
    console.log(`render: ${frames.length} frame(s), ${workers} worker(s) -> ${dir} in ${secs.toFixed(1)} s (${(frames.length / secs).toFixed(1)} fps)`);
  } finally {
    await Promise.all(pool.map((p) => p.close()));
  }

  if (opt.mp4) {
    mkdirSync(dirname(resolve(opt.mp4)), { recursive: true });
    const r = spawnSync('ffmpeg', [
      '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, '%04d.png'),
      '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18',
      '-movflags', '+faststart', opt.mp4,
    ], { stdio: 'inherit' });
    if (r.status !== 0) fail('ffmpeg encode failed (is ffmpeg on PATH?)');
    console.log(`render: ${N} frames -> ${opt.mp4}`);
  }
}

main().catch((e) => {
  console.error(`render: ${e instanceof RenderError ? e.message : e.stack ?? e}`);
  process.exitCode = 1;
});
