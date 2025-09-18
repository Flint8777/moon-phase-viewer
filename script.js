/**
 * 気仙沼星空観望会 - 月齢チェッカー
 * メインスクリプト
 */

// DOMロード完了時の初期化
document.addEventListener('DOMContentLoaded', function () {
    try {
        console.log('月齢チェッカー初期化中...');

        if (typeof getMoonState === 'undefined') {
            throw new Error('moon-data.js が読み込まれていません');
        }
        if (typeof updateMoonVisual === 'undefined') {
            throw new Error('moon-visual.js が読み込まれていません');
        }
        console.log('必要な関数が正しく読み込まれました');

        // 今日の日付をデフォルトに設定
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth() + 1;
        const currentDay = today.getDate();

        document.getElementById('year').value = currentYear;
        document.getElementById('month').value = currentMonth;
        document.getElementById('day').value = currentDay;

        // 月齢確認ボタンのイベントリスナー
        document.getElementById('check-moon').addEventListener('click', function () {
            checkMoonPhase();
        });

        // 初期表示として今日の月齢を表示
        checkMoonPhase();
    } catch (error) {
        console.error('初期化エラー:', error);
        alert('アプリケーションの初期化中にエラーが発生しました: ' + error.message);
    }
});

/**
 * 月齢チェッカーのメイン関数
 * 入力された日付の月齢を計算して表示
 */
function checkMoonPhase() {
    console.log('checkMoonPhase called');

    try {
        // 入力値の取得
        const year = parseInt(document.getElementById('year').value);
        const month = parseInt(document.getElementById('month').value);
        const day = parseInt(document.getElementById('day').value);

        console.log('Input values:', { year, month, day });

        // 入力値のバリデーション
        if (!validateDate(year, month, day)) {
            alert('有効な日付を入力してください');
            return;
        }

        // 月の状態を計算
        const moonState = getMoonState(year, month, day);
        console.log('月の状態計算結果:', { year, month, day, ...moonState }); // デバッグ用

        // 月の描画更新
        const moonSvg = document.getElementById('moonSvg');
        if (!moonSvg) {
            console.error('moonSvg要素が見つかりません');
            return;
        }
        updateMoonVisual(moonSvg, moonState.age, moonState.waxing);

        // 結果表示
        document.getElementById('result-title').textContent = `${year}年${month}月${day}日の月`;
        document.getElementById('moon-age').textContent = `月齢: ${moonState.age.toFixed(1)}日`;

        // 結果セクションの表示
        const resultSection = document.getElementById('moon-result');
        resultSection.classList.remove('hidden');
        console.log('Result section displayed');

        // 結果へスムーズにスクロール
        document.getElementById('moon-result').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('checkMoonPhase エラー:', error);
        alert('月齢の計算中にエラーが発生しました: ' + error.message);
    }
}

/**
 * 月の出没時刻を計算（近似値）
 */
function calculateMoonTimes(date, age) {
    const normalizedAge = age % 29.530589;
    const moonRiseHour = (normalizedAge * 0.8 + 6) % 24;
    const moonSetHour = (moonRiseHour + 12) % 24;

    return {
        rise: `${Math.floor(moonRiseHour).toString().padStart(2, '0')}:${Math.floor((moonRiseHour % 1) * 60).toString().padStart(2, '0')}頃`,
        set: `${Math.floor(moonSetHour).toString().padStart(2, '0')}:${Math.floor((moonSetHour % 1) * 60).toString().padStart(2, '0')}頃`
    };
}

/**
 * 日付のバリデーション
 */
function validateDate(year, month, day) {
    // 数値チェック
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
        return false;
    }

    // 範囲チェック
    if (year < 1900 || year > 2100) {
        return false;
    }

    if (month < 1 || month > 12) {
        return false;
    }

    // 各月の最大日数を取得
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
        return false;
    }

    return true;
}