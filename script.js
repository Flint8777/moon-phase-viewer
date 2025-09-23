/**
 * 気仙沼星空観望会 月齢チェッカー - メインアプリケーションコントローラー
 * 
 * 指定された日付の月相を計算し、視覚的に表示するWebアプリケーション。
 * 天文学的に正確な月齢計算とSVG描画による月相表示を提供。
 * 
 * @author 気仙沼星空観望会実行委員会
 * @version 1.0.0
 */

// === アプリケーション定数 ===
const APPLICATION_CONSTANTS = {
    /** 日付入力範囲制限 */
    DATE_LIMITS: {
        MIN_YEAR: 1900,
        MAX_YEAR: 2100,
        MIN_MONTH: 1,
        MAX_MONTH: 12,
        MIN_DAY: 1
    },

    /** DOM要素ID */
    ELEMENT_IDS: {
        YEAR_INPUT: 'year',
        MONTH_INPUT: 'month',
        DAY_INPUT: 'day',
        CHECK_BUTTON: 'check-moon',
        MOON_SVG: 'moonSvg',
        RESULT_SECTION: 'moon-result',
        RESULT_TITLE: 'result-title',
        MOON_AGE_DISPLAY: 'moon-age'
    },

    /** エラーメッセージ */
    ERROR_MESSAGES: {
        MISSING_DEPENDENCY: 'アプリケーションの依存モジュールが読み込まれていません',
        INVALID_DATE: '有効な日付を入力してください',
        CALCULATION_ERROR: '月齢の計算中にエラーが発生しました',
        INITIALIZATION_ERROR: 'アプリケーションの初期化中にエラーが発生しました',
        MISSING_SVG: 'SVG要素が見つかりません'
    }
};

/**
 * アプリケーション初期化
 * DOMロード完了時に実行される初期化プロセス
 */
function initializeApplication() {
    console.log('月齢チェッカー初期化開始...');

    try {
        // 依存関数の存在確認
        validateDependencies();

        // UI要素の初期設定
        initializeUserInterface();

        // イベントリスナーの設定
        setupEventListeners();

        // 初期月相表示
        performMoonPhaseCheck();

        console.log('月齢チェッカー初期化完了');

    } catch (error) {
        console.error('初期化エラー:', error);
        displayErrorMessage(APPLICATION_CONSTANTS.ERROR_MESSAGES.INITIALIZATION_ERROR, error.message);
    }
}

/**
 * 依存関数の存在確認
 * 必要なモジュールが正しく読み込まれているかチェック
 * 
 * @throws {Error} 依存関数が存在しない場合
 */
function validateDependencies() {
    const requiredFunctions = [
        { name: 'getMoonState', module: 'moon-data.js' },
        { name: 'updateMoonVisual', module: 'moon-visual.js' }
    ];

    for (const func of requiredFunctions) {
        if (typeof window[func.name] === 'undefined') {
            throw new Error(`${func.module} の ${func.name} 関数が読み込まれていません`);
        }
    }

    console.log('全ての依存関数が正常に読み込まれました');
}

/**
 * ユーザーインターフェースの初期化
 * 入力フィールドに今日の日付を設定
 */
function initializeUserInterface() {
    const today = new Date();
    const { year, month, day } = getCurrentDateComponents(today);

    setElementValue(APPLICATION_CONSTANTS.ELEMENT_IDS.YEAR_INPUT, year);
    setElementValue(APPLICATION_CONSTANTS.ELEMENT_IDS.MONTH_INPUT, month);
    setElementValue(APPLICATION_CONSTANTS.ELEMENT_IDS.DAY_INPUT, day);

    console.log('UI初期化完了:', { year, month, day });
}

/**
 * 現在日付の構成要素を取得
 * 
 * @param {Date} date - 対象の日付オブジェクト
 * @returns {Object} 年、月、日のオブジェクト
 */
function getCurrentDateComponents(date) {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate()
    };
}

/**
 * DOM要素の値を安全に設定
 * 
 * @param {string} elementId - 要素のID
 * @param {any} value - 設定する値
 */
function setElementValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.value = value;
    } else {
        console.warn(`要素が見つかりません: ${elementId}`);
    }
}

/**
 * イベントリスナーの設定
 * ボタンクリックイベントを登録
 */
function setupEventListeners() {
    const checkButton = document.getElementById(APPLICATION_CONSTANTS.ELEMENT_IDS.CHECK_BUTTON);
    if (checkButton) {
        checkButton.addEventListener('click', performMoonPhaseCheck);
        console.log('月齢確認ボタンのイベントリスナー設定完了');
    } else {
        console.error('月齢確認ボタンが見つかりません');
    }
}

/**
 * 月相チェックの実行
 * メイン処理関数 - 入力された日付の月齢を計算・表示
 */
function performMoonPhaseCheck() {
    console.log('月相チェック開始');

    try {
        // 入力データの取得と検証
        const dateInput = getValidatedDateInput();
        if (!dateInput) {
            return; // バリデーションエラーは内部で処理済み
        }

        // 月の状態計算
        const moonState = calculateMoonState(dateInput);

        // 月相の可視化更新
        updateMoonVisualization(moonState.age);

        // 結果表示の更新
        updateResultDisplay(dateInput, moonState);

        // 結果セクションの表示とスクロール
        showResultsSection();

        console.log('月相チェック完了');

    } catch (error) {
        console.error('月相チェックエラー:', error);
        displayErrorMessage(APPLICATION_CONSTANTS.ERROR_MESSAGES.CALCULATION_ERROR, error.message);
    }
}

/**
 * 入力日付の取得と検証
 * 
 * @returns {Object|null} 検証済み日付オブジェクト、またはnull（エラー時）
 */
function getValidatedDateInput() {
    const year = getIntegerInputValue(APPLICATION_CONSTANTS.ELEMENT_IDS.YEAR_INPUT);
    const month = getIntegerInputValue(APPLICATION_CONSTANTS.ELEMENT_IDS.MONTH_INPUT);
    const day = getIntegerInputValue(APPLICATION_CONSTANTS.ELEMENT_IDS.DAY_INPUT);

    console.log('入力値:', { year, month, day });

    if (!isValidDate(year, month, day)) {
        displayErrorMessage(APPLICATION_CONSTANTS.ERROR_MESSAGES.INVALID_DATE);
        return null;
    }

    return { year, month, day };
}

/**
 * 要素から整数値を安全に取得
 * 
 * @param {string} elementId - 要素のID
 * @returns {number} 整数値（取得できない場合はNaN）
 */
function getIntegerInputValue(elementId) {
    const element = document.getElementById(elementId);
    return element ? parseInt(element.value, 10) : NaN;
}

/**
 * 月の状態計算
 * 
 * @param {Object} dateInput - 日付入力オブジェクト
 * @returns {Object} 月の状態情報
 */
function calculateMoonState(dateInput) {
    const { year, month, day } = dateInput;
    const moonState = getMoonState(year, month, day);

    console.log('月の状態計算結果:', { year, month, day, ...moonState });
    return moonState;
}

/**
 * 月相可視化の更新
 * 
 * @param {number} moonAge - 月齢（日）
 */
function updateMoonVisualization(moonAge) {
    const moonSvg = document.getElementById(APPLICATION_CONSTANTS.ELEMENT_IDS.MOON_SVG);

    if (!moonSvg) {
        throw new Error(APPLICATION_CONSTANTS.ERROR_MESSAGES.MISSING_SVG);
    }

    const visualResult = updateMoonVisual(moonSvg, moonAge);
    if (!visualResult) {
        console.warn('月相描画に問題が発生しましたが、処理を続行します');
    }
}

/**
 * 結果表示の更新
 * 
 * @param {Object} dateInput - 日付入力
 * @param {Object} moonState - 月の状態
 */
function updateResultDisplay(dateInput, moonState) {
    const { year, month, day } = dateInput;

    // タイトル更新
    setElementText(
        APPLICATION_CONSTANTS.ELEMENT_IDS.RESULT_TITLE,
        `${year}年${month}月${day}日の月`
    );

    // 月齢表示更新
    setElementText(
        APPLICATION_CONSTANTS.ELEMENT_IDS.MOON_AGE_DISPLAY,
        `月齢: ${moonState.age.toFixed(1)}日`
    );
}

/**
 * DOM要素のテキスト内容を安全に設定
 * 
 * @param {string} elementId - 要素のID
 * @param {string} text - 設定するテキスト
 */
function setElementText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    } else {
        console.warn(`テキスト設定対象の要素が見つかりません: ${elementId}`);
    }
}

/**
 * 結果セクションの表示
 * 結果を表示してスムーズスクロールを実行
 */
function showResultsSection() {
    const resultSection = document.getElementById(APPLICATION_CONSTANTS.ELEMENT_IDS.RESULT_SECTION);

    if (resultSection) {
        resultSection.classList.remove('hidden');
        resultSection.scrollIntoView({ behavior: 'smooth' });
        console.log('結果セクション表示完了');
    } else {
        console.warn('結果セクションが見つかりません');
    }
}

/**
 * 日付の妥当性検証
 * 
 * @param {number} year - 年
 * @param {number} month - 月
 * @param {number} day - 日
 * @returns {boolean} 妥当な日付かどうか
 */
function isValidDate(year, month, day) {
    const { DATE_LIMITS } = APPLICATION_CONSTANTS;

    // 数値チェック
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
        console.warn('非数値の入力が検出されました:', { year, month, day });
        return false;
    }

    // 範囲チェック
    if (year < DATE_LIMITS.MIN_YEAR || year > DATE_LIMITS.MAX_YEAR) {
        console.warn('年の範囲外:', year);
        return false;
    }

    if (month < DATE_LIMITS.MIN_MONTH || month > DATE_LIMITS.MAX_MONTH) {
        console.warn('月の範囲外:', month);
        return false;
    }

    // 月の最大日数チェック
    const maxDaysInMonth = getDaysInMonth(year, month);
    if (day < DATE_LIMITS.MIN_DAY || day > maxDaysInMonth) {
        console.warn('日の範囲外:', { day, maxDaysInMonth });
        return false;
    }

    return true;
}

/**
 * 指定年月の日数を取得
 * 
 * @param {number} year - 年
 * @param {number} month - 月
 * @returns {number} その月の日数
 */
function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
}

/**
 * エラーメッセージの表示
 * 
 * @param {string} message - 主要メッセージ
 * @param {string} [detail] - 詳細メッセージ（オプション）
 */
function displayErrorMessage(message, detail = '') {
    const fullMessage = detail ? `${message}: ${detail}` : message;
    alert(fullMessage);
    console.error('エラー表示:', fullMessage);
}

// === アプリケーション起動処理 ===
document.addEventListener('DOMContentLoaded', initializeApplication);