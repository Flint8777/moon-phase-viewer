// ページが受け付けるすべての日付で、描いた月の明るい部分が計算した照度率・向きと合うかを調べる。
// 使い方: node check.mjs [--root <調べるリポジトリ>]
// 終了コード: 0 = 合う / 1 = 合わない日付がある / 2 = 検査側がコードを読めない
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const YEARS = [1899, 2101];
const TOLERANCE = 0.15; // viewBox の単位。円の半径は 240
const SCANLINES = 23;
const LIGHT = 'light';
const SHADOW = 'shadow';

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const shouldAccept = (y, m, d) =>
    y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m);

class ModelError extends Error {}

function openPage(root) {
    class SVGElement {
        constructor(tag) {
            this.tag = tag;
            this.attrs = {};
            this.children = [];
        }
        get firstChild() { return this.children[0] ?? null; }
        appendChild(el) { this.children.push(el); }
        removeChild(el) { this.children.splice(this.children.indexOf(el), 1); }
        setAttribute(k, v) { this.attrs[k] = String(v); }
    }
    const page = { alerts: [], errors: [], ready: null, click: null, svg: new SVGElement('svg') };
    const field = () => ({ value: '' });
    page.fields = { year: field(), month: field(), day: field() };
    const elements = {
        ...page.fields,
        'check-moon': { addEventListener: (type, fn) => { if (type === 'click') page.click = fn; } },
        moonSvg: page.svg,
        'result-title': {},
        'moon-age': {},
        'moon-result': { classList: { remove() {} }, scrollIntoView() {} },
    };
    const context = vm.createContext({
        SVGElement,
        alert: (msg) => page.alerts.push(msg),
        console: { log() {}, warn() {}, error: (...args) => page.errors.push(args.map(String).join(' ')) },
        getComputedStyle: () => ({
            getPropertyValue: (name) => ({ '--light': LIGHT, '--shadow': SHADOW })[name] ?? '',
        }),
        document: {
            documentElement: {},
            addEventListener: (type, fn) => { if (type === 'DOMContentLoaded') page.ready = fn; },
            getElementById: (id) => elements[id] ?? null,
            createElementNS: (_ns, tag) => new SVGElement(tag),
        },
    });
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    for (const file of scripts) {
        vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
    }
    if (!page.ready) throw new ModelError('DOMContentLoaded の処理が登録されない');
    page.ready();
    if (!page.click) throw new ModelError(`#check-moon の click が登録されない: ${page.errors[0] ?? ''}`);
    page.getMoonState = context.getMoonState;
    return page;
}

function readPolygon(d) {
    const points = [];
    for (const part of d.replace(/ Z$/, '').split(/ (?=L )/)) {
        const m = /^[ML] (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)$/.exec(part);
        if (!m) throw new ModelError(`path の読めない部分: ${part.slice(0, 40)}`);
        points.push(+m[1], +m[2]);
    }
    return points;
}

// 高さ y の水平線のうち、多角形の内側にある区間の長さ・左端・右端
function litChord(points, y) {
    const xs = [];
    let x0 = points[points.length - 2];
    let y0 = points[points.length - 1];
    for (let i = 0; i < points.length; i += 2) {
        const x1 = points[i];
        const y1 = points[i + 1];
        if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
        x0 = x1;
        y0 = y1;
    }
    xs.sort((a, b) => a - b);
    let length = 0;
    for (let i = 0; i < xs.length; i += 2) length += xs[i + 1] - xs[i];
    return { length, left: xs[0], right: xs[xs.length - 1] };
}

function drawingFault(svg, state) {
    const disk = svg.children.find((el) => el.tag === 'circle' && el.attrs.fill === SHADOW);
    const lit = svg.children.filter((el) => el.attrs.fill === LIGHT);
    if (!disk || lit.length !== 1 || lit[0].tag !== 'path') {
        throw new ModelError('暗い円 1 つと明るい path 1 つ、という描き方ではなくなった');
    }
    const R = Number(disk.attrs.r);
    const points = readPolygon(lit[0].attrs.d);
    for (let k = 0; k < SCANLINES; k++) {
        const y = R * 0.95 * ((2 * k) / (SCANLINES - 1) - 1);
        const half = Math.sqrt(R * R - y * y);
        const width = state.illuminated * 2 * half;
        const [left, right] = state.waxing ? [half - width, half] : [-half, -half + width];
        const got = litChord(points, y);
        const wrongPlace = width > TOLERANCE
            && (Math.abs(got.left - left) > TOLERANCE || Math.abs(got.right - right) > TOLERANCE);
        if (Math.abs(got.length - width) > TOLERANCE || wrongPlace) {
            return { share: got.length / (2 * half), sizeOk: Math.abs(got.length - width) <= TOLERANCE };
        }
    }
    return null;
}

// 前後の日の照度率から満ち欠けの向きを求め、getMoonState の waxing と月齢の範囲を確かめる
function stateFault(page, y, m, d, state) {
    if (!(state.age >= 0 && state.age < 29.54)) return `月齢が ${state.age.toFixed(1)}`;
    const before = page.getMoonState(y, m, d - 1).illuminated;
    const after = page.getMoonState(y, m, d + 1).illuminated;
    const rising = before < state.illuminated && state.illuminated < after;
    const falling = before > state.illuminated && state.illuminated > after;
    if (rising && !state.waxing) return '明るくなる途中なのに waxing が false';
    if (falling && state.waxing) return '暗くなる途中なのに waxing が true';
    return null;
}

function checkYears(root, years) {
    const page = openPage(root);
    const out = { drawn: 0, refused: 0, dateFaults: [], stateFaults: [], waxing: [], waning: [] };
    for (const y of years) {
        for (let m = 0; m <= 13; m++) {
            for (let d = 0; d <= 32; d++) {
                page.fields.year.value = String(y);
                page.fields.month.value = String(m);
                page.fields.day.value = String(d);
                page.alerts.length = 0;
                page.svg.children.length = 0;
                page.click();
                const accepted = page.alerts.length === 0 && page.svg.children.length > 0;
                if (accepted !== shouldAccept(y, m, d)) {
                    out.dateFaults.push({ date: [y, m, d], accepted, error: page.errors.at(-1) });
                }
                if (!accepted) {
                    out.refused++;
                    continue;
                }
                out.drawn++;
                const state = page.getMoonState(y, m, d);
                const wrongState = stateFault(page, y, m, d, state);
                if (wrongState) out.stateFaults.push({ date: [y, m, d], reason: wrongState });
                const fault = drawingFault(page.svg, state);
                if (fault) {
                    out[state.waxing ? 'waxing' : 'waning'].push({
                        date: [y, m, d], age: state.age, illuminated: state.illuminated, ...fault,
                    });
                }
            }
        }
    }
    return out;
}

async function main() {
    const flag = process.argv.indexOf('--root');
    const here = path.dirname(fileURLToPath(import.meta.url));
    const root = path.resolve(flag > 0 ? process.argv[flag + 1] : path.join(here, '../../..'));
    const count = Math.max(1, Math.min(8, Math.floor(os.availableParallelism() / 2)));
    const shards = Array.from({ length: count }, () => []);
    for (let y = YEARS[0]; y <= YEARS[1]; y++) shards[(y - YEARS[0]) % count].push(y);
    const parts = await Promise.all(shards.map((years) => new Promise((resolve, reject) => {
        const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { root, years } });
        worker.once('message', resolve);
        worker.once('error', reject);
    })));
    const broken = parts.find((p) => p.modelError);
    if (broken) {
        console.log(`検査を直す必要がある: ${broken.modelError}`);
        process.exitCode = 2;
        return;
    }
    const byDate = (a, b) => a.date[0] - b.date[0] || a.date[1] - b.date[1] || a.date[2] - b.date[2];
    const merge = (key) => parts.flatMap((p) => p[key]).sort(byDate);
    const sum = (key) => parts.reduce((n, p) => n + p[key], 0);
    const [dateFaults, stateFaults, waxing, waning] = ['dateFaults', 'stateFaults', 'waxing', 'waning'].map(merge);
    const pct = (v) => `${(v * 100).toFixed(1)}%`;
    console.log(`調べた入力: ${sum('drawn') + sum('refused')} 組(描いた日付 ${sum('drawn')}、断った入力 ${sum('refused')})`);
    console.log(`受け付ける日付の誤り: ${dateFaults.length}`);
    for (const f of dateFaults.slice(0, 5)) {
        console.log(`  ${f.date.join('-')} を${f.accepted ? '受け付けた' : '断った'} ${f.error ?? ''}`);
    }
    console.log(`月齢・満ち欠けの向きの誤り: ${stateFaults.length}`);
    for (const f of stateFaults.slice(0, 5)) console.log(`  ${f.date.join('-')} ${f.reason}`);
    for (const [label, list] of [['満ちる月(waxing)', waxing], ['欠ける月(waning)', waning]]) {
        console.log(`${label}の絵の誤り: ${list.length}`);
        const step = Math.max(1, Math.floor(list.length / 5));
        for (const f of list.filter((_, i) => i % step === 0).slice(0, 5)) {
            console.log(`  ${f.date.join('-')} 月齢 ${f.age.toFixed(1)}: 計算は ${pct(f.illuminated)} 明るい、絵は ${pct(f.share)}${f.sizeOk ? '(広さは合うが左右の位置が違う)' : ''}`);
        }
    }
    const failed = dateFaults.length + stateFaults.length + waxing.length + waning.length > 0;
    console.log(failed ? '結果: 不一致あり' : '結果: すべて一致');
    process.exitCode = failed ? 1 : 0;
}

if (isMainThread) {
    await main();
} else {
    try {
        parentPort.postMessage(checkYears(workerData.root, workerData.years));
    } catch (error) {
        if (!(error instanceof ModelError)) throw error;
        parentPort.postMessage({ modelError: error.message });
    }
}
