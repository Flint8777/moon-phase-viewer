/**
 * 気仙沼星空観望会 - 月齢チェッカー
 * メインスクリプト
 */

document.addEventListener('DOMContentLoaded', function () {
    try {
        if (typeof getMoonState === 'undefined') {
            throw new Error('moon-data.js が読み込まれていません');
        }
        if (typeof updateMoonVisual === 'undefined') {
            throw new Error('moon-visual.js が読み込まれていません');
        }

        // ロゴ画像読み込み失敗時にフォールバックテキストへ切り替え
        const logo = document.getElementById('header-logo');
        if (logo) {
            logo.addEventListener('error', function () {
                logo.style.display = 'none';
                const fallback = logo.nextElementSibling;
                if (fallback) {
                    fallback.style.display = 'block';
                }
            });
        }

        // 今日の日付をデフォルトに設定
        const today = new Date();
        document.getElementById('year').value = today.getFullYear();
        document.getElementById('month').value = today.getMonth() + 1;
        document.getElementById('day').value = today.getDate();

        document.getElementById('check-moon').addEventListener('click', function () {
            checkMoonPhase();
        });

        checkMoonPhase();
    } catch (error) {
        console.error('初期化エラー:', error);
        alert('アプリケーションの初期化に失敗しました。ページを再読み込みしてください。');
    }
});

/**
 * 月齢チェッカーのメイン関数
 * 入力された日付の月齢を計算して表示
 */
function checkMoonPhase() {
    try {
        const year = parseInt(document.getElementById('year').value);
        const month = parseInt(document.getElementById('month').value);
        const day = parseInt(document.getElementById('day').value);

        if (!validateDate(year, month, day)) {
            alert('有効な日付を入力してください');
            return;
        }

        const moonState = getMoonState(year, month, day);

        const moonSvg = document.getElementById('moonSvg');
        if (!moonSvg) {
            console.error('moonSvg要素が見つかりません');
            return;
        }
        updateMoonVisual(moonSvg, moonState.age, moonState.waxing);

        document.getElementById('result-title').textContent = `${year}年${month}月${day}日の月`;
        document.getElementById('moon-age').textContent = `月齢: ${moonState.age.toFixed(1)}日`;

        const resultSection = document.getElementById('moon-result');
        resultSection.classList.remove('hidden');

        document.getElementById('moon-result').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('checkMoonPhase エラー:', error);
        alert('月齢の計算中にエラーが発生しました。入力内容をご確認ください。');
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
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
        return false;
    }

    if (year < 1900 || year > 2100) {
        return false;
    }

    if (month < 1 || month > 12) {
        return false;
    }

    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
        return false;
    }

    return true;
}
