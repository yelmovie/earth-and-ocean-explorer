// Exercise the deployed bundle through learner controls without injecting progress.
// GAME_URL, QA_OUTPUT, BROWSER_PATH and PLAYWRIGHT_RUNNER can point to an existing QA setup.
import assert from 'node:assert/strict';
import { revealGlobePin } from './globe-browser-controls.mjs';
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { sites, terrains, creatures, finalCases, AREA_GRID, chapters } from '../src/data.js';
import { challenges, PAGE_SIZE } from '../src/challenge-data.js';

const require = createRequire(process.env.PLAYWRIGHT_RUNNER || '/Volumes/T7 Shield/DevCaches/playwright-runner/package.json');
const { chromium } = require('playwright');
const base = (process.env.GAME_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const out = path.resolve(process.env.QA_OUTPUT || 'artifacts/release-browser');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const report = { base, journey: [], guidance: { challengeActions: 0 }, safety: {}, errors: [], requests: [] };
const key = 'blue-planet-hq:v2';
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(120000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`);
  });
  page.on('request', request => report.requests.push(request.url()));
  const click = (action, value) => page.locator(`[data-action="${action}"]${value === undefined ? '' : `[data-value="${value}"]`}`).first().click();
// 3장 비교는 틀을 특징 가운데로 옮기고 찰칵한다(2026-12-25 특징 맞춰 찍기).
const aim=async id=>{const t=terrains.find(t=>t.id===id),p=await page.evaluate(b=>{const v=document.querySelector('.coast-aim').getBoundingClientRect(),s=Math.max(v.width/960,v.height/720);return{x:v.left+(v.width-960*s)/2+(b[0]+b[2])/200*960*s,y:v.top+(v.height-720*s)/2+(b[1]+b[3])/200*720*s};},t.aim.box);await page.mouse.click(p.x,p.y);await click('aim-shot',id);};
  // 분류 바구니는 담긴 카드가 그 위에 놓인다. 바구니 한가운데(카드 위일 수 있다)를 눌러도 담겨야 한다.
  const dropInBin = async value => {
    const box = await page.locator(`[data-action="challenge-bin"][data-value="${value}"]`).first().boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  // 보기를 섞은 뒤로(12-26) 정답이 연달아 같은 자리에 올 수 있다. 0.4초 안에 같은 자리를 또 누르면 앱이 연타로 보고 안 받으니(sameSpotAgain) 조금 쉬고 고른다.
  const choose = async (field, value) => { await page.waitForTimeout(450); await page.locator(`[data-action="choose"][data-field="${field}"][data-value="${value}"]`).click(); };
  const route = name => page.waitForFunction(name => document.querySelector('#app')?.classList.contains(`route-${name}`), name);
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const shot = name => page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  async function story(kind) {
    const dialog=page.locator('.story-video-dialog');await dialog.waitFor();
    await page.waitForFunction(()=>{const v=document.querySelector('.story-video-dialog video');return v?.readyState>=2&&v.currentTime>0&&!v.paused;});
    const video=await dialog.locator('video').evaluate(v=>({source:v.currentSrc,duration:v.duration,width:v.videoWidth,height:v.videoHeight}));
    assert.ok(video.duration>10&&video.width>0&&video.height>0);
    await shot(`story-${kind}`);
    // Let the real media end, rather than dispatching an ended event or skipping it.
    await dialog.waitFor({state:'detached',timeout:45000});
    assert.equal((await saved()).storyVideos[kind],true);
    report.story??={};report.story[kind]={...video,naturalEnd:true};
  }
  // 1장 비교·3장 관찰·4장 관찰은 첫 조작 전에 예상 카드를 하나 고른다(2026-12-02, 무엇을 골라도 진행).
  const predict = async () => { const p = page.locator('[data-action="predict"]'); await p.first().waitFor(); await p.first().click(); };
  async function slider(field, value) {
    const input = page.locator(`[data-field="${field}"]`);
    const config = await input.evaluate(el => ({ min: Number(el.min), step: Number(el.step) || 1 }));
    await input.focus();
    await page.keyboard.press('Home');
    for (let i = config.min; i < value; i += config.step) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');
    assert.equal(await input.inputValue(), String(value));
  }
  async function extensions(chapter) {
    for (const [step, start] of [['c', 0], ['d', PAGE_SIZE]]) {
      await route(`s${chapter}${step}`);
      for (const [index, task] of challenges[chapter].slice(start, start + PAGE_SIZE).entries()) {
        if (index) {
          // 맞힌 뒤에는 「다음 문제 →」를 눌러야 다음 문제가 열린다.
          const next = page.locator('[data-action="challenge-next"]:not([disabled])');
          if (await next.count()) await next.click().catch(() => {});
          await page.locator(`.challenge-progress [data-action="challenge-task"][data-value="${index}"].active`).waitFor();
        }
        // 4장의 3D 탐사길 걷기는 tests/tide-walk-browser.mjs가 따로 확인한다. 완주 검사는 대체 화면(기존 고르기)으로 지난다.
        const flatWalk = page.locator('[data-action="challenge-walk-flat"]');
        if (await flatWalk.count()) { await flatWalk.click(); report.guidance.walkChoiceScreen = task.id; }
        // 손으로 하는 도전(2026-12-25): 새 사진은 틀을 절벽 면에, 물 높이 선은 ▲▼로 물 높이에, 가열 세기는 바닷물 가열판을 약하게 고쳐 다시 관찰한다.
        if (task.id === 'new-cliff') {
          const p = await page.evaluate(() => { const v = document.querySelector('.challenge-aim-photo').getBoundingClientRect(), s = Math.max(v.width / 1200, v.height / 900); return { x: v.left + (v.width - 1200 * s) / 2 + .7 * 1200 * s, y: v.top + (v.height - 900 * s) / 2 + .45 * 900 * s }; });
          await page.mouse.click(p.x, p.y); await click('challenge-shot');
        } else if (task.id === 'outgoing-proof') {
          for (let i = 0; i < 3; i++) await click('challenge-line-move', 'a:-6');
          // 물 윗면은 A 86·B 131(±12). B는 100에서 네 번(124). 두 선이 맞으면 A 선에서 B 선으로 화살표(아래 = 썰물)를 놓는다(2026-12-25 점검 2).
          for (let i = 0; i < 4; i++) await click('challenge-line-move', 'b:6');
          await click('challenge-line-arrow', 'down');
        } else if (task.id === 'heat-fix') { await click('challenge-heat', 'sea'); await click('challenge-heat-run'); }
        else if (task.type === 'choice') await click('challenge-answer', task.answer);
        else if (task.type === 'multi') {
          for (const answer of task.answer) await click('challenge-answer', answer);
        } else if (task.type === 'order') {
          for (const answer of task.answer) await click('challenge-order', answer);
        } else {
          const tryWrong = chapter === 1 && start === 0 && index === 1;
          const answers = task.items.map(item => item.answer);
          // 선 잇기는 말 하나에 선 하나라(2026-12-07) 틀린 답은 두 설명의 말을 맞바꿔 만든다. 같은 말에 이으면 앞 선이 풀린다.
          const wrongBin = task.bins.find(bin => bin.id !== answers[0]).id, swap = task.type === 'match' ? answers.indexOf(wrongBin) : -1;
          if (tryWrong) { if (swap > 0) answers[swap] = answers[0]; answers[0] = wrongBin; }
          for (const answer of answers) await dropInBin(answer);
          if (tryWrong) {
            assert.equal(await page.locator('.challenge-feedback.good').count(), 0);
            if (task.type === 'match') assert.equal(await page.locator('.play-link.is-miss').count(), 1, 'a wrong match is judged and shaken');
            await shot('wrong-answer-guidance');
            await click('challenge-pick', task.items[0].id);
            await click('challenge-bin', task.items[0].answer);
            if (swap > 0) await dropInBin(task.items[swap].answer);
          }
        }
        await page.locator('.challenge-feedback.good').waitFor();
        const advance=page.locator('.mission-footer > .primary');
        assert.equal(await advance.isEnabled(),true);
        assert.match(await advance.getAttribute('class'),/is-ready.*next-target/);
        assert.equal(await advance.getAttribute('aria-describedby'),'challenge-guidance');
        assert.match(await page.locator('.challenge-feedback').innerText(),/다음|남은|배지|이어|적용/);
        assert.equal(await page.locator('.challenge-why-card').count(),1,'a solved task shows its key idea');
        report.guidance.challengeActions++;
        report.journey.push(task.id);
      }
      if (step === 'c') {
        if (await page.locator('[data-action="challenge-continue"]').count()) await click('challenge-continue').catch(() => {});
      }
      else {
        await click('challenge-finish');
        await page.locator('.chapter-reward[open]').waitFor();
        const next = chapter < 5 ? `s${chapter + 1}a` : 'report';
        await page.locator('[data-reward-route="hub"]').click();
        await route('hub');
        await page.goto(`${base}/#${next}`, { waitUntil: 'domcontentloaded' });
        await route(next);
      }
    }
    console.log(`Chapter ${chapter} complete`);
  }

  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.locator('.title-start').waitFor();
  await shot('home');
  await click('go', 'hub');
  await story('intro');
  await route('hub');
  await page.goto(`${base}/#s1a`, { waitUntil: 'domcontentloaded' });
  await route('s1a');
  assert.equal(await page.locator('[data-action="next"]').isDisabled(),true);
  assert.equal(await page.locator('[data-action="next"]').getAttribute('aria-describedby'),'hint');
  await page.waitForFunction(() => document.querySelector('#globe-mode')?.textContent !== '준비 중');
  for (const id of ['asia', 'pacific', 'africa']) await (await revealGlobePin(page,id)).click();
  await click('atmosphere');
  assert.equal(await page.locator('[data-action="next"]').isEnabled(),true);
  assert.match(await page.locator('[data-action="next"]').getAttribute('class'),/is-ready/);
  assert.equal((await saved()).drafts[1].samples.length,3);
  report.guidance.threeGlobeSamples=true;
  await click('next');
  await route('s1b');
  await predict();
  const landCells=[...AREA_GRID.cells].flatMap((kind,i)=>kind==='L'?[i]:[]);
  assert.equal(await page.locator('[data-action="complete"]').isDisabled(),true);
  for (const i of landCells.slice(1)) await page.locator(`[data-action="area-cell"][data-value="${i}"]`).click();
  assert.equal(await page.locator('[data-action="complete"]').isDisabled(),true);
  await choose('conclusion', 'land');
  assert.equal(await page.locator('[data-action="complete"]').isDisabled(),true);
  await choose('areaReason', 'bigger');
  assert.equal(await page.locator('[data-action="complete"]').isEnabled(),true);
  // 틀리게 내면 두 번까지는 도움만 받는다: 1번째는 다시 볼 곳, 2번째는 다시 볼 곳 둘레에 테두리(2026-12-26: 칸 하나가 아니라 둘레까지). 정답은 아직 보이지 않는다.
  await click('complete');
  assert.match(await page.locator('#hint').innerText(),/지도를 다시 봐요/);
  assert.equal(await page.locator('.area-cell.reveal, .area-look').count(),0);
  await click('complete');
  assert.match(await page.locator('#hint').innerText(),/테두리 안에 다시 볼 칸이 1개/);
  assert.equal(await page.locator('.area-look').count(),1);
  assert.ok(await page.locator('.area-cell[aria-label$="다시 볼 곳"]').count()>=4,'the outline is wider than the wrong cell');
  assert.equal(await page.locator(`.area-cell[data-value="${landCells[0]}"]`).getAttribute('aria-label').then(t=>t.endsWith('다시 볼 곳')),true);
  assert.equal((await saved()).drafts[1].cells.includes(String(landCells[0])),false,'the outlined cell is left for the learner');
  await click('complete');
  // The third wrong answer no longer fills in the answer (2026-12-10): the learner stays on compare and fixes the cell and both answers.
  assert.equal(await page.locator('.area-cell.reveal, .question-step.reveal').count(),0);
  assert.equal(await page.evaluate(()=>location.hash),'#s1b');
  assert.equal((await saved()).drafts[1].conclusion,'land','the wrong answer is left for the learner');
  await page.locator(`[data-action="area-cell"][data-value="${landCells[0]}"]`).click();
  // An answered question folds away: open it again before picking another answer.
  const rechoose = async (field, value) => { const b = page.locator(`[data-action="choose"][data-field="${field}"][data-value="${value}"]`); if (!(await b.isVisible())) await page.locator(`details:has([data-field="${field}"]) summary`).click(); await b.click(); };
  await rechoose('conclusion', 'sea');await rechoose('areaReason', 'tally');
  await click('complete');
  await route('s1c');
  const corrected=(await saved()).drafts[1];
  assert.ok(corrected.cells.includes(String(landCells[0])));assert.equal(corrected.conclusion,'sea');assert.equal(corrected.areaReason,'tally');
  report.guidance.wrongExplanationReview=true;
  await extensions(1);

  await slider('sea', 40);
  await slider('heatSea', 1);
  await choose('prediction', 'same');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await route('s2a');
  assert.equal((await saved()).drafts[2].prediction, 'same');
  assert.equal(await page.locator('[data-field="sea"]').inputValue(), '40');
  await click('next');
  await route('s2b');
  await click('experiment-view', 'before');
  await click('heat');
  await page.waitForFunction(() => document.querySelector('.lab-station.lab-dry'));
  await click('experiment-view', 'after');
  await choose('residue', 'sea');
  await choose('reason', 'dissolved');
  await click('complete');
  await extensions(2);

  await predict();
  for (const terrain of terrains) await click('target', terrain.id);
  await click('next');
  await route('s3b');
  for (const terrain of terrains) {
    await aim(terrain.id);
    await page.waitForTimeout(450);
    await page.locator(`[data-action="choose"][data-field="features.${terrain.id}"][data-value="${terrain.feature}"]`).click();
  }
  await choose('compare', 'through');
  await click('complete');
  await extensions(3);

  // 4장 예상은 A 사진을 찍은 뒤 물 높이·드러난 갯벌 두 가지를 묻는다(2026-12-22). 같은 자리 연타는 0.4초 동안 받지 않으니 잠깐 읽고 고른다.
  await slider('time', 0);
  await click('tide-save', 'a');
  await predict(); await page.waitForTimeout(450); await predict();
  await slider('time', 3);
  await click('tide-save', 'b');
  await click('next');
  await route('s4b');
  await click('marker', 'pole');
  await click('marker', 'rock');
  await choose('direction', 'up');
  await choose('flat', 'less');
  await choose('concept', 'in');
  await click('complete');
  await extensions(4);

  for (const creature of creatures) {
    await click('creature', creature.id);
    await click('trace-guess', creature.id);
    // 예상 버튼 연타가 특징 보기를 고르지 않게 0.45초 동안 받지 않는다. 학습자가 보기를 읽는 시간만큼 기다린다.
    await page.waitForTimeout(500);
    await page.locator(`[data-action="observe-feature"][data-creature="${creature.id}"][data-value="${creature.feature}"]`).click();
  }
  await click('next');
  await route('s5b');
  await choose('value', 'habitat');
  // 5장 비교는 「갯벌은 생물이 사는 곳」의 근거로 도감의 생물 하나를 고른다(2026-12-22). 어느 생물이든 맞다.
  await choose('reason', creatures[0].id);
  await choose('action', 'observe');
  await click('complete');
  await extensions(5);
  await shot('report');
  await click('go', 'link');
  await route('link');
  assert.equal(await page.locator('[data-action="check-link"]').isDisabled(),true);
  assert.match(await page.locator('#hint').innerText(),/기록 하나를 눌러/);
  for (const [index, item] of finalCases.entries()) {
    await click('case', index);
    await click('link-stage', item.stage);
    assert.equal(await page.locator('[data-action="check-link"]').isDisabled(),true);
    // 기록을 고르면 그 자리에 이유 보기가 온다. 같은 자리 연타는 0.4초 동안 받지 않으니 학생처럼 잠깐 읽고 고른다.
    await page.waitForTimeout(450);
    await choose('linkReason', item.answer);
    // Choosing both evidence and reason checks the link at once.
    await page.waitForFunction(([key, index]) => Boolean(JSON.parse(localStorage.getItem(key)).links[index]), [key, index]);
    assert.equal(await page.locator('[data-action="check-link"]').isDisabled(),true);
    assert.match(await page.locator('.link-actions .next-target').innerText(),/상황|이야기/);
  }
  await click('case',0);
  // 기록을 고르면 기록 목록은 접히고, 고른 기록은 상황 옆 「조사 기록」 칸에 들어간다(2026-12-25 증거 연결 나누기).
  assert.equal(await page.locator('.lk-slot-record b').innerText(),chapters.find(c=>c.id===finalCases[0].stage).evidence);
  assert.equal(await page.locator('[data-field="linkReason"].selected').getAttribute('data-value'),String(finalCases[0].answer));
  assert.equal(await page.locator('[data-action="check-link"]').isDisabled(),true);
  const savedLinks=structuredClone((await saved()).links);
  const alternative=finalCases[0].reasons.findIndex((_,index)=>index!==finalCases[0].answer);
  await choose('linkReason',alternative);
  assert.equal(await page.locator('[data-action="check-link"]').isEnabled(),true);
  await click('check-link',0);
  assert.deepEqual((await saved()).links,savedLinks,'reviewing a changed answer preserves earned evidence');
  await choose('linkReason',finalCases[0].answer);
  assert.equal(await page.locator('[data-action="check-link"]').isDisabled(),true);
  report.guidance.finalEvidenceSteps=true;
  await click('go', 'ending');
  await story('finale');
  await route('ending');
  await click('go', 'certificate');
  await route('certificate');
  const completed = await saved();
  assert.equal(completed.completed.length, 5);
  assert.equal(Object.keys(completed.links).length, 5);
  assert.equal(report.journey.length, 20);
  assert.equal(completed.drafts[2].firstPrediction, 'same');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await route('certificate');
  assert.equal(await page.locator('[data-action="print"]').isEnabled(), true);
  await shot('certificate');
  const pdf = await page.pdf({ path: path.join(out, 'certificate.pdf'), preferCSSPageSize: true, printBackground: true });
  report.printPages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  report.printBytes = pdf.length;
  assert.equal(report.printPages, 1, 'certificate prints on one sheet');
  const downloadPromise=page.waitForEvent('download');
  await click('cert-png');const download=await downloadPromise;
  const pngPath=path.join(out,'certificate.png');await download.saveAs(pngPath);
  const png=await readFile(pngPath);
  assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  report.png={width:png.readUInt32BE(16),height:png.readUInt32BE(20),bytes:png.length};
  assert.equal(report.png.width,2400);assert.ok(report.png.height>1000);

  await writeFile(path.join(out, 'completed-state.json'), JSON.stringify(completed, null, 2));

  await click('settings');
  // Settings load on demand; close only after the dialog is really open.
  await page.locator('.settings-panel[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.settings-panel').waitFor({ state: 'detached' });
  assert.equal(await page.locator('[data-action="settings"]').evaluate(el => el === document.activeElement), true);
  await click('settings');
  await page.locator('.settings-panel[open]').waitFor();
  await page.getByText('교사용 가이드', { exact: true }).click();
  await page.getByText('교사용 도구', { exact: true }).click();
  await click('toggle-unlock');
  await click('reset-ask');
  assert.equal(await page.locator('[data-action="reset-cancel"]').evaluate(el => el === document.activeElement), true);
  await click('reset-cancel');
  await click('close-settings');
  assert.deepEqual((await saved()).evidence, completed.evidence);
  report.safety = { completeJourney: true, reload: true, inMissionReload: true, predictionPreserved: true, teacherRecordIsolation: true, resetCancel: true, escapeFocusReturn: true };
  report.requestOrigins = [...new Set(report.requests.map(url => new URL(url).origin))];
  delete report.requests;
  assert.deepEqual(report.errors, []);
  console.log(JSON.stringify({ tasks: report.journey.length, printPages: report.printPages, safety: report.safety, errors: report.errors }));
} catch (error) {
  report.failure = error.stack;
  for (const context of browser.contexts()) for (const page of context.pages()) {
    await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true }).catch(() => {});
  }
  throw error;
} finally {
  await writeFile(path.join(out, 'verification.json'), JSON.stringify(report, null, 2));
  await browser.close();
}
