'use strict';

const urlInput = document.querySelector('#url');
const textInput = document.querySelector('#text');
const imageInput = document.querySelector('#image');
const filename = document.querySelector('#filename');
const imageSource = document.querySelector('.image-source');
let imageFile;
const mode = document.querySelector('#mode');
let input = urlInput;
const caption = document.querySelector('#caption');
const captionFont = document.querySelector('#captionFont');
const count = document.querySelector('#count');
const error = document.querySelector('#error');
const qr = document.querySelector('#qr');
const doodle = document.querySelector('#doodle');
let frame, inView;
const zoom = document.querySelector('#zoom');
const viewer = document.querySelector('#viewer');
const enlarged = viewer.querySelector('img');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const inks = document.querySelector('#inks');
const customInk = document.querySelector('#customInk');
const contrast = document.querySelector('#contrast');
const contrastValue = document.querySelector('#contrastValue');
const size = document.querySelector('#size');
let contrastTimer, downloadURL;
for (const swatch of inks.querySelectorAll('[type=radio]')) swatch.style.setProperty('--swatch', swatch.value);
const statusLine = document.querySelector('#status');
const save = document.querySelector('#save');
const shuffle = document.querySelector('#shuffle');
const help = document.querySelector('dialog');
urlInput.defaultValue = 'https://meowsmp.net';
caption.defaultValue = 'Ghé qua website của tui coi nha ^^';
let current = '';
let artwork = null;
let revision = 0;
let previewWidth = 0, thumbnailOK = false;

const language = document.querySelector('#language');
const labels = document.querySelectorAll('[data-en]');
for (const el of labels) el.dataset.vi = el.textContent;
const messages = {
  pasteImage: ['Hãy dán ảnh bằng Ctrl+V hoặc ⌘V, hoặc chọn ảnh trên máy.', 'Paste with Ctrl+V or ⌘V, or choose an image from your device.'],
  noImage: ['Bộ nhớ tạm không có ảnh. Hãy sao chép ảnh QR trước.', 'No image on the clipboard. Copy a QR image first.'],
  adjust: ['Chưa quét được. Tăng độ tương phản, chọn mực đậm hơn hoặc dùng kích thước gốc.', 'Couldn’t scan this PNG. Increase contrast, choose darker ink or use the original size.'],
  chooseImage: ['Chọn ảnh chứa một mã QR để vẽ lại.', 'Choose an image with one QR code to redraw it.'],
  readingImage: ['Đang đọc mã QR trong ảnh…', 'Reading the QR code…'],
  invalidImage: ['Không mở được ảnh. Hãy thử ảnh PNG hoặc JPEG.', 'Couldn’t open this image. Try a PNG or JPEG.'],
  imageLimit: ['Ảnh vượt 15 MiB hoặc 50 triệu điểm ảnh. Hãy cắt quanh mã QR.', 'Image exceeds 15 MiB or 50 megapixels. Crop it around the QR code.'],
  encoding: ['Không thể giữ nguyên nội dung mã này. Hãy chọn mã QR dùng UTF-8.', 'Unsupported QR encoding. Choose a QR code with UTF-8 text.'],
  renderError: ['Không tạo được ảnh. Hãy thử lại hoặc đổi kiểu chữ.', 'Could not create the image. Try again or change the font.'],
  noQR: ['Không đọc được mã QR. Thử cắt ảnh quanh mã và giữ viền trắng.', 'Couldn’t read the QR code. Crop around it and keep the white border.'],
  imageOK: ['Đã quét thử, nội dung khớp với mã gốc.', 'Verified: the new code matches the original.'],
  update: ['Chọn “Tạo mã QR” để cập nhật hình.', 'Select “Create QR code” to update the drawing.'],
  empty: ['Nhập nội dung để tạo mã mới.', 'Enter a link or text to create a QR code.'],
  tooLong: ['Nội dung quá dài ({bytes}/1273 byte UTF-8).', 'Content too long ({bytes}/1273 UTF-8 bytes).'],
  missingText: ['Nhập văn bản để tạo mã QR.', 'Enter text to create a QR code.'],
  invalidLink: ['Nhập địa chỉ web hợp lệ, ví dụ: https://example.com', 'Enter a valid web address, such as https://example.com.'],
  drawing: ['Mèo đang vẽ…', 'Drawing your QR code…'],
  retry: ['Chưa quét được. Hãy đổi mẫu hoặc rút gọn nội dung.', 'Couldn’t scan the code. Shuffle or shorten the content.'],
  darker: ['Chưa quét được. Hãy chọn màu mực đậm hơn hoặc đổi mẫu.', 'Couldn’t scan the code. Choose darker ink or shuffle.'],
  previewSmall: ['PNG quét đúng. Bản xem trước khó quét, chạm vào mã để phóng to.', 'PNG verified. The preview is hard to scan. Tap the code to enlarge it.'],
  thumbnailSmall: ['PNG và bản xem trước quét đúng. Tránh thu nhỏ mã xuống 256 px.', 'PNG and preview verified. Avoid shrinking the code to 256 px.'],
  compactOK: ['Đã quét đúng mã dài. Chạm vào mã để phóng to.', 'Dense QR verified. Tap the code to enlarge it.'],
  textOK: ['Đã quét thử, đúng văn bản.', 'Verified: the scanned text matches.'],
  linkOK: ['Đã quét thử, đúng liên kết.', 'Verified: the scanned link matches.'],
  paste: ['Hãy nhấn Ctrl+V hoặc chạm giữ ô nhập rồi chọn Dán.', 'Press Ctrl+V or touch and hold the field, then select Paste.']
};
let english = false;
let qrDescription = '';
function showMessage(el, key, bytes = '') {
  el.dataset.message = key;
  el.dataset.bytes = bytes;
  el.textContent = key ? messages[key][english ? 1 : 0].replace('{bytes}', bytes) : '';
  if (el === statusLine) document.querySelector('#placeholder').textContent = key === 'drawing' || key === 'readingImage' ? el.textContent : '';
}

function describeQR() {
  qr.ariaLabel = qrDescription ? (english ? 'QR code for ' : 'Mã QR cho ') + qrDescription
    : english ? 'Sample QR code' : 'Mã QR mẫu';
}

function setLanguage(lang) {
  english = lang === 'en';
  updateFilename();
  document.documentElement.lang = lang;
  document.title = english ? 'Mực Mèo — Hand-drawn cat QR codes' : 'Mực Mèo — Tạo mã QR mèo vẽ tay';
  for (const el of labels) el.textContent = el.dataset[lang];
  for (const button of language.children) button.setAttribute('aria-pressed', button.lang === lang);
  for (const list of help.querySelectorAll('ol')) list.hidden = list.lang !== lang;
  language.ariaLabel = english ? 'Language' : 'Ngôn ngữ';
  document.querySelector('#help').ariaLabel = document.querySelector('#help span').textContent;
  help.querySelector('.close').ariaLabel = viewer.querySelector('.close').ariaLabel = english ? 'Close' : 'Đóng';
  zoom.title = zoom.ariaLabel = english ? 'Enlarge QR code' : 'Phóng to mã QR';
  viewer.ariaLabel = english ? 'Enlarged QR code' : 'Mã QR phóng to';
  mode.ariaLabel = english ? 'QR code content' : 'Nội dung khi quét mã';
  urlInput.ariaLabel = english ? 'Your link' : 'Liên kết của bạn';
  urlInput.placeholder = english ? 'Paste your link here' : 'Dán liên kết của bạn vào đây';
  textInput.ariaLabel = english ? 'Text to encode' : 'Văn bản khi quét mã';
  textInput.placeholder = english ? 'Enter text, including line breaks' : 'Nhập văn bản, có thể xuống dòng';
  caption.ariaLabel = english ? 'Caption on the image (optional)' : 'Chữ trên mã QR (không bắt buộc)';
  caption.placeholder = english ? 'Caption on the image (optional)' : 'Lời nhắn trên mã (tùy chọn)';
  const paste = document.querySelector('#paste');
  paste.title = paste.ariaLabel = english ? 'Paste from clipboard' : 'Dán từ bộ nhớ tạm';
  const colors = english ? ['Black', 'Blue', 'Red', 'Green', 'Purple', 'Brown', 'Custom ink color']
    : ['Đen', 'Xanh dương', 'Đỏ', 'Xanh lá', 'Tím', 'Nâu đất', 'Chọn màu mực tùy chỉnh'];
  inks.querySelectorAll('input').forEach((field, i) => {
    field.ariaLabel = colors[i];
    field.parentElement.title = colors[i] + (field === customInk ? `: ${field.value}` : '');
  });
  document.querySelector('.result').ariaLabel = english ? 'Your QR code' : 'Mã QR của bạn';
  document.querySelector('footer').firstChild.data = english ? 'Created by ' : 'Tác giả: ';
  document.querySelector('footer a').ariaLabel = english ? 'MeowIce on GitHub (opens in a new tab)' : 'MeowIce trên GitHub (mở tab mới)';
  describeQR();
  for (const el of [statusLine, error]) showMessage(el, el.dataset.message || '', el.dataset.bytes);
}

function preferredLanguage() {
  try {
    const saved = localStorage.getItem('muc-meo.language');
    if (saved === 'vi' || saved === 'en') return saved;
  } catch { /* Local files may not have storage access. */ }
  for (const locale of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const lang = locale.split('-')[0].toLowerCase();
    if (lang === 'vi' || lang === 'en') return lang;
  }
  return 'en';
}
setLanguage(preferredLanguage());
language.onclick = event => {
  const button = event.target.closest('button');
  if (!button || button.lang === document.documentElement.lang) return;
  setLanguage(button.lang);
  try {
    localStorage.setItem('muc-meo.language', button.lang);
  } catch { /* Keep the current language for this page. */ }
};

function getLink(text) {
  const raw = text.trim();
  if (!raw || /[\s\\]/.test(raw)) return null;
  const link = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
  let parsed;
  try {
    parsed = new URL(link);
  } catch {
    return null;
  }
  if (!parsed.hostname.includes('.') || parsed.username || parsed.password || !/^https?:\/\/[^/?#]+/i.test(link)) return null;
  return link;
}

function stopDrawing() {
  inView?.disconnect();
  inView = null;
  cancelAnimationFrame(frame);
  doodle.hidden = true;
  qr.style.opacity = '';
}

// The animation covers the verified QR; downloads always use the complete canvas.
function animateDrawing({figures, lettering, n}, color) {
  const step = qr.width / (n + 8);
  doodle.hidden = false;
  doodle.width = doodle.height = Math.min(qr.width, Math.ceil(qr.clientWidth * 2));
  const ctx = doodle.getContext('2d');
  const scale = doodle.width / (n + 8);
  ctx.scale(scale, scale);
  ctx.translate(4, 4);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = ctx.lineJoin = 'round';
  const corners = [[0, 0], [n - 7, 0], [0, n - 7]];
  const start = performance.now();
  function draw(now) {
    const elapsed = Math.max(0, now - start) * 1450 / 2300;
    if (elapsed >= 1450) return stopDrawing();
    ctx.clearRect(-4, -4, n + 8, n + 8);
    ctx.lineWidth = 1;
    ctx.setLineDash([Math.min(26, elapsed / 10), 30]);
    for (const [x, y] of corners) {
      ctx.beginPath();
      ctx.roundRect(x + .5, y + .5, 6, 6, .75);
      ctx.stroke();
      const side = Math.min(3, Math.max(0, elapsed - 170) / 40);
      ctx.fillRect(x + 3.5 - side / 2, y + 3.5 - side / 2, side, side);
    }
    ctx.setLineDash([]);
    for (const [i, f] of figures.entries()) {
      const t = (elapsed - 90 - 740 * i / figures.length) / 410;
      if (t <= 0) break;
      stamp(ctx, f.name, f.x, f.y, f.w * 1.84, f.angle, Math.min(1, t));
    }
    for (const [i, line] of lettering.entries()) {
      const t = (elapsed - 280) / 920 * lettering.length - i;
      if (t <= 0) break;
      const x = line.x - line.w, y = line.y - line.h;
      const w = line.w * 2 * Math.min(1, t), h = line.h * 2;
      ctx.drawImage(qr, (4 + x) * step, (4 + y) * step, w * step, h * step, x, y, w, h);
    }
    doodle.style.opacity = Math.min(1, (1450 - elapsed) / 220);
    frame = requestAnimationFrame(draw);
  }
  draw(start);
}

function clearOutput() {
  revision++;
  clearTimeout(contrastTimer);
  stopDrawing();
  if (viewer.open) viewer.close();
  enlarged.removeAttribute('src');
  if (downloadURL) URL.revokeObjectURL(downloadURL);
  downloadURL = null;
  qr.style.visibility = 'hidden';
  qr.width = qr.height = 1;
  qrDescription = '';
  describeQR();
  save.disabled = shuffle.disabled = zoom.disabled = true;
  statusLine.classList.remove('ok');
}

function invalidate() {
  clearOutput();
  artwork = null;
  current = '';
  count.textContent = `${caption.value.length}/48`;
  showMessage(error, '');
  input.removeAttribute('aria-invalid');
  const hasInput = input === imageInput ? imageFile : input.value.trim();
  showMessage(statusLine, hasInput ? 'update' : input === imageInput ? 'chooseImage' : 'empty');
}

function selectedInk() {
  const color = inks.querySelector(':checked')?.value ?? customInk.value;
  return contrastInk(color, contrast.valueAsNumber);
}

function previewMatches(source, width, payload) {
  const proof = document.createElement('canvas');
  proof.width = proof.height = width;
  const ctx = proof.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, width);
  return scanPixels(ctx.getImageData(0, 0, width, width)).then(code => code?.data === payload);
}

function previewStatus(ok) {
  statusLine.classList.toggle('ok', ok && thumbnailOK);
  showMessage(statusLine, !ok ? 'previewSmall' : !thumbnailOK ? 'thumbnailSmall' : artwork.layout.compactSide ? 'compactOK'
    : input === imageInput ? 'imageOK' : input === textInput ? 'textOK' : 'linkOK');
}

const displayWidth = () => Math.max(1, Math.round(qr.getBoundingClientRect().width));
new ResizeObserver(async () => {
  const width = displayWidth();
  if (!downloadURL || width === previewWidth) return;
  const request = revision;
  previewWidth = width;
  const ok = width === 256 ? thumbnailOK : await previewMatches(qr, width, current).catch(() => false);
  if (request === revision && width === previewWidth) previewStatus(ok);
}).observe(qr);

async function render(payload, previous, request) {
  const font = penFonts[captionFont.value];
  const message = caption.value.trim();
  const cancelled = () => request !== revision;
  if (message) await document.fonts.load(font, 'Mèo Mướp');
  if (cancelled()) return;
  const color = selectedInk();
  const width = Number(size.value);
  const seeds = crypto.getRandomValues(new Uint32Array(3));
  const tinted = color === ink ? null : document.createElement('canvas');
  let source;
  for (const seed of previous ? [previous.seed, ...seeds] : seeds) {
    let compact = false;
    // Only compact layouts can reduce the cat without changing the stroke width.
    for (const minimum of [0, .22, .29]) {
      if (minimum === .22 && !compact) continue;
      const reuse = !minimum && seed === previous?.seed && font === previous.font;
      const base = reuse ? previous.base : (source ??= document.createElement('canvas'));
      const layout = reuse ? previous.layout : await drawQR(base, payload, seed, message, minimum, font, cancelled);
      if (cancelled()) return;
      if (!layout) break;
      compact = !!layout.compactSide;
      if (tinted) paintInk(base, tinted, color);
      const output = !layout.compactSide && !tinted && !width ? base : await sizeQR(tinted ?? base, width, payload);
      if (cancelled()) return;
      if (output) return {output, color, art: {seed, font, layout, base}};
      if (!inks.querySelector(':checked') && !width) return;
    }
  }
}

async function generate(payload, previous = null) {
  invalidate();
  const bytes = payload ? new TextEncoder().encode(payload).length : 0;
  if (!payload || (input === textInput && !payload.trim()) || bytes > 1273) {
    showMessage(error, bytes > 1273 ? 'tooLong' : input === textInput ? 'missingText' : 'invalidLink', bytes);
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  const request = revision;
  artwork = previous;
  current = payload;
  showMessage(statusLine, 'drawing');
  let url;
  try {
    const result = await render(payload, previous, request);
    if (request !== revision) return;
    if (!result) {
      const adjusted = size.value !== '0' || contrast.value !== '100';
      showMessage(statusLine, adjusted ? 'adjust' : inks.querySelector(':checked') ? 'retry' : 'darker');
      shuffle.disabled = false;
      return;
    }
    const {output, color, art} = result;
    const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (request !== revision) return;
    if (!blob) throw new Error('PNG encoding failed');
    const png = new Image();
    png.src = url = URL.createObjectURL(blob);
    await png.decode();
    if (request !== revision) return;
    const smallOK = await previewMatches(png, 256, payload);
    if (request !== revision) return;
    let width, ok;
    do {
      width = displayWidth();
      ok = width === 256 ? smallOK : await previewMatches(png, width, payload);
      if (request !== revision) return;
    } while (width !== displayWidth());

    qr.width = qr.height = output.width;
    qr.getContext('2d').drawImage(png, 0, 0);
    qrDescription = payload + (caption.value.trim() ? ' — ' + caption.value.trim() : '');
    describeQR();
    downloadURL = url;
    artwork = art;
    thumbnailOK = smallOK;
    previewWidth = width;
    qr.style.visibility = 'visible';
    save.disabled = shuffle.disabled = zoom.disabled = false;
    previewStatus(ok);
    if (!previous && !art.layout.compactSide && !reducedMotion.matches) {
      const threshold = Math.min(.65, innerHeight * .8 / qr.clientHeight);
      inView = new IntersectionObserver((entries, observer) => {
        if (observer !== inView || entries.at(-1).intersectionRatio < threshold) return;
        stopDrawing();
        animateDrawing(art.layout, color);
      }, {threshold});
      inView.observe(qr);
    }
  } catch {
    if (request !== revision) return;
    clearOutput();
    shuffle.disabled = false;
    showMessage(statusLine, 'renderError');
  } finally {
    if (url && url !== downloadURL) URL.revokeObjectURL(url);
  }
}

function selectMode() {
  input = document.getElementById(mode.querySelector(':checked').value);
  for (const field of [urlInput, textInput, imageInput]) field.hidden = field.disabled = field !== input;
  urlInput.parentElement.hidden = input === imageInput;
  imageSource.hidden = input !== imageInput;
  invalidate();
}
mode.onchange = selectMode;
function applyCaptionFont() {
  const font = penFonts[captionFont.value];
  caption.style.fontFamily = `"${captionFont.value}"`;
  caption.style.fontWeight = font.match(/^(\d+)/)[1];
}
captionFont.onchange = () => {
  applyCaptionFont();
  if (current) generate(current, artwork);
};
applyCaptionFont();
for (const field of [urlInput, textInput, caption]) field.addEventListener('input', invalidate);
async function createQR() {
  if (input !== imageInput) return generate(input === textInput ? input.value : getLink(input.value));
  invalidate();
  const file = imageFile;
  if (!file) {
    imageInput.focus();
    imageInput.click();
    return;
  }
  const request = revision;
  showMessage(statusLine, 'readingImage');
  let payload;
  try {
    payload = await readQRImage(file);
  } catch (err) {
    if (request !== revision) return;
    imageInput.setAttribute('aria-invalid', 'true');
    showMessage(statusLine, 'chooseImage');
    showMessage(error, err.name === 'QuotaExceededError' ? 'imageLimit' : err.name === 'NotSupportedError' ? 'encoding' : 'invalidImage');
    return;
  }
  if (request !== revision) return;
  if (!payload) {
    imageInput.setAttribute('aria-invalid', 'true');
    showMessage(statusLine, 'chooseImage');
    showMessage(error, 'noQR');
    return;
  }
  return generate(payload);
}
function updateFilename() {
  filename.textContent = imageFile ? imageFile.name || (english ? 'Pasted image' : 'Ảnh đã dán') : '';
}
function useImage(file) {
  imageFile = file;
  imageInput.value = '';
  updateFilename();
  if (input !== imageInput) {
    mode.querySelector('[value=image]').checked = true;
    selectMode();
  }
  if (file) createQR();
  else invalidate();
}
imageInput.onchange = () => useImage(imageInput.files[0]);

document.addEventListener('paste', event => {
  if (help.open) return;
  const image = Array.from(event.clipboardData.files).find(file => file.type.startsWith('image/'));
  if (!image) return;
  event.preventDefault();
  useImage(image);
});
document.querySelector('#pasteImage').onclick = async () => {
  const request = revision;
  try {
    const items = await navigator.clipboard.read();
    if (request !== revision) return;
    for (const item of items) {
      const type = item.types.find(t => t.startsWith('image/'));
      if (!type) continue;
      const image = await item.getType(type);
      if (request !== revision) return;
      useImage(image);
      return;
    }
    showMessage(error, 'noImage');
  } catch {
    if (request === revision) showMessage(error, 'pasteImage');
  }
};
document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  createQR();
});
shuffle.onclick = () => generate(current);
inks.onchange = event => {
  if (event.target === customInk) {
    const preset = inks.querySelector(':checked');
    if (preset) preset.checked = false;
    customInk.parentElement.title = `${customInk.ariaLabel}: ${customInk.value}`;
  }
  if (current) generate(current, artwork);
};
size.onchange = () => {
  if (current) generate(current, artwork);
};
contrast.oninput = () => {
  contrastValue.value = contrast.value + '%';
  if (!current) return;
  clearOutput();
  showMessage(statusLine, 'drawing');
  contrastTimer = setTimeout(() => generate(current, artwork), 160);
};
reducedMotion.onchange = () => { if (reducedMotion.matches) stopDrawing(); };
zoom.onclick = () => {
  stopDrawing();
  enlarged.src = downloadURL;
  viewer.showModal();
};
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
save.onclick = () => {
  const download = document.createElement('a');
  download.href = downloadURL;
  download.download = 'muc-meo.png';
  download.click();
};
document.querySelector('#paste').onclick = async () => {
  input.focus();
  const request = revision;
  try {
    const pasted = await navigator.clipboard.readText();
    if (request !== revision) return;
    input.value = pasted;
    invalidate();
  } catch {
    if (request === revision) showMessage(error, 'paste');
  }
};
document.querySelector('#help').onclick = () => help.showModal();
document.querySelector('.close').onclick = () => help.close();
selectMode();
createQR();
