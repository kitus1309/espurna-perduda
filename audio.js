// Grava la veu i la distorsiona (veu de robot greu) perquè no se la reconegui.
let rec = null, chunks = [], stream = null, timer = null;

export async function startRec(maxSec = 15, onTick) {
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  rec = new MediaRecorder(stream); chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.start();
  let t = 0; timer = setInterval(() => { t++; onTick?.(t); if (t >= maxSec) stopRec(); }, 1000);
}
export function stopRec() {
  return new Promise(res => {
    if (!rec || rec.state === 'inactive') return res(null);
    clearInterval(timer);
    rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: rec.mimeType })); };
    rec.stop();
  });
}
export const recording = () => !!rec && rec.state === 'recording';

// Distorsió: més greu i lenta + modulació en anell (efecte robot)
export async function distort(blob) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  ctx.close?.();
  const rate = 16000, speed = 0.82, len = Math.ceil(buf.duration / speed * rate);
  const off = new OfflineAudioContext(1, len, rate);
  const src = off.createBufferSource(); src.buffer = buf; src.playbackRate.value = speed;
  const ring = off.createGain(); ring.gain.value = 0;
  const osc = off.createOscillator(); osc.frequency.value = 55; osc.connect(ring.gain);
  const dry = off.createGain(); dry.gain.value = 0.35;
  const out = off.createGain(); out.gain.value = 1.4;
  src.connect(ring); src.connect(dry); ring.connect(out); dry.connect(out); out.connect(off.destination);
  src.start(); osc.start();
  const res = await off.startRendering();
  return wavDataUrl(res.getChannelData(0), rate);
}
function wavDataUrl(s, rate) {
  const b = new ArrayBuffer(44 + s.length * 2), v = new DataView(b);
  const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + s.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, s.length * 2, true);
  for (let i = 0; i < s.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s[i])) * 0x7fff, true);
  let bin = ''; const u = new Uint8Array(b);
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return 'data:audio/wav;base64,' + btoa(bin);
}

// Reprodueix un àudio. squirrel = veu d'esquirol. Els àudios «tts:» (robots de la simulació) es llegeixen amb la veu del mòbil.
let current = null;
export function play(src, squirrel) {
  current?.pause?.(); window.speechSynthesis?.cancel?.();
  if (!src) return;
  if (src.startsWith('tts:')) {
    const u = new SpeechSynthesisUtterance(src.slice(4));
    const v = speechSynthesis.getVoices().find(v => /^ca/i.test(v.lang)); if (v) { u.voice = v; u.lang = v.lang; }
    u.pitch = squirrel ? 2 : 0.1; u.rate = squirrel ? 1.5 : 0.85; speechSynthesis.speak(u); return;
  }
  const a = new Audio(src); a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false;
  a.playbackRate = squirrel ? 1.7 : 1; a.play().catch(() => {}); current = a;
}

// Foto: redueix a 720px JPEG
export function photoDataUrl(file) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 720 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72)); URL.revokeObjectURL(img.src);
    }; img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}
