// 月の満ち欠けを描画するための定数と関数
const NPTS = 240;         // 輪郭サンプル点数（滑らかさ）
const SYNODIC_MONTH_VISUAL = 29.530588853; // 平均朔望月長（日）

function buildPath(age, isWaxing = true) {
    // 月齢から位相角を計算（近似）
    const phi = (age * 2 * Math.PI) / SYNODIC_MONTH_VISUAL;
    const c = Math.cos(phi);                         // cosφ
    const waxing = isWaxing;                        // 上弦/下弦の判定を外部から受け取る

    // 半径はビューに合わせて決定
    const R = 240; // viewBox 半径

    // 曲線サンプル θ: [-π/2, π/2]
    const top = Math.PI / 2;   // θ=+π/2 -> y=+R
    const bot = -Math.PI / 2;
    const steps = NPTS;

    const limbR = [];  // 右側の外周（右リム）
    const limbL = [];  // 左側の外周（左リム）
    const term = [];   // 終端（terminator）

    for (let i = 0; i <= steps; i++) {
        const t = top + (bot - top) * (i / steps);
        const y = R * Math.sin(t);
        const xr = R * Math.cos(t);  // 右外周 x
        const xl = -xr;              // 左外周 x
        const xt = R * c * Math.cos(t); // 終端 x
        limbR.push([xr, -y]);
        limbL.push([xl, -y]);
        term.push([xt, -y]);
    }

    // Path 構築
    const pts = [];
    if (waxing) {
        // 終端 → 下 → 右リム → 上
        for (let i = 0; i <= steps; i++) pts.push(term[i]);
        for (let i = steps; i >= 0; i--) pts.push(limbR[i]);
    } else {
        // 左リム → 下 → 終端 → 上
        for (let i = 0; i <= steps; i++) pts.push(limbL[i]);
        for (let i = steps; i >= 0; i--) pts.push(term[i]);
    }

    // SVGのpath要素のd属性に変換
    const d = pts.map((p, i) =>
    (i ? `L ${p[0].toFixed(2)} ${p[1].toFixed(2)}` :
        `M ${p[0].toFixed(2)} ${p[1].toFixed(2)}`)).join(' ') + ' Z';

    return { d, phi, waxing };
}

function updateMoonVisual(svg, age, isWaxing = true) {
    console.log('updateMoonVisual called:', { age, isWaxing });

    if (!svg || !(svg instanceof SVGElement)) {
        console.error('Invalid SVG element:', svg);
        return;
    }

    const { d } = buildPath(age, isWaxing);
    const R = 240; // circle radius
    console.log('SVG path data:', d);

    // 既存の内容をクリア
    while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
    }

    try {
        // CSS変数から色を取得（フォールバック付き）
        const lightColor = getComputedStyle(document.documentElement).getPropertyValue('--light')?.trim() || '#ffd700';
        const shadowColor = getComputedStyle(document.documentElement).getPropertyValue('--shadow')?.trim() || '#000000';

        // 背景の丸（影）
        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bg.setAttribute('cx', 0);
        bg.setAttribute('cy', 0);
        bg.setAttribute('r', R);
        bg.setAttribute('fill', shadowColor);
        svg.appendChild(bg);

        // 明るい部分
        const lit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        lit.setAttribute('d', d);
        lit.setAttribute('fill', lightColor);
        svg.appendChild(lit);

        // 外枠
        const rim = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        rim.setAttribute('cx', 0);
        rim.setAttribute('cy', 0);
        rim.setAttribute('r', R);
        rim.setAttribute('fill', 'none');
        rim.setAttribute('stroke', 'rgba(255,255,255,0.18)');
        rim.setAttribute('stroke-width', '1');
        svg.appendChild(rim);
        console.log('SVG elements created successfully');

        return { phi: (age * 2 * Math.PI) / SYNODIC_MONTH, waxing: isWaxing };
    } catch (error) {
        console.error('SVG creation error:', error);
        return null;
    }
}

// サンプル月相の描画
document.addEventListener('DOMContentLoaded', () => {
    // ページ読み込み時は特に何もしない
});