// 최종 「증거 연결」 화면(route link)을 실제 브라우저에서 끝까지 해 본다(2026-12-10).
// 사용: GAME_URL=http://127.0.0.1:5183 node tests/link-upgrade-browser.mjs
// 다섯 화면 크기 스크린샷, 틀림 → 도움, 맞음 → 「다음 상황」을 눌러야만 넘어감, 다섯 상황 완성 → 엔딩, 키보드 조작을 본다.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { freshState, completeStage, SAVE_KEY } from '../src/state.js';
import { sites, terrains, creatures, finalCases, AREA_GRID } from '../src/data.js';
import { challenges } from '../src/challenge-data.js';

const require = createRequire(process.env.PLAYWRIGHT_RUNNER || '/Volumes/T7 Shield/DevCaches/playwright-runner/package.json');
const { chromium } = require('playwright');
const base = (process.env.GAME_URL || 'http://127.0.0.1:5183').replace(/\/$/, '');
const out = path.resolve(process.env.QA_OUTPUT || 'artifacts/link-upgrade'); await mkdir(out, { recursive: true });
const SIZES = [[1024, 768], [1280, 800], [1366, 1024], [1900, 860], [768, 1024]];

// 다섯 장을 모두 마친 학생. 연결은 아직 하나도 하지 않았다.
function seedState(mutate = () => {}) {
  const s = freshState(); s.settings.muted = true;
  Object.assign(s.drafts[1], { samples: sites.map(x => x.id), atmosphere: true, classifications: Object.fromEntries(sites.map(x => [x.id, x.type])), cells: [...AREA_GRID.cells].flatMap((k, i) => k === 'L' ? [String(i)] : []), conclusion: 'sea' });
  Object.assign(s.drafts[2], { fresh: 40, sea: 40, heatFresh: 1, heatSea: 1, prediction: 'different', prepared: true, heated: true, seenBefore: true, seenAfter: true, residue: 'sea', reason: 'dissolved' });
  Object.assign(s.drafts[3], { photos: terrains.map(x => x.id), pins: Object.fromEntries(terrains.map(x => [x.id, { x: 45, y: 45 }])), features: Object.fromEntries(terrains.map(x => [x.id, x.feature])), compare: 'through' });
  Object.assign(s.drafts[4], { a: 0, b: 3, time: 3, markers: ['pole', 'rock'], direction: 'up', concept: 'in' });
  Object.assign(s.drafts[5], { found: creatures.map(c => c.id), features: Object.fromEntries(creatures.map(c => [c.id, c.feature])), value: 'habitat', action: 'observe' });
  for (let n = 1; n <= 5; n++) {
    for (const t of challenges[n]) { s.research[n].answers[t.id] = ['sort', 'match'].includes(t.type) ? Object.fromEntries(t.items.map(x => [x.id, x.answer])) : structuredClone(t.answer); s.research[n].solved.push(t.id); }
    assert.ok(completeStage(s, n), `${n}장 완료`);
  }
  s.storyVideos = { intro: true, finale: true }; // 엔딩 영상은 이 검사의 대상이 아니다
  s.route = 'link'; s.resume = 'link';
  mutate(s);
  return JSON.stringify(s);
}

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { base, checks: [], errors: [], layout: [] };
const note = (name, detail = '') => { report.checks.push({ name, detail }); console.log(`ok  ${name}${detail ? ` · ${detail}` : ''}`); };

async function open({ viewport = { width: 1280, height: 800 }, state = seedState() } = {}) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', e => report.errors.push(`pageerror ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') report.errors.push(`console ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) report.errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${base}/`);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [SAVE_KEY, state]);
  await page.goto(`${base}/?link=${Date.now()}#link`);
  await page.locator('#app.route-link .link-page').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}
const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
const stage = (page, n) => page.locator(`[data-action="link-stage"][data-value="${n}"]`);
const reason = (page, n) => page.locator(`[data-action="choose"][data-field="linkReason"][data-value="${n}"]`);
const next = page => page.locator('.link-actions [data-action="case"]:visible');
const settle = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

// 화면 밖으로 나가거나 잘린 것, 작은 글씨, 낮은 누름 칸을 잰다.
async function measure(page, label) {
  const found = await page.evaluate(() => {
    const issues = [], vw = innerWidth, vh = innerHeight, root = document.querySelector('.link-page');
    const shown = el => { const r = el.getBoundingClientRect(), c = getComputedStyle(el); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && !el.closest('[hidden],.sr-only'); };
    if (document.documentElement.scrollWidth > vw + 1) issues.push(`가로 넘침 ${document.documentElement.scrollWidth}/${vw}`);
    const scrolls = document.documentElement.scrollHeight > vh + 1;
    for (const el of root.querySelectorAll('button')) {
      if (!shown(el)) continue; const r = el.getBoundingClientRect();
      if (r.height < 56) issues.push(`누름 칸 ${Math.round(r.height)}px: ${el.textContent.trim().slice(0, 14)}`);
      if (r.left < -1 || r.right > vw + 1) issues.push(`가로 잘림: ${el.textContent.trim().slice(0, 14)}`);
      if (!scrolls && r.bottom > vh + 1) issues.push(`아래 잘림: ${el.textContent.trim().slice(0, 14)}`);
      if (!el.closest('.case-tabs') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) issues.push(`글 넘침: ${el.textContent.trim().slice(0, 14)}`);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (!n.textContent.trim()) continue; const el = n.parentElement; if (!shown(el)) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 18) issues.push(`글씨 ${size}px: ${n.textContent.trim().slice(0, 14)}`);
    }
    // 카드끼리 겹치는지: 조사 기록 카드와 이유 보기.
    const boxes = [...root.querySelectorAll('[data-action="link-stage"],[data-field="linkReason"],.link-actions button')].filter(shown).map(el => [el.textContent.trim().slice(0, 10), el.getBoundingClientRect()]);
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
      const [na, ra] = boxes[a], [nb, rb] = boxes[b];
      if (Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2) issues.push(`겹침: ${na} × ${nb}`);
    }
    const page = root.getBoundingClientRect(), last = Math.max(...[...root.querySelectorAll('*')].filter(shown).map(el => el.getBoundingClientRect().bottom));
    return { issues, scrolls, used: Math.round((last - page.top) / (vh - page.top) * 100) };
  });
  report.layout.push({ label, ...found });
  return found;
}

try {
  // ── 1. 다섯 화면 크기: 처음, 고르는 중, 연결 완성 ─────────────────────────
  for (const [width, height] of SIZES) {
    const { context, page } = await open({ viewport: { width, height } });
    const tag = `${width}x${height}`;
    await settle(page); await page.screenshot({ path: path.join(out, `link-${tag}-1-start.png`) });
    const first = await measure(page, `${tag} 처음`);
    await stage(page, finalCases[0].stage).click(); await settle(page);
    await page.screenshot({ path: path.join(out, `link-${tag}-2-picked.png`) });
    const picked = await measure(page, `${tag} 기록 고름`);
    await reason(page, finalCases[0].answer).click();
    await next(page).waitFor(); await page.waitForTimeout(700); // 축하 움직임이 끝난 모습
    await page.screenshot({ path: path.join(out, `link-${tag}-3-linked.png`) });
    const linked = await measure(page, `${tag} 연결 완성`);
    for (const [name, m] of [['처음', first], ['기록 고름', picked], ['연결 완성', linked]]) assert.deepEqual(m.issues, [], `${tag} ${name}`);
    if (width > height) { assert.equal(first.scrolls, false, `${tag} 가로 화면은 스크롤 없이 한 화면`); assert.ok(first.used >= 88, `${tag} 화면을 ${first.used}%만 씀`); }
    note(`화면 ${tag}`, `높이 ${first.used}% 사용, 스크롤 ${first.scrolls ? '있음' : '없음'}`);
    await context.close();
  }

  // ── 2. 마우스: 틀림 → 도움, 맞음 → 버튼을 눌러야 넘어감, 다섯 상황 완성 → 엔딩 ─────
  {
    const { context, page } = await open();
    assert.equal(await page.locator('.case-tabs button').count(), 5);
    assert.match(await page.locator('#hint').innerText(), /기록을 골라/);
    // 조사 기록 카드는 한 일을 떠올리게 하지만 이유 보기의 글(정답)을 그대로 싣지 않는다.
    const cards = await page.locator('[data-action="link-stage"]').allInnerTexts();
    assert.equal(cards.length, 5);
    for (const c of finalCases) for (const text of cards) assert.ok(!text.includes(c.reasons[c.answer]), '기록 카드가 정답 문장을 싣지 않는다');
    const wrongStage = finalCases[0].stage === 5 ? 4 : 5, wrongReason = finalCases[0].reasons.findIndex((_, i) => i !== finalCases[0].answer);
    await stage(page, wrongStage).click();
    assert.match(await page.locator('#hint').innerText(), /까닭/);
    await reason(page, wrongReason).click();
    await page.waitForFunction(() => /다시 읽어요/.test(document.querySelector('#hint')?.textContent ?? ''));
    let s = await saved(page);
    assert.deepEqual(s.links, {}); assert.equal(s.revised, 1); assert.equal(s.finalDraft.caseIndex, 0);
    assert.equal(await next(page).count(), 0, '틀리면 「다음 상황」이 없다');
    await page.screenshot({ path: path.join(out, 'play-1-wrong.png') });
    // 두 번째로 틀리면 어느 쪽을 다시 볼지 알려 준다(정답은 말하지 않는다).
    await reason(page, finalCases[0].answer).click();
    await page.waitForFunction(() => /조사 기록부터 다시|그 이유를 보여 주는/.test(document.querySelector('#hint')?.textContent ?? ''));
    assert.deepEqual((await saved(page)).links, {});
    note('틀린 짝', '도움 글 1·2단계, 저장·이동 없음');
    await stage(page, finalCases[0].stage).click();
    await next(page).waitFor();
    assert.match(await next(page).innerText(), /다음 상황/);
    assert.ok((await next(page).boundingBox()).height >= 56);
    assert.equal(await page.locator('.link-page .link-done').count(), 1, '연결 완성 표시');
    assert.equal(await page.locator('.case-tabs button.done').count(), 1);
    assert.deepEqual((await saved(page)).links[0], { stage: finalCases[0].stage, reason: finalCases[0].answer });
    await page.screenshot({ path: path.join(out, 'play-2-linked.png') });
    await page.waitForTimeout(5200);
    assert.equal((await saved(page)).finalDraft.caseIndex, 0, '5초가 지나도 저절로 넘어가지 않는다');
    assert.equal(await page.locator('.case-tabs [aria-current="step"]').getAttribute('data-value'), '0');
    note('맞는 짝', '축하 표시 + 「다음 상황」, 5초 뒤에도 그대로');
    await next(page).click();
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).finalDraft.caseIndex === 1, SAVE_KEY);
    for (let i = 1; i < finalCases.length; i++) {
      assert.equal((await saved(page)).finalDraft.caseIndex, i);
      await stage(page, finalCases[i].stage).click(); await reason(page, finalCases[i].answer).click();
      await page.waitForFunction(([key, i]) => Boolean(JSON.parse(localStorage.getItem(key)).links[i]), [SAVE_KEY, i]);
      if (i < finalCases.length - 1) { await next(page).waitFor(); await next(page).click(); await page.waitForFunction(([key, i]) => JSON.parse(localStorage.getItem(key)).finalDraft.caseIndex === i + 1, [SAVE_KEY, i]); }
    }
    const ending = page.locator('.link-actions [data-action="go"][data-value="ending"]');
    await ending.waitFor(); await page.waitForTimeout(700);
    assert.equal(await page.locator('.case-tabs button.done').count(), 5);
    assert.equal(await page.locator('.link-page.all-linked').count(), 1, '다섯 상황 완성 상태');
    assert.match(await page.locator('#hint').innerText(), /다섯 상황 연결 완료/);
    s = await saved(page); assert.ok(s.issuedAt, '수료 시각 기록');
    await page.screenshot({ path: path.join(out, 'play-3-all-linked.png') });
    assert.deepEqual((await measure(page, '1280x800 다섯 상황 완성')).issues, []);
    await ending.click();
    await page.locator('#app.route-ending').waitFor();
    await page.locator('[data-action="go"][data-value="certificate"]').first().click();
    await page.locator('#app.route-certificate').waitFor();
    note('다섯 상황 완성', '완성 상태 → 엔딩 → 수료증');
    await context.close();
  }

  // ── 3. 키보드(Tab·Enter)만으로 상황 1을 잇고 다음 상황으로 간다 ─────────────────
  {
    const { context, page } = await open();
    const tabTo = async locator => { for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); if (await locator.evaluate(el => el === document.activeElement)) return; } assert.fail('Tab으로 닿지 못함'); };
    await tabTo(stage(page, finalCases[0].stage)); await page.keyboard.press('Enter');
    await tabTo(reason(page, finalCases[0].answer)); await page.keyboard.press('Enter');
    await next(page).waitFor();
    assert.ok(await next(page).evaluate(el => el === document.activeElement), '연결하면 「다음 상황」에 초점이 간다');
    await page.keyboard.press('Enter');
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).finalDraft.caseIndex === 1, SAVE_KEY);
    note('키보드', 'Tab·Enter로 연결하고 다음 상황으로 이동');
    await context.close();
  }

  // ── 4. 연습 모드(교사 미리보기): 맞아도 저장하지 않고 연습이라고 알려 준다 ─────────
  {
    const practice = freshState(); practice.settings.muted = true; practice.settings.unlockAll = true; practice.route = 'link'; practice.resume = 'link';
    const { context, page } = await open({ state: JSON.stringify(practice) });
    assert.equal(await page.locator('.practice-banner').count(), 1);
    await stage(page, finalCases[0].stage).click(); await reason(page, finalCases[0].answer).click();
    await page.waitForFunction(() => /연습 연결은 맞았어/.test(document.querySelector('#hint')?.textContent ?? ''));
    assert.deepEqual((await saved(page)).links, {});
    await page.screenshot({ path: path.join(out, 'play-4-practice.png') });
    assert.deepEqual((await measure(page, '1280x800 연습 모드')).issues, []);
    note('연습 모드', '저장 없이 연습 안내');
    await context.close();
  }

  assert.deepEqual(report.errors, [], '콘솔·네트워크 오류 0');
  report.passed = true;
  console.log('PASS link-upgrade');
} catch (error) { report.failure = error.stack; throw error; }
finally { await writeFile(path.join(out, 'verification.json'), JSON.stringify(report, null, 2)); await browser.close(); }
