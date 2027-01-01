'use strict';

const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {chromium} = require('playwright-core');

async function check(browser) {
  const page = await browser.newPage({baseURL: process.env.BASE_URL, locale: 'en-US', reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => { console.error(error); errors.push(error.message); });
  await page.goto('test.html');
  const result = page.locator('pre');
  await page.waitForFunction(() => !document.querySelector('pre').textContent.startsWith('Đang'), null, {timeout: 120000});
  assert.match(await result.textContent(), /^Đạt:/);
  console.log(await result.textContent());

  await page.goto('index.html');
  const save = page.locator('#save');
  const text = page.locator('#text');
  const font = page.locator('#captionFont');
  async function ready() {
    await page.locator('#save:enabled').waitFor();
    assert.equal(await page.locator('#qr').isVisible(), true);
  }
  async function invalidated() {
    assert.equal(await save.isDisabled(), true);
    assert.equal(await page.locator('#qr').evaluate(el => getComputedStyle(el).visibility), 'hidden');
  }
  async function download(expected, resized = false) {
    await ready();
    const [file] = await Promise.all([page.waitForEvent('download'), save.click()]);
    const png = await page.evaluate(async resized => {
      const blob = await (await fetch(downloadURL)).blob();
      const info = {url: downloadURL, type: blob.type, text: await readQRImage(blob)};
      if (resized) {
        const bitmap = await createImageBitmap(blob);
        info.size = [bitmap.width, bitmap.height];
        const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();
        const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
        // Solid blue ink at 125% contrast, not the previous render's black.
        info.blue = pixels.some((r, i) => i % 4 === 0 && r === 14 && pixels[i+1] === 29 && pixels[i+2] === 85);
      }
      return info;
    }, resized);
    assert.match(png.url, /^blob:/);
    assert.equal(file.url(), png.url);
    assert.equal(png.type, 'image/png');
    assert.equal(png.text, expected);
    if (resized) {
      assert.deepEqual(png.size, [1024, 1024]);
      assert.ok(png.blue, 'Downloaded PNG did not use the final ink and contrast');
    }
    return readFile(await file.path());
  }

  await ready();
  await page.check('#mode input[value=text]');
  await invalidated();
  const payload = 'Mực Mèo\nXin chào!';
  await text.fill(payload);
  await page.fill('#caption', 'Mèo Mướp');
  await page.click('#create');
  await ready();
  assert.equal(await page.locator('#doodle').isVisible(), false);
  assert.equal(await page.locator('#qr').evaluate(el => getComputedStyle(el).opacity), '1');
  const original = await download(payload);
  const oldURL = await page.evaluate(() => downloadURL);
  await font.selectOption('Mali');
  assert.ok(!original.equals(await download(payload)), 'Changing caption font did not change the PNG');
  assert.ok(await page.evaluate(async url => {
    try { await fetch(url); return false; } catch { return true; }
  }, oldURL), 'Previous PNG URL still accessible');
  for (const lang of ['vi', 'en', 'vi']) {
    await page.click(`#language button[lang=${lang}]`);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(await font.inputValue(), 'Mali');
  }
  await page.click('#zoom');
  await page.locator('dialog#viewer[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog#viewer').waitFor({state: 'hidden'});

  await text.fill('x'.repeat(1274));
  await invalidated();
  assert.ok(!(await page.locator('#qr').getAttribute('aria-label')).includes('Xin chào'));
  assert.equal(await page.locator('#zoom').isDisabled(), true);
  await page.click('#create');
  await page.locator('#error[data-message=tooLong]').waitFor();
  await invalidated();
  await text.fill('x'.repeat(1273));
  await page.click('#create');
  await ready();
  for (const width of [320, 1365]) {
    await page.setViewportSize({width, height: 900});
    await page.waitForFunction(async () => {
      const side = Math.round(qr.getBoundingClientRect().width);
      const matches = w => {
        const proof = new OffscreenCanvas(w, w).getContext('2d');
        proof.imageSmoothingQuality = 'high';
        proof.drawImage(qr, 0, 0, w, w);
        return jsQR(proof.getImageData(0, 0, w, w).data, w, w)?.data === 'x'.repeat(1273);
      };
      const expected = !matches(side) ? 'previewSmall' : !matches(256) ? 'thumbnailSmall' : 'compactOK';
      return previewWidth === side && statusLine.dataset.message === expected;
    });
    await ready();
  }

  await page.check('#mode input[value=image]');
  await invalidated();
  await page.setInputFiles('#image', {name: 'import.png', mimeType: 'image/png', buffer: original});
  await ready();
  // One input burst, without letting a pending render settle between changes.
  await page.evaluate(() => {
    document.querySelector('#inks input[value="#1c3aa9"]').click();
    const contrast = document.querySelector('#contrast');
    contrast.value = '125';
    contrast.dispatchEvent(new Event('input', {bubbles: true}));
    const size = document.querySelector('#size');
    size.value = '1024';
    size.dispatchEvent(new Event('change', {bubbles: true}));
  });
  await download(payload, true);

  await page.reload();
  await ready();
  assert.equal(await page.locator('html').getAttribute('lang'), 'vi');
  await page.check('#mode input[value=text]');
  await page.evaluate(() => {
    navigator.clipboard.readText = () => new Promise(resolve => { window.finishPaste = resolve; });
  });
  await page.click('#paste');
  await text.fill(payload);
  await page.evaluate(() => window.finishPaste('stale clipboard'));
  assert.equal(await text.inputValue(), payload);
  await page.evaluate(() => {
    navigator.clipboard.readText = async () => { throw new DOMException('Denied', 'NotAllowedError'); };
  });
  await page.click('#paste');
  await page.locator('#error[data-message=paste]').waitFor();
  assert.equal(await text.inputValue(), payload);

  await page.evaluate(() => {
    document.fonts.load = async () => {
      delete document.fonts.load;
      throw new DOMException('Font unavailable', 'NetworkError');
    };
  });
  await page.click('#create');
  await page.locator('#status[data-message=renderError]').waitFor();
  await invalidated();
  await page.click('#create');
  await download(payload);
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function () {
      HTMLImageElement.prototype.decode = decode;
      throw new DOMException('Invalid PNG', 'EncodingError');
    };
  });
  await page.click('#shuffle');
  await page.locator('#status[data-message=renderError]').waitFor();
  await invalidated();
  await page.click('#shuffle');
  await download(payload);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  try {
    await check(browser);
    console.log('Chromium UI and PNG checks passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
