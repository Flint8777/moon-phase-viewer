/**
 * 月齢計算モジュール
 * 
 * 天文学的計算に基づいて月齢と月相を算出します。
 * Pythonのephem.Moonライブラリの計算ロジックを参考に実装。
 * 
 * @author 気仙沼星空観望会実行委員会
 * @version 1.0.0
 */

// === 定数定義 ===
const ASTRONOMICAL_CONSTANTS = {
    /** 平均朔望月長（日） */
    SYNODIC_MONTH: 29.530588853,

    /** J2000.0エポック（ユリウス日） */
    J2000_EPOCH: 2451545.0,

    /** 角度変換定数 */
    RAD_TO_DEG: 180 / Math.PI,
    DEG_TO_RAD: Math.PI / 180,

    /** 計算基準時刻（日本時間19:00 = UTC 10:00） */
    CALCULATION_HOUR_UTC: 10
};

/**
 * 太陽の黄経を計算（VSOP87理論の簡易版）
 * 
 * @param {Date} date - UTC日時
 * @returns {number} 太陽の黄経（ラジアン）
 */
function calculateSunLongitude(date) {
    const jd = convertToJulianDate(date);
    const centuries = (jd - ASTRONOMICAL_CONSTANTS.J2000_EPOCH) / 36525;

    // 平均黄経（度）
    const meanLongitude = 280.46646 + 36000.76983 * centuries + 0.0003032 * centuries * centuries;

    // 平均近点角（度）
    const meanAnomaly = 357.52911 + 35999.05029 * centuries - 0.0001537 * centuries * centuries;

    // 地心黄経の計算（主要項のみ）
    const geocentricLongitude = meanLongitude
        + 1.914602 * Math.sin(meanAnomaly * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD)
        + 0.019993 * Math.sin(2 * meanAnomaly * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD)
        + 0.000289 * Math.sin(3 * meanAnomaly * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD);

    return geocentricLongitude * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD;
}

/**
 * 月の黄経を計算（ELP2000理論の簡易版）
 * 
 * @param {Date} date - UTC日時
 * @returns {number} 月の黄経（ラジアン）
 */
function calculateMoonLongitude(date) {
    const jd = convertToJulianDate(date);
    const centuries = (jd - ASTRONOMICAL_CONSTANTS.J2000_EPOCH) / 36525;

    // 月の平均黄経（度）
    const meanLongitude = 218.3164477 + 481267.88123421 * centuries
        - 0.0015786 * centuries * centuries
        + centuries * centuries * centuries / 538841
        - centuries * centuries * centuries * centuries / 65194000;

    // 太陽の平均近点角（度）
    const sunMeanAnomaly = 357.52911 + 35999.05029 * centuries - 0.0001537 * centuries * centuries;

    // 月の平均近点角（度）
    const moonMeanAnomaly = 134.96340251 + 477198.867398 * centuries
        + 0.008997 * centuries * centuries
        + centuries * centuries * centuries / 69699
        - centuries * centuries * centuries * centuries / 14712000;

    // 月と太陽の平均黄経差（度）
    const meanElongation = 297.85036 + 445267.111480 * centuries
        - 0.0019142 * centuries * centuries
        + centuries * centuries * centuries / 189474;

    // 主要な摂動項を適用
    const perturbedLongitude = meanLongitude
        + 6.288889 * Math.sin(moonMeanAnomaly * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD)
        + 1.274018 * Math.sin((2 * meanElongation - moonMeanAnomaly) * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD)
        + 0.658309 * Math.sin(2 * meanElongation * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD)
        + 0.213616 * Math.sin(2 * moonMeanAnomaly * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD);

    return perturbedLongitude * ASTRONOMICAL_CONSTANTS.DEG_TO_RAD;
}

/**
 * グレゴリオ暦からユリウス日への変換
 * 
 * @param {Date} date - UTC日時
 * @returns {number} ユリウス日
 */
function convertToJulianDate(date) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const hour = date.getUTCHours();
    const minute = date.getUTCMinutes();
    const second = date.getUTCSeconds();

    // ユリウス日の計算式
    const julianDay = 367 * year
        - Math.floor(7 * (year + Math.floor((month + 9) / 12)) / 4)
        - Math.floor(3 * (Math.floor((year + (month - 9) / 7) / 100) + 1) / 4)
        + Math.floor(275 * month / 9)
        + day + 1721028.5
        + hour / 24.0
        + minute / 1440.0
        + second / 86400.0;

    return julianDay;
}

/**
 * 指定日付の月相情報を計算
 * 
 * @param {number} year - 西暦年（1900-2100）
 * @param {number} month - 月（1-12）
 * @param {number} day - 日（1-31）
 * @returns {Object} 月の状態情報
 * @returns {number} returns.age - 月齢（日）
 * @returns {number} returns.phase - 位相角（ラジアン）
 * @returns {number} returns.illuminated - 照度率（0-1）
 * @returns {boolean} returns.waxing - 上弦期かどうか
 */
function getMoonState(year, month, day) {
    // 計算基準時刻を作成（日本時間19:00 = UTC 10:00）
    const calculationDate = new Date(Date.UTC(
        year,
        month - 1,
        day,
        ASTRONOMICAL_CONSTANTS.CALCULATION_HOUR_UTC,
        0,
        0
    ));

    console.log('月相計算開始:', {
        inputDate: `${year}年${month}月${day}日 19:00 JST`,
        utcDate: calculationDate.toISOString()
    });

    // 太陽と月の黄経を計算
    const sunLongitude = calculateSunLongitude(calculationDate);
    const moonLongitude = calculateMoonLongitude(calculationDate);

    // 月と太陽の黄経差から離角を計算
    let elongation = (moonLongitude - sunLongitude) % (2 * Math.PI);
    if (elongation < 0) {
        elongation += 2 * Math.PI;
    }

    // 照度率の計算（0-1の範囲）
    const illuminationFraction = (1 - Math.cos(elongation)) / 2;

    // 月相の判定（離角π未満で上弦期）
    const isWaxing = elongation < Math.PI;

    // 月齢の計算（離角を朔望月で正規化）
    const ageInDays = (elongation * ASTRONOMICAL_CONSTANTS.SYNODIC_MONTH) / (2 * Math.PI);

    // 計算結果のログ出力
    console.log('月相計算結果:', {
        date: calculationDate.toISOString(),
        ageInDays: ageInDays.toFixed(3),
        elongationDegrees: (elongation * ASTRONOMICAL_CONSTANTS.RAD_TO_DEG).toFixed(1),
        illuminationPercent: (illuminationFraction * 100).toFixed(1),
        phase: isWaxing ? '上弦期' : '下弦期'
    });

    return {
        age: ageInDays,
        phase: elongation,
        illuminated: illuminationFraction,
        waxing: isWaxing
    };
}