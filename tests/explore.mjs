import { readFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = process.env.SITE_URL
  ? null
  : await preview({ base: '/christmas-crystal-globe/', preview: { host: '127.0.0.1', port: 4179 } })
const url = process.env.SITE_URL ?? server.resolvedUrls.local[0]
const safari = process.env.ENGINE === 'webkit'
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({ args: ['--enable-gpu', '--use-angle=metal', '--enable-unsafe-swiftshader'] })
const names = ['打开木门', '圣诞树', '星光树', '雪人', '拆礼物', '星光池塘']
async function exercise(phone) {
  const p = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1320, height: 800 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: process.env.NORMAL ? 'no-preference' : 'reduce',
  })
  const errors = []
  const requested = []
  const screenshot = async (name) => {
    if (process.env.SHOTS)
      await p.screenshot({
        path:
          process.env.SHOTS +
          '/' +
          (safari ? 'webkit' : 'chrome') +
          (phone ? '-phone-' : '-desktop-') +
          name +
          '.jpg',
        quality: 90,
      })
  }
  p.on('request', (r) => requested.push(new URL(r.url()).pathname.split('/').at(-1)))
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url() + ' ' + r.status())
  })
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (dest, ...params) {
      if (dest === this.context.destination && !window.analyser) {
        const analyser = (window.analyser = this.context.createAnalyser())
        analyser.fftSize = 4096
        connect.call(this, analyser)
      }
      return connect.call(this, dest, ...params)
    }
    window.peak = () => {
      if (!window.analyser) return 0
      const samples = new Float32Array(4096)
      window.analyser.getFloatTimeDomainData(samples)
      return Math.max(...samples.map(Math.abs))
    }
  })
  const state = (mode) => p.waitForSelector('[data-mode="' + mode + '"]', { timeout: 55000 })
  const tap = async (x, y) => (phone ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
  const check = async (n) => {
    await state('inside')
    assert.equal(await p.textContent('#view'), n)
  }
  try {
    await p.goto(url)
    await state('outside')
    const locked = await p.locator('#door-config').count()
    if (process.env.SITE_URL) assert.ok(locked, 'Live page has no password entrance')
    if (process.env.EXPECT_REVISION)
      assert.equal(
        await p.locator('meta[name=revision]').getAttribute('content'),
        process.env.EXPECT_REVISION,
      )
    if (locked) assert.ok(!requested.some((x) => ['keepsake.json', 'lodge.glb.gz', 'hearth.mp3'].includes(x)))
    await screenshot('globe')
    assert.equal(await p.evaluate(() => window.peak()), 0)
    await tap(...(phone ? [195, 415] : [660, 390]))
    await check('雪国全景')
    await p.waitForFunction(() => window.peak() > 0.002)
    if (locked) await p.waitForFunction(() => document.querySelector('#family-track').currentTime > 0.1)
    await screenshot('village')
    await p.click('#sound')
    await p.waitForFunction(() => window.peak() < 0.0001)
    await p.locator('#volume').focus()
    await p.locator('#volume').press('ArrowRight')
    await p.waitForFunction(() => window.peak() > 0.002)
    console.log('audio ok')
    const points = phone
      ? [
          [106, 400],
          [253, 377],
          [310, 384],
          [60, 488],
          [254, 503],
          [316, 563],
        ]
      : [
          [490, 346],
          [796, 279],
          [959, 329],
          [386, 612],
          [848, 582],
          [1016, 703],
        ]
    for (const [i, [x, y]] of points.entries()) {
      await tap(x, y)
      await check(names[i])
      console.log(phone ? 'phone' : 'desktop', names[i])
      if (i === 0) {
        await tap(...(phone ? [177, 466] : [638, 480]))
        if (locked) {
          const pin = process.env.DOOR_CODE || readFileSync('private/door.pin', 'utf8').trim()
          await p.waitForSelector('#cabin-door[open]')
          await screenshot('door')
          await p.fill('#door-code', pin === '1111' ? '2222' : '1111')
          await p.click('.unlock')
          await p.waitForSelector('#door-code[aria-invalid=true]')
          assert.match(await p.textContent('#door-status'), /密码不对/)
          assert.equal(await p.getAttribute('body', 'data-scene'), '1')
          await p.click('.leave')
          await p.click('#view')
          await p.fill('#door-code', pin)
          await p.click('.unlock')
          await p.waitForSelector('[data-scene="6"]', { timeout: 25000 })
          await p.waitForFunction(
            () =>
              document.querySelector('#cabin-track').currentTime > 0.1 &&
              document.querySelector('#family-track').paused,
          )
          console.log('door, cabin audio and photo decode ok')
          await screenshot('room')
        }
        await check('小屋全景')
        const sights = phone
          ? [
              [185, 443, '壁炉'],
              [276, 475, '小花生的摇篮'],
              [33, 405, '窗外的雪'],
              [247, 391, '炉边的树'],
              [338, 455, '纪念相框'],
            ]
          : [
              [621, 461, '壁炉'],
              [930, 533, '小花生的摇篮'],
              [122, 369, '窗外的雪'],
              [836, 295, '炉边的树'],
              [1138, 504, '纪念相框'],
            ]
        for (const [sx, sy, label] of sights) {
          await tap(sx, sy)
          await check(label)
          console.log('cabin', label)
          if (label === '纪念相框') {
            assert.ok(await p.locator('#anniversary').isVisible())
            await screenshot('portrait')
            if (phone) {
              await p.setViewportSize({ width: 844, height: 390 })
              await p.waitForTimeout(650)
              await check('纪念相框')
              await screenshot('landscape')
              await p.setViewportSize({ width: 390, height: 844 })
              await p.waitForTimeout(500)
            }
          }
          await p.click('#reset')
          await check('小屋全景')
        }
        // The desk globe exits directly. Only a separate user tap re-enters.
        await tap(...(phone ? [154, 463] : [521, 545]))
        await state('outside')
        await p.waitForTimeout(750)
        assert.equal(await p.getAttribute('body', 'data-mode'), 'outside')
        assert.ok(await p.locator('#enter').isVisible())
        if (locked)
          await p.waitForFunction(
            () =>
              document.querySelector('#cabin-track').paused &&
              !document.querySelector('#family-track').paused,
          )
        await screenshot('table-exit')
        console.log('table globe exit and idle ok')
        await p.click('#enter')
        await check('雪国全景')
        await tap(x, y)
        await check(names[0])
        await p.click('#view')
        await check('小屋全景')
        await p.click('#exit')
        await check(names[0])
        if (locked)
          await p.waitForFunction(
            () =>
              document.querySelector('#cabin-track').paused &&
              !document.querySelector('#family-track').paused,
          )
      }
      if (i === 2) {
        await tap(...(phone ? [195, 415] : [660, 400]))
        await check('星光树')
        await p.waitForTimeout(520)
        await check('星光树')
      }
      if (i === 4) {
        await p.click('#view')
        await p.waitForSelector('dialog[open]')
        assert.ok(await p.locator('dialog[open]').isVisible())
        await screenshot('letter')
        if (locked)
          assert.equal(
            (await p.locator('#message').innerText()).replace(/\s/g, ''),
            readFileSync('release/letter.txt', 'utf8').replace(/\s/g, ''),
          )
        await p.click('#close')
      }
      await p.click('#reset')
      await check('雪国全景')
    }
    if (phone && !safari) {
      const cdp = await p.context().newCDPSession(p)
      const send = (type, ts) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: ts.map(([x, y], id) => ({ x, y, id })) })
      await send('touchStart', [
        [149, 420],
        [241, 420],
      ])
      await send('touchMove', [
        [116, 420],
        [274, 420],
      ])
      await send('touchEnd', [])
    } else {
      await p.mouse.move(phone ? 124 : 600, 400)
      await p.mouse.down()
      await p.mouse.move(phone ? 213 : 725, 428, { steps: 6 })
      await p.mouse.up()
      if (!phone) await p.mouse.wheel(0, -125)
    }
    await p.waitForFunction(() => !document.querySelector('#reset').disabled)
    await check('雪国全景')
    await p.click('#exit')
    await state('outside')
    await p.click('#enter')
    await check('雪国全景')
    await p.keyboard.press('ArrowRight')
    await check(names[0])
    await p.keyboard.press('Escape')
    await check('雪国全景')
    await p.keyboard.press('Escape')
    await state('outside')
    assert.deepEqual(errors, [])
    console.log('return ok')
  } catch (e) {
    console.error(errors)
    await p.screenshot({ path: 'test-failure.jpg' })
    throw e
  } finally {
    await p.close()
  }
}
try {
  if (!process.env.PHONE_ONLY) await exercise(false)
  if (!process.env.DESKTOP_ONLY) await exercise(true)
} finally {
  await browser.close()
  await server?.close()
}
