/**
 * 月齢データ
 * Pythonのephem.Moonの計算ロジックを参考に実装
 */

// 平均朔望月長（日）
const SYNODIC_MONTH = 29.530588853;

// 定数
const RAD_TO_DEG = 180 / Math.PI;
const DEG_TO_RAD = Math.PI / 180;

/**
 * 太陽の黄経を計算（簡易版）
 * @param {Date} date - UTC日時
 * @returns {number} 太陽の黄経（ラジアン）
 */
function getSunLongitude(date) {
    // J2000.0からの経過日数
    const jd = getJulianDate(date);
    const t = (jd - 2451545.0) / 36525;  // 世紀数

    // 平均黄経（度）
    const L = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;

    // 平均近点角（度）
    const M = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;

    // 地心黄経（度）
    const lambda = L + 1.914602 * Math.sin(M * DEG_TO_RAD)
        + 0.019993 * Math.sin(2 * M * DEG_TO_RAD)
        + 0.000289 * Math.sin(3 * M * DEG_TO_RAD);

    return lambda * DEG_TO_RAD;
}

/**
 * 月の黄経を計算（簡易版）
 * @param {Date} date - UTC日時
 * @returns {number} 月の黄経（ラジアン）
 */
function getMoonLongitude(date) {
    // J2000.0からの経過日数
    const jd = getJulianDate(date);
    const t = (jd - 2451545.0) / 36525;  // 世紀数

    // 平均黄経（度）
    const Lp = 218.3164477 + 481267.88123421 * t
        - 0.0015786 * t * t
        + t * t * t / 538841
        - t * t * t * t / 65194000;

    // 平均近点角（度）
    const M = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;
    const Mp = 134.96340251 + 477198.867398 * t
        + 0.008997 * t * t
        + t * t * t / 69699
        - t * t * t * t / 14712000;

    // 離角（度）
    const D = 297.85036 + 445267.111480 * t
        - 0.0019142 * t * t
        + t * t * t / 189474;

    // 主要な摂動項
    const lambda = Lp + 6.288889 * Math.sin(Mp * DEG_TO_RAD)
        + 1.274018 * Math.sin((2 * D - Mp) * DEG_TO_RAD)
        + 0.658309 * Math.sin(2 * D * DEG_TO_RAD)
        + 0.213616 * Math.sin(2 * Mp * DEG_TO_RAD);

    return lambda * DEG_TO_RAD;
}

/**
 * ユリウス日を計算
 * @param {Date} date - UTC日時
 * @returns {number} ユリウス日
 */
function getJulianDate(date) {
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    const h = date.getUTCHours();
    const min = date.getUTCMinutes();
    const sec = date.getUTCSeconds();

    const jd = 367 * y
        - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4)
        - Math.floor(3 * (Math.floor((y + (m - 9) / 7) / 100) + 1) / 4)
        + Math.floor(275 * m / 9)
        + d + 1721028.5
        + h / 24.0
        + min / 1440.0
        + sec / 86400.0;
    return jd;
}

/**
 * 月齢と関連情報を計算
 * @param {number} year - 西暦年
 * @param {number} month - 月(1-12)
 * @param {number} day - 日(1-31)
 * @returns {Object} 月の状態情報
 */
function getMoonState(year, month, day) {
    // 日本時間の19時（UTC+9）を基準に
    const date = new Date(Date.UTC(year, month - 1, day, 10, 0)); // JST 19:00 = UTC 10:00
    console.log('計算開始:', date.toISOString());

    // 太陽と月の黄経を計算
    const sunLong = getSunLongitude(date);
    const moonLong = getMoonLongitude(date);

    // 位相角を計算（月と太陽の黄経差）
    let elongation = (moonLong - sunLong) % (2 * Math.PI);
    if (elongation < 0) elongation += 2 * Math.PI;

    // 照度率を計算
    const illuminated = (1 - Math.cos(elongation)) / 2;

    // 月が満ち欠けしているかの判定（離角が180度未満なら満ちている）
    const waxing = elongation < Math.PI;

    // 月齢を計算（位相角から近似）
    const age = (elongation * SYNODIC_MONTH) / (2 * Math.PI);

    console.log('月の状態:', {
        date: date.toISOString(),
        age,
        elongation: elongation * RAD_TO_DEG,
        illuminated,
        waxing
    });

    return {
        age: age,              // 月齢（日）
        phase: elongation,     // 位相角（ラジアン）
        illuminated,           // 照度率（0-1）
        waxing                 // true=上弦側（右が明）, false=下弦側（左が明）
    };
}