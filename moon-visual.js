/**
 * 月相可視化モジュール
 * 
 * SVGを使用して月の満ち欠けを描画します。
 * 天文学的に正確な月相の表示を実現。
 * 
 * @author 気仙沼星空観望会実行委員会
 * @version 1.0.0
 */

// === 描画定数 ===
const VISUALIZATION_CONSTANTS = {
    /** 輪郭サンプル点数（滑らかさ） */
    CONTOUR_POINTS: 240,

    /** 平均朔望月長（日） - 描画計算用 */
    SYNODIC_MONTH: 29.530588853,

    /** SVGビューポート半径 */
    VIEWPORT_RADIUS: 240,

    /** 月の輪郭計算範囲 */
    ANGLE_RANGE: {
        TOP: Math.PI / 2,
        BOTTOM: -Math.PI / 2
    }
};

/**
 * 月相SVGパスの生成
 * 
 * @param {number} moonAge - 月齢（日）
 * @param {boolean} [forceWaxing] - 強制的な上弦/下弦指定（通常は自動判定）
 * @returns {Object} SVGパス情報とメタデータ
 */
function generateMoonPhasePath(moonAge, forceWaxing = null) {
    const normalizedAge = moonAge % VISUALIZATION_CONSTANTS.SYNODIC_MONTH;

    // 位相角の計算（0が新月、πが満月）
    const phaseAngle = (normalizedAge * 2 * Math.PI) / VISUALIZATION_CONSTANTS.SYNODIC_MONTH;

    // 上弦期/下弦期の自動判定
    const isWaxingPhase = forceWaxing !== null
        ? forceWaxing
        : normalizedAge < (VISUALIZATION_CONSTANTS.SYNODIC_MONTH / 2);

    // 月相の幾何学的パラメータ
    const terminatorPosition = Math.cos(phaseAngle);
    const contourPoints = generateContourPoints(terminatorPosition, isWaxingPhase);

    // SVGパス文字列の生成
    const pathString = createSVGPathString(contourPoints);

    return {
        pathData: pathString,
        phaseAngle: phaseAngle,
        isWaxing: isWaxingPhase,
        illuminationFraction: (1 - Math.cos(phaseAngle)) / 2
    };
}

/**
 * 月の輪郭点を生成
 * 
 * @param {number} terminatorPos - 明暗境界線の位置（cosφ）
 * @param {boolean} isWaxing - 上弦期かどうか
 * @returns {Array<Array<number>>} 輪郭点の配列
 */
function generateContourPoints(terminatorPos, isWaxing) {
    const { VIEWPORT_RADIUS: radius, CONTOUR_POINTS: pointCount, ANGLE_RANGE } = VISUALIZATION_CONSTANTS;

    // 各輪郭線の点群を準備
    const rightLimb = [];   // 右外周
    const leftLimb = [];    // 左外周
    const terminator = [];  // 明暗境界線

    // 輪郭点の計算
    for (let i = 0; i <= pointCount; i++) {
        const angle = ANGLE_RANGE.TOP + (ANGLE_RANGE.BOTTOM - ANGLE_RANGE.TOP) * (i / pointCount);
        const y = radius * Math.sin(angle);
        const cosAngle = Math.cos(angle);

        // 各線の座標計算
        const xRight = radius * cosAngle;
        const xLeft = -xRight;
        const xTerminator = radius * terminatorPos * cosAngle;

        rightLimb.push([xRight, -y]);
        leftLimb.push([xLeft, -y]);
        terminator.push([xTerminator, -y]);
    }

    return createMoonShapePath(rightLimb, leftLimb, terminator, isWaxing);
}

/**
 * 月相に応じた描画パスを作成
 * 
 * @param {Array} rightLimb - 右外周点群
 * @param {Array} leftLimb - 左外周点群 
 * @param {Array} terminator - 明暗境界線点群
 * @param {boolean} isWaxing - 上弦期かどうか
 * @returns {Array<Array<number>>} 描画パス座標
 */
function createMoonShapePath(rightLimb, leftLimb, terminator, isWaxing) {
    const pathPoints = [];
    const pointCount = VISUALIZATION_CONSTANTS.CONTOUR_POINTS;

    if (isWaxing) {
        // 上弦期：右側から明るくなる
        // パス: 明暗境界線 → 右外周
        for (let i = 0; i <= pointCount; i++) {
            pathPoints.push(terminator[i]);
        }
        for (let i = pointCount; i >= 0; i--) {
            pathPoints.push(rightLimb[i]);
        }
    } else {
        // 下弦期：右側から暗くなる（左側が明るい）
        // 明暗境界線を左右反転して右から影が増える表現を実現
        const reversedTerminator = terminator.map(([x, y]) => [-x, y]);

        // パス: 反転明暗境界線 → 左外周
        for (let i = 0; i <= pointCount; i++) {
            pathPoints.push(reversedTerminator[i]);
        }
        for (let i = pointCount; i >= 0; i--) {
            pathPoints.push(leftLimb[i]);
        }
    }

    return pathPoints;
}

/**
 * 座標配列からSVGパス文字列を生成
 * 
 * @param {Array<Array<number>>} points - 座標点の配列
 * @returns {string} SVGパス文字列
 */
function createSVGPathString(points) {
    return points
        .map((point, index) => {
            const [x, y] = point;
            const command = index === 0 ? 'M' : 'L';
            return `${command} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ') + ' Z';
}

/**
 * 月相SVGの更新
 * 
 * @param {SVGElement} svgElement - 対象のSVG要素
 * @param {number} moonAge - 月齢（日）
 * @param {boolean} [forceWaxing] - 強制的な上弦/下弦指定
 * @returns {Object|null} 描画結果情報
 */
function updateMoonVisual(svgElement, moonAge, forceWaxing = null) {
    console.log('月相描画開始:', { moonAge, forceWaxing });

    // 入力検証
    if (!svgElement || !(svgElement instanceof SVGElement)) {
        console.error('無効なSVG要素:', svgElement);
        return null;
    }

    try {
        // 月相パスの生成
        const moonPathInfo = generateMoonPhasePath(moonAge, forceWaxing);
        console.log('SVGパス生成完了:', { pathLength: moonPathInfo.pathData.length });

        // 既存内容のクリア
        clearSVGContent(svgElement);

        // 月の描画要素を作成
        const drawingElements = createMoonElements(moonPathInfo);

        // SVGに要素を追加
        drawingElements.forEach(element => svgElement.appendChild(element));

        console.log('月相描画完了');
        return {
            phaseAngle: moonPathInfo.phaseAngle,
            isWaxing: moonPathInfo.isWaxing,
            illumination: moonPathInfo.illuminationFraction
        };

    } catch (error) {
        console.error('月相描画エラー:', error);
        return null;
    }
}

/**
 * SVG内容をクリア
 * 
 * @param {SVGElement} svgElement - 対象のSVG要素
 */
function clearSVGContent(svgElement) {
    while (svgElement.firstChild) {
        svgElement.removeChild(svgElement.firstChild);
    }
}

/**
 * 月の描画要素を作成
 * 
 * @param {Object} moonPathInfo - 月相パス情報
 * @returns {Array<SVGElement>} SVG要素の配列
 */
function createMoonElements(moonPathInfo) {
    const elements = [];
    const radius = VISUALIZATION_CONSTANTS.VIEWPORT_RADIUS;

    // CSS変数から色を取得（フォールバック付き）
    const lightColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--light')?.trim() || '#ffd700';
    const shadowColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--shadow')?.trim() || '#000000';

    // 1. 背景円（影の部分）
    const backgroundCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    backgroundCircle.setAttribute('cx', 0);
    backgroundCircle.setAttribute('cy', 0);
    backgroundCircle.setAttribute('r', radius);
    backgroundCircle.setAttribute('fill', shadowColor);
    elements.push(backgroundCircle);

    // 2. 明るい部分（月相パス）
    const illuminatedPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    illuminatedPath.setAttribute('d', moonPathInfo.pathData);
    illuminatedPath.setAttribute('fill', lightColor);
    elements.push(illuminatedPath);

    return elements;
}

// === 初期化処理 ===
document.addEventListener('DOMContentLoaded', () => {
    console.log('月相可視化モジュール初期化完了');
});