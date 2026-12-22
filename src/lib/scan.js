// "مسح هامش": بياخد صورة من الكاميرا/المعرض ويظبطها عشان النص يتقري — بيشيل الظل ويسوّي الإضاءة،
// يقوّي الحبر ويحدّ الحروف. شغال بـ JS خالص (من غير native إضافي) على نسخة صغيرة من الصورة.
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode as decodePng, encode as encodePng } from 'fast-png';
import { Platform } from 'react-native';

export const MAX_SIDE = 1280;
const ENHANCE_MAX_SIDE = 1024;

export const SCAN_MODES = {
  orig: { label: 'الأصلية', emoji: '🖼️', hint: 'سريعة ومناسبة للصور والكود والشاشات' },
  scan: { label: 'مستند', emoji: '📄', hint: 'خلفية بيضا نضيفة وحروف واضحة' },
  ink: { label: 'حبر قوي', emoji: '🖋️', hint: 'أبيض وأسود حاد — للكتابة بالقلم والورق الباهت' },
  color: { label: 'ملوّن', emoji: '🎨', hint: 'بيحافظ على الألوان (كود، رسومات)' },
};

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

// ───────── base64 ↔ bytes (من غير atob/Buffer) ─────────
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_LOOKUP = (() => {
  const t = new Uint8Array(128).fill(255);
  for (let i = 0; i < B64.length; i++) t[B64.charCodeAt(i)] = i;
  return t;
})();

export function base64ToBytes(b64) {
  const s = String(b64).replace(/^data:[^,]*,/, '').replace(/[^A-Za-z0-9+/]/g, '');
  const n = s.length;
  const out = new Uint8Array(Math.floor((n * 3) / 4));
  let o = 0;
  for (let i = 0; i < n; i += 4) {
    const a = B64_LOOKUP[s.charCodeAt(i)];
    const b = B64_LOOKUP[s.charCodeAt(i + 1)];
    const c = i + 2 < n ? B64_LOOKUP[s.charCodeAt(i + 2)] : 0;
    const d = i + 3 < n ? B64_LOOKUP[s.charCodeAt(i + 3)] : 0;
    if (o < out.length) out[o++] = (a << 2) | (b >> 4);
    if (o < out.length) out[o++] = ((b & 15) << 4) | (c >> 2);
    if (o < out.length) out[o++] = ((c & 3) << 6) | d;
  }
  return out;
}

export function bytesToBase64(bytes) {
  let out = '';
  const n = bytes.length;
  for (let i = 0; i < n; i += 3) {
    const a = bytes[i];
    const b = i + 1 < n ? bytes[i + 1] : 0;
    const c = i + 2 < n ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)] + (i + 1 < n ? B64[((b & 15) << 2) | (c >> 6)] : '=') + (i + 2 < n ? B64[c & 63] : '=');
  }
  return out;
}

// ───────── المعالجة (دوال نقية — بتتختبر في Node) ─────────

/** خريطة الخلفية: لكل مربع نختار لون "الورقة" (الـ 85% الأفتح) ← نوسّعها ونطرّيها عشان الحروف الكبيرة ماتتحسبش خلفية */
function backgroundGrid(gray, w, h) {
  const B = Math.max(14, Math.round(Math.max(w, h) / 50));
  const gw = Math.ceil(w / B);
  const gh = Math.ceil(h / B);
  const grid = new Float32Array(gw * gh);
  const hist = new Uint16Array(32);
  for (let gy = 0; gy < gh; gy++) {
    const y0 = gy * B;
    const y1 = Math.min(h, y0 + B);
    for (let gx = 0; gx < gw; gx++) {
      const x0 = gx * B;
      const x1 = Math.min(w, x0 + B);
      hist.fill(0);
      for (let y = y0; y < y1; y++) {
        let i = y * w + x0;
        for (let x = x0; x < x1; x++, i++) hist[gray[i] >> 3]++;
      }
      const total = (y1 - y0) * (x1 - x0);
      const target = total * 0.15; // نعدّ من فوق (الأفتح)
      let acc = 0;
      let bin = 31;
      for (; bin > 0; bin--) {
        acc += hist[bin];
        if (acc >= target) break;
      }
      grid[gy * gw + gx] = bin * 8 + 7;
    }
  }
  // dilate 3×3 (max) ثم blur 3×3 مرتين
  const dil = new Float32Array(grid.length);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      let m = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = gy + dy;
        if (yy < 0 || yy >= gh) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = gx + dx;
          if (xx < 0 || xx >= gw) continue;
          const v = grid[yy * gw + xx];
          if (v > m) m = v;
        }
      }
      dil[gy * gw + gx] = m;
    }
  }
  let cur = dil;
  for (let pass = 0; pass < 2; pass++) {
    const nxt = new Float32Array(cur.length);
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        let s = 0;
        let c = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = gy + dy;
          if (yy < 0 || yy >= gh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = gx + dx;
            if (xx < 0 || xx >= gw) continue;
            s += cur[yy * gw + xx];
            c += 1;
          }
        }
        nxt[gy * gw + gx] = s / c;
      }
    }
    cur = nxt;
  }
  return { grid: cur, gw, gh, B };
}

/** معامل الإضاءة (255/bg) لكل بكسل — بيتحسب بـ bilinear على الشبكة */
function gainMap(gray, w, h) {
  const { grid, gw, gh, B } = backgroundGrid(gray, w, h);
  const gain = new Float32Array(w * h);
  const fx = new Float32Array(w);
  const ix = new Int32Array(w);
  for (let x = 0; x < w; x++) {
    const p = Math.min(gw - 1, Math.max(0, (x + 0.5) / B - 0.5));
    const i0 = Math.floor(p);
    ix[x] = Math.min(gw - 2 < 0 ? 0 : gw - 2, i0);
    fx[x] = gw > 1 ? p - ix[x] : 0;
  }
  const maxGy = gh - 2 < 0 ? 0 : gh - 2;
  for (let y = 0; y < h; y++) {
    const p = Math.min(gh - 1, Math.max(0, (y + 0.5) / B - 0.5));
    const iy = Math.min(maxGy, Math.floor(p));
    const fy = gh > 1 ? p - iy : 0;
    const r0 = iy * gw;
    const r1 = (gh > 1 ? iy + 1 : iy) * gw;
    let o = y * w;
    for (let x = 0; x < w; x++, o++) {
      const x0 = ix[x];
      const x1 = gw > 1 ? x0 + 1 : x0;
      const t = fx[x];
      const top = grid[r0 + x0] * (1 - t) + grid[r0 + x1] * t;
      const bot = grid[r1 + x0] * (1 - t) + grid[r1 + x1] * t;
      const bg = top * (1 - fy) + bot * fy;
      gain[o] = 255 / (bg < 50 ? 50 : bg);
    }
  }
  return gain;
}

/** blur 3×3 بسيط (separable) على قناة uint8 */
function blur3(src, w, h) {
  const tmp = new Uint8Array(w * h);
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const r = y * w;
    tmp[r] = (src[r] * 2 + src[r + 1]) / 3;
    for (let x = 1; x < w - 1; x++) tmp[r + x] = (src[r + x - 1] + src[r + x] + src[r + x + 1]) / 3;
    tmp[r + w - 1] = (src[r + w - 2] + src[r + w - 1] * 2) / 3;
  }
  for (let y = 0; y < h; y++) {
    const up = (y > 0 ? y - 1 : 0) * w;
    const dn = (y < h - 1 ? y + 1 : h - 1) * w;
    const r = y * w;
    for (let x = 0; x < w; x++) out[r + x] = (tmp[up + x] + tmp[r + x] + tmp[dn + x]) / 3;
  }
  return out;
}

function percentile(hist, total, p) {
  const target = total * p;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= target) return i;
  }
  return 255;
}

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/**
 * @param {{data: Uint8Array|Uint8ClampedArray, width: number, height: number, channels: number}} img  (1 أو 3 أو 4 قنوات)
 * @param {'scan'|'ink'|'color'} mode
 * @returns {{data: Uint8Array, width: number, height: number, channels: 1|3}}
 */
export function enhancePixels(img, mode = 'scan') {
  const { width: w, height: h, channels: ch } = img;
  const src = img.data;
  const n = w * h;
  const gray = new Uint8Array(n);
  if (ch >= 3) {
    for (let i = 0, j = 0; i < n; i++, j += ch) gray[i] = (src[j] * 77 + src[j + 1] * 150 + src[j + 2] * 29) >> 8;
  } else {
    for (let i = 0; i < n; i++) gray[i] = src[i * ch];
  }
  const gain = gainMap(gray, w, h);

  // 1) تسوية الإضاءة: الورقة تبقى بيضا والحبر يفضل غامق
  const flat = new Uint8Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const v = clamp(gray[i] * gain[i]) | 0;
    flat[i] = v;
    hist[v]++;
  }

  // 2) تباين: نقطة سودا من أغمق ~1% (بحد أقصى)، وكيرف يغمّق الحبر
  const lo = Math.min(percentile(hist, n, 0.01), mode === 'ink' ? 150 : 110);
  // نقطة بيضا: وسيط الصورة (الورقة) تقريباً — كل اللي فوقها يبقى أبيض صافي ويختفي التنقيط
  const wp = Math.max(lo + 60, Math.min(250, percentile(hist, n, 0.5) - 4));
  const curve = new Uint8Array(256);
  for (let v = 0; v < 256; v++) {
    const t = clamp(((v - lo) / (wp - lo)) * 255) / 255;
    if (mode === 'ink') curve[v] = Math.round(smooth((t - 0.38) / 0.44) * 255);
    else curve[v] = Math.round(Math.pow(t, mode === 'color' ? 1.2 : 1.55) * 255);
  }
  const base = new Uint8Array(n);
  for (let i = 0; i < n; i++) base[i] = curve[flat[i]];

  // 3) حدّة (unsharp) للحروف
  const amount = mode === 'ink' ? 0.35 : 0.85;
  const blurred = blur3(base, w, h);

  if (mode === 'color' && ch >= 3) {
    const out = new Uint8Array(n * 3);
    for (let i = 0, j = 0; i < n; i++, j += ch) {
      const g = gain[i];
      const detail = (base[i] - blurred[i]) * amount;
      const k = flat[i] > 0 ? base[i] / flat[i] : 1; // نفس تأثير الكيرف على الألوان
      const r = clamp(src[j] * g * k + detail);
      const gg = clamp(src[j + 1] * g * k + detail);
      const b = clamp(src[j + 2] * g * k + detail);
      out[i * 3] = r;
      out[i * 3 + 1] = gg;
      out[i * 3 + 2] = b;
    }
    return { data: out, width: w, height: h, channels: 3 };
  }
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = clamp(base[i] + (base[i] - blurred[i]) * amount);
  return { data: out, width: w, height: h, channels: 1 };
}

// ───────── الإدخال/الإخراج (native + web) ─────────

let last = null; // كاش لآخر صورة اتفكّت عشان تبديل الأوضاع يبقى سريع

async function nextTick() {
  await new Promise((r) => setTimeout(r, 0));
}

const stripDataPrefix = (b64) => String(b64 || '').replace(/^data:[^,]*,/, '').trim();

/** يجهّز الصورة بسرعة كـ JPEG خفيف (ممتاز للرفع لـ Gemini بدون تجميد أو حجم ضخم) */
export async function loadImage(uri, { rotate = 0, fallbackBase64 = '', fallbackMime = 'image/jpeg' } = {}) {
  try {
    const ctx = ImageManipulator.manipulate(uri, { maxWidth: MAX_SIDE, maxHeight: MAX_SIDE });
    if (rotate) ctx.rotate(rotate);
    let ref = await ctx.renderAsync();
    if (Math.max(ref.width, ref.height) > MAX_SIDE) {
      const ctx2 = ImageManipulator.manipulate(ref);
      ctx2.resize(ref.width >= ref.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
      ref = await ctx2.renderAsync();
    }
    const saved = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.82, base64: true });
    if (saved?.base64) {
      return { uri: saved.uri, base64: stripDataPrefix(saved.base64), mime: 'image/jpeg', width: saved.width, height: saved.height };
    }
  } catch (e) {
    console.warn('loadImage manipulate failed, using fallback:', e?.message);
  }
  const cleanFallback = stripDataPrefix(fallbackBase64);
  if (cleanFallback) {
    return { uri, base64: cleanFallback, mime: fallbackMime || 'image/jpeg', width: 0, height: 0 };
  }
  // آخر حل على الموبايل: نقرأ الملف مباشرة كـ base64
  if (Platform.OS !== 'web') {
    const f = new File(uri);
    const b64 = stripDataPrefix(await f.base64());
    if (b64) return { uri, base64: b64, mime: fallbackMime || 'image/jpeg', width: 0, height: 0 };
  }
  throw new Error('مقدرتش أقرأ الصورة');
}

async function loadPngBytes(uri, rotate = 0) {
  const ctx = ImageManipulator.manipulate(uri, { maxWidth: ENHANCE_MAX_SIDE, maxHeight: ENHANCE_MAX_SIDE });
  if (rotate) ctx.rotate(rotate);
  let ref = await ctx.renderAsync();
  if (Math.max(ref.width, ref.height) > ENHANCE_MAX_SIDE) {
    const ctx2 = ImageManipulator.manipulate(ref);
    ctx2.resize(ref.width >= ref.height ? { width: ENHANCE_MAX_SIDE } : { height: ENHANCE_MAX_SIDE });
    ref = await ctx2.renderAsync();
  }
  const saved = await ref.saveAsync({ format: SaveFormat.PNG, base64: true });
  return base64ToBytes(saved.base64);
}

async function writeCache(bytes, name) {
  const dataUri = `data:image/png;base64,${bytesToBase64(bytes)}`;
  if (Platform.OS === 'web') return dataUri;
  try {
    const file = new File(Paths.cache, name);
    try { if (file.exists) file.delete(); } catch { /* ignore */ }
    file.create();
    file.write(bytes);
    return file.uri;
  } catch {
    return dataUri;
  }
}

/** يطبّق وضع التحسين على صورة محمّلة. بيرجّع { uri, base64, mime, width, height, mode, ms } */
export async function enhanceImage(base, mode = 'orig') {
  const t0 = Date.now();
  if (mode === 'orig' || !SCAN_MODES[mode]) {
    return { uri: base.uri, base64: base.base64, mime: base.mime || 'image/jpeg', width: base.width, height: base.height, mode: 'orig', ms: 0 };
  }
  const cacheKey = base.uri;
  if (!last || last.key !== cacheKey) {
    await nextTick();
    const pngBytes = await loadPngBytes(base.uri, 0);
    const png = decodePng(pngBytes);
    last = { key: cacheKey, png };
  }
  const { png } = last;
  await nextTick();
  const out = enhancePixels({ data: png.data, width: png.width, height: png.height, channels: png.channels }, mode);
  await nextTick();
  const bytes = encodePng({ width: out.width, height: out.height, data: out.data, channels: out.channels, depth: 8 }, { zlib: { level: out.channels === 1 ? 6 : 3 } });
  const uri = await writeCache(bytes, `hamesh-scan-${Date.now()}-${mode}.png`);
  return { uri, base64: bytesToBase64(bytes), mime: 'image/png', width: out.width, height: out.height, mode, ms: Date.now() - t0 };
}

export function clearScanCache() {
  last = null;
}
