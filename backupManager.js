
/* =========================================================
   backupManager.js
   Double Bite!! データ引継ぎ
   Smash!!!! UI統合版

   ・バックアップデータ収集
   ・gzip圧縮
   ・QRコード生成
   ・QRコード画像保存
   ・QRコード読み取り
   ・バックアップデータ検証
   ・保存済み釣果の選択式統合と対象データの上書き復元
   ・復元失敗時のロールバック
   ・独自確認／通知／完了モーダル
========================================================= */

(function () {

    "use strict";

    // ==========================================
    // バックアップ設定
    // ==========================================

    const BACKUP_FORMAT = "double-bite-backup";
    const BACKUP_VERSION = 1;
    const QR_PREFIX = "DBBACKUP1:";

    // バックアップ対象の固定キー
    const BACKUP_KEYS = [
        "soloRecords",
        "sasoiCatchRecordHighScores",
        "sasoiClearHistory_v1",
        "partnerMindTrips",
        "partnerMindMemory",
        "partnerMindConversation"
    ];

    // 興味ゲージHIGHのキー接頭辞
    const GAUGE_HIGH_PREFIX = "sasoiGaugeHighScore_";


    // ==========================================
    // 管理対象キーの判定
    // ==========================================

    function isManagedKey(key) {

        if (BACKUP_KEYS.includes(key)) {
            return true;
        }

        return (
            typeof key === "string" &&
            key.startsWith(GAUGE_HIGH_PREFIX) &&
            key.length > GAUGE_HIGH_PREFIX.length
        );

    }


    // ==========================================
    // バックアップ対象データの収集
    // ==========================================

    function collectData() {

        const data = {};

        BACKUP_KEYS.forEach(function (key) {

            const value = localStorage.getItem(key);

            if (value !== null) {
                data[key] = value;
            }

        });

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (
                key &&
                key.startsWith(GAUGE_HIGH_PREFIX) &&
                key.length > GAUGE_HIGH_PREFIX.length
            ) {

                const value = localStorage.getItem(key);

                if (value !== null) {
                    data[key] = value;
                }

            }

        }

        return data;

    }


    // ==========================================
    // 現在の管理対象キー一覧
    // ==========================================

    function getManagedKeys() {

        const keys = [];

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (key && isManagedKey(key)) {
                keys.push(key);
            }

        }

        return keys;

    }


    // ==========================================
    // バックアップデータ生成
    // ==========================================

    function createBackup() {

        try {

            const data = collectData();

            const backup = {
                format: BACKUP_FORMAT,
                version: BACKUP_VERSION,
                createdAt: new Date().toISOString(),
                data: data
            };

            validateBackup(backup);
            const json = JSON.stringify(backup);

            const bytes = new TextEncoder().encode(json);

            if (
                !window.fflate ||
                typeof window.fflate.gzipSync !== "function"
            ) {
                throw new Error(
                    "圧縮ライブラリ fflate が読み込まれていません。"
                );
            }

            const compressed = window.fflate.gzipSync(bytes, {
                level: 9
            });

            let binary = "";

            compressed.forEach(function (byte) {
                binary += String.fromCharCode(byte);
            });

            const base64 = btoa(binary);

            return {
                success: true,
                json: json,
                compressedData: base64,
                originalSize: bytes.length,
                compressedSize: compressed.length,
                dataCount: Object.keys(data).length,
                createdAt: backup.createdAt
            };

        } catch (error) {

            console.error(
                "バックアップデータ生成エラー:",
                error
            );

            return {
                success: false,
                error: error.message ||
                    "バックアップの作成に失敗しました。"
            };

        }

    }


    // ==========================================
    // バックアップ情報取得
    // ==========================================

    function getBackupInfo(backup) {

        if (backup && backup.data) {

            return {
                createdAt: backup.createdAt,
                version: backup.version,
                dataCount: Object.keys(backup.data).length,
                keys: Object.keys(backup.data)
            };

        }

        const data = collectData();

        return {
            dataCount: Object.keys(data).length,
            keys: Object.keys(data)
        };

    }


    // ==========================================
    // バックアップデータ検証
    // ==========================================

    function validateBackup(backup) {

        if (
            !backup ||
            typeof backup !== "object" ||
            Array.isArray(backup)
        ) {
            throw new Error(
                "バックアップデータがありません。"
            );
        }

        if (backup.format !== BACKUP_FORMAT) {
            throw new Error(
                "Double Bite!!用のバックアップ形式ではありません。"
            );
        }

        if (backup.version !== BACKUP_VERSION) {
            throw new Error(
                "対応していないバックアップバージョンです。"
            );
        }

        if (
            typeof backup.createdAt !== "string" ||
            !Number.isFinite(Date.parse(backup.createdAt))
        ) {
            throw new Error(
                "バックアップ日時が正しくありません。"
            );
        }

        if (
            !backup.data ||
            typeof backup.data !== "object" ||
            Array.isArray(backup.data)
        ) {
            throw new Error(
                "バックアップデータの構造が正しくありません。"
            );
        }

        const keys = Object.keys(backup.data);

        if (keys.length > 1000) {
            throw new Error(
                "バックアップのデータ件数が多すぎます。"
            );
        }

        keys.forEach(function (key) {

            if (!isManagedKey(key)) {
                throw new Error(
                    "バックアップに対象外のキーが含まれています: " + key
                );
            }

            const value = backup.data[key];

            if (typeof value !== "string") {
                throw new Error(
                    "保存データの形式が正しくありません: " + key
                );
            }

            let parsed;

            try {
                parsed = JSON.parse(value);
            } catch (error) {
                throw new Error(
                    "JSONデータが破損しています: " + key
                );
            }

            biteStore.validate(key, value);

            // 興味ゲージHIGHは数値
            if (key.startsWith(GAUGE_HIGH_PREFIX)) {

                if (
                    typeof parsed !== "number" ||
                    !Number.isFinite(parsed) ||
                    parsed < 0
                ) {
                    throw new Error(
                        "興味ゲージHIGHの値が正しくありません: " + key
                    );
                }

                return;
            }

            // 履歴データは配列
            if (
                key === "soloRecords" ||
                key === "partnerMindTrips"
            ) {

                if (!Array.isArray(parsed)) {
                    throw new Error(
                        "履歴データの形式が正しくありません: " + key
                    );
                }

                return;
            }

            // その他の固定キーはオブジェクト
            if (
                !parsed ||
                typeof parsed !== "object" ||
                Array.isArray(parsed)
            ) {
                throw new Error(
                    "保存データの形式が正しくありません: " + key
                );
            }

        });

        return {
            success: true,
            dataCount: keys.length
        };

    }


    // ==========================================
    // 既存データの退避
    // ==========================================

    function backupCurrentData() {

        const snapshot = {};

        const keys = getManagedKeys();

        keys.forEach(function (key) {

            snapshot[key] = localStorage.getItem(key);

        });

        return snapshot;

    }


    // ==========================================
    // 管理対象データをすべて削除
    // ==========================================

    function clearManagedData() {

        const keys = getManagedKeys();

        keys.forEach(function (key) {

            localStorage.removeItem(key);

        });

    }


    // ==========================================
    // 既存データへのロールバック
    // ==========================================

    function restorePreviousData(snapshot) {

        clearManagedData();

        Object.keys(snapshot).forEach(function (key) {

            if (!isManagedKey(key)) {
                throw new Error(
                    "復元対象外のキーです: " + key
                );
            }

            localStorage.setItem(key, snapshot[key]);

        });

        const restoredKeys = getManagedKeys();

        if (
            restoredKeys.length !==
            Object.keys(snapshot).length
        ) {
            throw new Error(
                "復元前データのロールバックに失敗しました。"
            );
        }

        Object.keys(snapshot).forEach(function (key) {

            if (
                localStorage.getItem(key) !== snapshot[key]
            ) {
                throw new Error(
                    "復元前データの照合に失敗しました: " + key
                );
            }

        });

    }


    // ==========================================
    // バックアップデータで完全上書き
    // ==========================================

    function restoreBackup(backup) {

        let snapshot = null;

        try {

            // 最初に必ず検証
            validateBackup(backup);

            // 復元前の状態を退避
            snapshot = backupCurrentData();

            // 既存の管理対象データを削除
            clearManagedData();

            // バックアップ側のデータを書き込む
            Object.keys(backup.data).forEach(function (key) {

                if (!isManagedKey(key)) {
                    throw new Error(
                        "不正な復元キーです: " + key
                    );
                }

                localStorage.setItem(
                    key,
                    backup.data[key]
                );

            });

            // 書き込み結果を照合
            const restoredKeys = getManagedKeys();

            const expectedKeys = Object.keys(backup.data);

            if (
                restoredKeys.length !== expectedKeys.length
            ) {
                throw new Error(
                    "復元データの件数が一致しません。"
                );
            }

            expectedKeys.forEach(function (key) {

                if (
                    localStorage.getItem(key) !== backup.data[key]
                ) {
                    throw new Error(
                        "復元データの照合に失敗しました: " + key
                    );
                }

            });

            return {
                success: true,
                dataCount: expectedKeys.length
            };

        } catch (error) {

            console.error(
                "復元処理エラー:",
                error
            );

            // 退避データがある場合は元に戻す
            if (snapshot !== null) {

                try {

                    restorePreviousData(snapshot);

                    console.warn(
                        "復元失敗のため、復元前のデータに戻しました。"
                    );

                } catch (rollbackError) {

                    console.error(
                        "ロールバックにも失敗しました:",
                        rollbackError
                    );

                    return {
                        success: false,
                        rollbackFailed: true,
                        error: error.message,
                        rollbackError: rollbackError.message
                    };

                }

            }

            return {
                success: false,
                rollbackFailed: false,
                error: error.message
            };

        }

    }


    // ==========================================
    // QRコード文字列からバックアップを復元
    // ==========================================

    function decodeBackup(qrData) {

        try {

            if (
                typeof qrData !== "string" ||
                !qrData.startsWith(QR_PREFIX)
            ) {
                throw new Error(
                    "Double Bite!!用のバックアップQRではありません。"
                );
            }

            if (
                !window.fflate ||
                typeof window.fflate.gunzipSync !== "function"
            ) {
                throw new Error(
                    "圧縮ライブラリ fflate が読み込まれていません。"
                );
            }

            const base64 = qrData.substring(QR_PREFIX.length);

            const binary = atob(base64);

            const compressed = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                compressed[i] = binary.charCodeAt(i);
            }

            const decompressed =
                window.fflate.gunzipSync(compressed);

            const json = new TextDecoder().decode(decompressed);

            const backup = JSON.parse(json);

            validateBackup(backup);

            return {
                success: true,
                backup: backup
            };

        } catch (error) {

            console.error(
                "QRコード解析エラー:",
                error
            );

            return {
                success: false,
                message: error.message ||
                    "QRコードを読み取れませんでした。"
            };

        }

    }


    // ==========================================
    // BackupManager 公開
    // ==========================================

    window.BackupManager = {
        createBackup: createBackup,
        getBackupInfo: getBackupInfo,
        validateBackup: validateBackup,
        restoreBackup: restoreBackup,
        decodeBackup: decodeBackup,
        getManagedKeys: function () {
            return getManagedKeys();
        }
    };


    // ==========================================
    // データ引継ぎ画面の操作
    // ==========================================

    let pendingRevivalBackup = null;

    // このブラウザの保存操作の記録。引継ぎ対象には含めない。
    const lastBackupKey = "doubleBiteLastBackupAt";
    function displayLastBackup(){
        const field = ui("LastBackup");
        if (!field) return;
        try {
            const saved = localStorage.getItem(lastBackupKey);
            const date = saved && new Date(saved);
            const value = date && Number.isFinite(date.getTime()) ?
                date.toLocaleString("ja-JP", {year:"numeric", month:"2-digit", day:"2-digit",
                    hour:"2-digit", minute:"2-digit", hourCycle:"h23"}) : "記録なし";
            field.textContent = "最終バックアップ　" + value;
        } catch {
            field.textContent = "最終バックアップ日時を取得できません";
        }
    }

    function openRevivalModal() {
        displayLastBackup();

        const modal = document.getElementById("revivalModal");

        if (modal) {
            modal.style.display = "flex";
        }

    }


    function closeRevivalModal() {

        const modal = document.getElementById("revivalModal");

        if (modal) {
            modal.style.display = "none";
        }

        clearRevivalQr();

    }


    // ==========================================
    // QRコード表示のクリア
    // ==========================================

    function clearRevivalQr() {

        const area = document.getElementById("revivalQrArea");

        const preview = document.getElementById("revivalQrCanvas");

        const dateElement = document.getElementById("revivalBackupDate");

        const resultArea = document.getElementById("revivalRestoreResult");

        const message = document.getElementById("revivalRestoreMessage");

        const restoreButton = document.getElementById(
            "revivalApplyRestoreBtn"
        );

        const fileInput = document.getElementById("revivalQrFile");

        if (area) {
            area.style.display = "none";
        }

        cancelRead();
        pages = [];
        ui("Create").textContent = "QRコードを作成";
        if (preview) preview.removeAttribute("src");

        if (dateElement) {
            dateElement.textContent = "";
        }

        if (resultArea) {
            resultArea.style.display = "none";
        }

        if (message) {
            message.textContent = "";
        }

        if (restoreButton) {
            restoreButton.remove();
        }

        if (fileInput) {
            fileInput.value = "";
        }

        pendingRevivalBackup = null;

        window.pendingRevivalBackup = null;

    }


    // ==========================================
    // 独自メッセージモーダル
    // ==========================================

    let revivalDialogElement = null;


    function closeRevivalDialog(callback) {

        if (revivalDialogElement) {
            revivalDialogElement.remove();
            revivalDialogElement = null;
        }

        if (typeof callback === "function") {
            callback();
        }

    }


    function showRevivalDialog(message, options) {

        options = options || {};

        // 既に表示中のダイアログがあれば閉じる
        if (revivalDialogElement) {
            revivalDialogElement.remove();
            revivalDialogElement = null;
        }

        const isConfirm = options.showCancel === true;

        const overlay = document.createElement("div");

        overlay.setAttribute("role", "presentation");

        Object.assign(overlay.style, {
            position: "fixed",
            inset: "0",
            zIndex: "20000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            boxSizing: "border-box",
            background: "rgba(0, 0, 0, 0.58)"
        });

        const dialog = document.createElement("div");

        dialog.setAttribute("role", "dialog");
        dialog.setAttribute("aria-modal", "true");
        dialog.setAttribute(
            "aria-labelledby",
            "smashRevivalDialogTitle"
        );

        Object.assign(dialog.style, {
            width: "100%",
            maxWidth: "420px",
            maxHeight: "calc(100vh - 40px)",
            overflowY: "auto",
            boxSizing: "border-box",
            padding: "24px 22px 20px",
            borderRadius: "16px",
            background: "#ffffff",
            color: "#222222",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.30)",
            fontFamily: "inherit"
        });

        const title = document.createElement("div");

        title.id = "smashRevivalDialogTitle";

        title.textContent =
            options.title ||
            (isConfirm ? "データ引継ぎの確認" : "データ引継ぎ");

        Object.assign(title.style, {
            marginBottom: "16px",
            fontSize: "19px",
            fontWeight: "700",
            lineHeight: "1.4",
            textAlign: "center"
        });

        const messageElement = document.createElement("div");

        messageElement.textContent = String(message || "");

        Object.assign(messageElement.style, {
            marginBottom: "24px",
            fontSize: "15px",
            lineHeight: "1.75",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            textAlign: "left"
        });

        const buttons = document.createElement("div");

        Object.assign(buttons.style, {
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "10px"
        });

        function styleButton(button, primary) {

            Object.assign(button.style, {
                width: "auto",
                flex: options.compactCancel ? "1 1 auto" : "1 1 112px",
                boxSizing: "border-box",
                minWidth: isConfirm ? "112px" : "140px",
                minHeight: "44px",
                padding: isConfirm ? "10px 9px" : "10px 18px",
                border: primary ? "none" : "1px solid #b8b8b8",
                borderRadius: "9px",
                background: primary ? "#5b45b5" : "#ffffff",
                color: primary ? "#ffffff" : "#333333",
                fontSize: "15px",
                fontWeight: "700",
                cursor: "pointer",
                touchAction: "manipulation"
            });

        }

        const okButton = document.createElement("button");

        okButton.type = "button";

        okButton.textContent =
            options.confirmText ||
            (isConfirm ? "実行する" : "閉じる");

        styleButton(okButton, true);

        okButton.addEventListener("click", function () {
            if (options.requireReload) window.location.reload();
            else closeRevivalDialog(options.onConfirm);
        });

        if (isConfirm) {

            const cancelButton = document.createElement("button");

            cancelButton.type = "button";
            cancelButton.textContent =
                options.cancelText || "キャンセル";

            styleButton(cancelButton, false);

            if (options.compactCancel) {
                cancelButton.style.minWidth = "76px";
                cancelButton.style.paddingInline = "12px";
                okButton.style.paddingInline = "7px";
                okButton.style.whiteSpace = "nowrap";
            }

            cancelButton.addEventListener("click", function () {
                closeRevivalDialog(options.onCancel);
            });

            buttons.appendChild(cancelButton);

        }

        buttons.appendChild(okButton);

        dialog.appendChild(title);
        dialog.appendChild(messageElement);
        if (options.reportChoices) {
            dialog.appendChild(options.reportChoices);
            const updateButton = () => {
                okButton.disabled = options.reportChoices.querySelector(":checked").value === "keep" &&
                    options.overLimit;
                okButton.style.opacity = okButton.disabled ? "0.45" : "1";
            };
            options.reportChoices.addEventListener("change", updateButton);
            updateButton();
        }
        dialog.appendChild(buttons);

        overlay.appendChild(dialog);

        // 背景タップでは確認操作を確定させない
        overlay.addEventListener("click", function (event) {

            if (event.target === overlay && !isConfirm && !options.requireReload) {
                closeRevivalDialog();
            }

        });

        revivalDialogElement = overlay;

        document.body.appendChild(overlay);

        if (options.requireReload) {
            // 反映前にキーボード操作で背後の画面へ移らないようにする。
            okButton.addEventListener("keydown", event => {
                if (event.key === "Tab") event.preventDefault();
            });
        }
        okButton.focus();

    }


    // ==========================================
    // 通知表示
    // ==========================================

    function showRevivalNotice(message, isError) {

        showRevivalDialog(message, {
            title: isError ? "エラー" : "お知らせ",
            confirmText: "閉じる"
        });

    }


    // ==========================================
    // QRコードによるバックアップ作成
    // ==========================================

    const PART_PREFIX = "DBBACKUP2:";
    const PART_SIZE = 2000;
    const ui = id => document.getElementById("revival" + id);
    let pages = [];
    let pageIndex = 0;
    let incoming = null;
    let operation = 0;

    function setBusy(busy) {
        ui("Create").disabled = busy || !!incoming;
        ui("Read").disabled = busy;
    }

    function cancelRead() {
        operation++;
        incoming = null;
        pendingRevivalBackup = window.pendingRevivalBackup = null;
        ui("RestoreResult").style.display = "none";
        ui("QrFile").value = "";
        setBusy(false);
    }

    function progress(text) {
        ui("RestoreResult").style.display = "block";
        ui("RestoreMessage").textContent = text;
    }

    async function fingerprint(data) {
        if (!window.crypto?.subtle) {
            throw new Error("データ照合にはHTTPSでアプリを開いてください。");
        }
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
        return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    }

    function scanCanvas(canvas) {
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
        return window.jsQR(pixels.data, pixels.width, pixels.height,
            { inversionAttempts: "attemptBoth" })?.data;
    }

    // 帯と識別情報はQRの白い余白の外に描く。保存するPNGそのものを再読取する。
    async function makePage(value, date, id, number, count) {
        const code = document.createElement("canvas");
        const card = document.createElement("canvas");
        const ctx = card.getContext("2d", { willReadFrequently: true });
        for (const size of [800, 960]) {
            new window.QRious({ element: code, value, size: size - 96, level: "L" });
            card.width = size;
            card.height = size + 216;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, card.width, card.height);
            ctx.drawImage(code, 48, 160);
            ctx.fillStyle = "#123e40";
            ctx.fillRect(0, 0, size, 112);
            ctx.fillRect(0, size + 112, size, 104);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 40px sans-serif";
            ctx.fillText("DoubleBite!!", 32, 50);
            ctx.font = "bold 30px sans-serif";
            ctx.fillText("データ引継ぎ用バックアップ", 32, 93);
            ctx.textAlign = "right";
            ctx.fillStyle = "#9cf2dc";
            ctx.font = "bold 54px sans-serif";
            ctx.fillText(number + " / " + count, size - 32, 76, size - 470);
            ctx.textAlign = "left";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 29px sans-serif";
            ctx.fillText(date + "   ID " + id, 32, size + 155, size - 64);
            ctx.font = "26px sans-serif";
            ctx.fillText(count === 1 ? "この画像1枚で復元できます" :
                "復元には同じIDの全" + count + "枚が必要です", 32, size + 196);
            const image = new Image();
            image.src = card.toDataURL("image/png");
            await image.decode();
            ctx.drawImage(image, 0, 0);
            if (scanCanvas(card) === value) return image.src;
        }
        throw new Error(number + "枚目の読み取り検証に失敗しました。再作成してください。");
    }

    function displayPage(index) {
        if (!pages[index]) return;
        pageIndex = index;
        const page = pages[index];
        ui("QrCanvas").src = page.png;
        ui("Pager").hidden = pages.length === 1;
        ui("Prev").disabled = index === 0;
        ui("Next").disabled = index === pages.length - 1;
        ui("Page").textContent = (index + 1) + " / " + pages.length;
        const remaining = pages.filter(item => !item.requested).length;
        ui("BackupDate").textContent = page.label + (pages.length === 1 ? (page.requested ? "　画像が保存されたか確認してください" : "") :
            (remaining ? "　あと" + remaining + "枚を保存してください" : "　全画像が保存されたか確認してください"));
        ui("Save").textContent = page.requested ? "この画像をもう一度保存" :
            (pages.length === 1 ? "QRコード画像を保存" : (index + 1) + "枚目を保存");
        ui("QrArea").style.display = "block";
    }

    ui("Prev").onclick = () => displayPage(pageIndex - 1);
    ui("Next").onclick = () => displayPage(pageIndex + 1);
    ui("CancelRead").onclick = cancelRead;

    async function createRevivalBackup() {
        if (ui("Create").disabled) return;
        clearRevivalQr();
        const token = operation;
        setBusy(true);
        try {
            const result = createBackup();
            if (!result.success) throw new Error(result.error);
            if (!window.QRious || !window.jsQR) throw new Error("QRライブラリを読み込めませんでした。");
            const data = result.compressedData;
            const hash = await fingerprint(data);
            const id = hash.slice(0, 10).toUpperCase();
            const date = new Date(result.createdAt).toLocaleString("ja-JP", {
                year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit",
                minute:"2-digit", second:"2-digit", hourCycle:"h23"
            });
            const stamp = date.replace(/\D/g, "");
            const count = Math.ceil(data.length / PART_SIZE);
            const length = Math.ceil(data.length / count);
            const verified = [];
            for (let i = 0; i < count; i++) {
                if (token !== operation) return;
                ui("Create").textContent = "画像を検証中 " + (i + 1) + " / " + count;
                const part = data.slice(i * length, (i + 1) * length);
                const value = count === 1 ? QR_PREFIX + part :
                    PART_PREFIX + [hash, i + 1, count, part].join(":");
                const png = await makePage(value, date, id, i + 1, count);
                const suffix = String(i + 1).padStart(2, "0") + "of" + String(count).padStart(2, "0");
                verified.push({ png, createdAt: result.createdAt, label: date + "　ID " + id,
                    filename: "DoubleBite_Backup_" + stamp + "_" + id + "_" + suffix + ".png" });
            }
            if (token !== operation) return;
            const decoded = decodeBackup(QR_PREFIX + data);
            if (!decoded.success || JSON.stringify(decoded.backup) !== result.json) {
                throw new Error("復元テストに失敗しました。");
            }
            pages = verified;
            displayPage(0);
            ui("QrArea").scrollIntoView({ block: "nearest" });
        } catch (error) {
            if (token === operation) showRevivalNotice(error.message, true);
        } finally {
            if (token === operation) {
                ui("Create").textContent = "QRコードを作成";
                setBusy(false);
            }
        }
    }

    function saveRevivalQr() {
        const page = pages[pageIndex];
        if (!page) return;
        const link = document.createElement("a");
        link.download = page.filename;
        link.href = page.png;
        link.click();
        page.requested = true;
        if (pages.every(item => item.requested)) {
            try {
                localStorage.setItem(lastBackupKey, page.createdAt);
                displayLastBackup();
            } catch {
                if (ui("LastBackup")) ui("LastBackup").textContent = "バックアップ日時を記録できませんでした";
            }
        }
        displayPage(pageIndex);
    }

    // ==========================================
    // 復元用ファイル選択画面を開く
    // ==========================================

    function openRevivalRestore() {

        const fileInput = document.getElementById("revivalQrFile");

        if (!fileInput) {

            showRevivalNotice(
                "QRコード読み取り用のファイル入力欄がありません。",
                true
            );

            return;

        }

        fileInput.value = "";

        fileInput.click();

    }


    // ==========================================
    // QRコード画像ファイルの読み取り
    // ==========================================

    async function readQrImage(file) {
        const url = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = url;
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            canvas.getContext("2d").drawImage(image, 0, 0);
            return scanCanvas(canvas);
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    function acceptQr(text) {
        if (text?.startsWith(QR_PREFIX)) {
            const single = text.slice(QR_PREFIX.length);
            if (incoming && (incoming.count !== 1 || incoming.parts.get(1) !== single)) return false;
            incoming = { count: 1, parts: new Map([[1, single]]) };
            return true;
        }
        if (!text?.startsWith(PART_PREFIX)) return false;
        const match = /^([a-f0-9]{64}):([1-9]\d*):([1-9]\d*):([A-Za-z0-9+/]+=*)$/
            .exec(text.slice(PART_PREFIX.length));
        if (!match) return false;
        const [, hash, number, total, part] = match;
        const index = Number(number);
        const count = Number(total);
        if (!Number.isSafeInteger(count) || count < 2 || index > count || part.length > PART_SIZE) return false;
        if (!incoming) incoming = { hash, count, parts: new Map() };
        if (incoming.hash !== hash || incoming.count !== count) return false;
        if (incoming.parts.has(index)) return incoming.parts.get(index) === part;
        incoming.parts.set(index, part);
        return true;
    }

    async function readRevivalQrFile(event) {
        const files = Array.from(event.target.files || []);
        if (!files.length || ui("Read").disabled) return;
        if (!window.jsQR) {
            showRevivalNotice("QRコード読み取りライブラリを読み込めませんでした。", true);
            return;
        }
        if (!incoming) clearRevivalQr();
        const token = ++operation;
        setBusy(true);
        let skipped = 0;
        try {
            for (let i = 0; i < files.length; i++) {
                progress("画像を読み込み中 " + (i + 1) + " / " + files.length);
                let text;
                try {
                    text = await readQrImage(files[i]);
                } catch {
                    text = null;
                }
                if (token !== operation) return;
                if (!acceptQr(text)) skipped++;
            }
            const warning = skipped ? "別の組または読み取れない画像を" + skipped + "枚除外しました。\n" : "";
            if (!incoming) throw new Error(warning + "DoubleBite!!のバックアップ画像を選んでください。");
            const { count, hash, parts } = incoming;
            const id = hash?.slice(0, 10).toUpperCase();
            if (parts.size < count) {
                const missing = [];
                for (let n = 1; n <= count && missing.length < 12; n++) {
                    if (!parts.has(n)) missing.push(n);
                }
                progress(warning + "ID " + id + "　読込済み " + parts.size + " / " + count +
                    "\n不足番号 " + missing.join("、") + (count - parts.size > 12 ? "…" : "") +
                    "\n残りの画像を追加で選んでください。");
                ui("RestoreResult").scrollIntoView({ block: "nearest" });
                return;
            }

            // 全部揃ってから順番を復元。確認画面までは端末のデータに触れない。
            const data = Array.from({ length: count }, (_, i) => parts.get(i + 1)).join("");
            if (hash && await fingerprint(data) !== hash) {
                throw new Error("分割データが一致しません。同じIDの画像をすべて選び直してください。");
            }
            if (token !== operation) return;
            const decoded = decodeBackup(QR_PREFIX + data);
            if (!decoded.success) throw new Error(decoded.message);
            incoming = null;
            ui("RestoreResult").style.display = "none";
            pendingRevivalBackup = window.pendingRevivalBackup = decoded.backup;
            showRevivalRestoreConfirm(decoded.backup, warning +
                (hash ? "ID " + id + "　全" + count + "枚を照合しました。\n" : ""));
        } catch (error) {
            if (token !== operation) return;
            cancelRead();
            showRevivalNotice(error.message, true);
        } finally {
            if (token === operation) setBusy(false);
        }
    }

    // ==========================================
    // 復元前の確認
    // ==========================================

    // 同じ保存IDはバックアップ側を優先。端末だけの記録がある場合に限り選択肢を出す。
    function planReportRestore(backup, localText) {
        let local;
        let unreadable = false;
        try {
            biteStore.validate("soloRecords", localText ?? "[]");
            local = JSON.parse(localText ?? "[]");
        } catch {
            // 読めない端末データは統合せず、明示的な復元だけを許可。
            unreadable = true;
            local = [];
        }
        const incoming = JSON.parse(backup.data.soloRecords ?? "[]");
        if (![local, incoming].every(list => Array.isArray(list) &&
            list.every(r => typeof r?.id === "string" && r.id.trim()))) {
            throw new Error("釣果レポートの保存IDを確認できません。引継ぎを中止しました。");
        }
        const byId = new Map(incoming.map(r => [r.id, r]));
        const count = byId.size;
        for (const r of local) {
            if (!byId.has(r.id)) byId.set(r.id, r);
        }
        const extra = byId.size - count;
        const limit = typeof SOLO_RECORD_LIMIT === "number" ? SOLO_RECORD_LIMIT : 200;
        // 一覧と同日最終保存の判定は、配列の末尾を最新として扱う。
        const merged = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
        return { extra, merged, limit, unreadable };
    }

    function reportRestoreChoices(plan) {
        const group = document.createElement("div");
        group.setAttribute("role", "radiogroup");
        group.setAttribute("aria-label", "釣果レポートの引継ぎ方法");
        group.style.marginBottom = "16px";
        for (const [value, text] of [["keep", "端末の釣果も残す"], ["replace", "バックアップで上書き"]]) {
            const label = document.createElement("label");
            label.style.cssText = "display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px;cursor:pointer";
            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "reportRestoreMode";
            radio.value = value;
            radio.checked = value === "keep";
            radio.style.cssText = "width:18px;height:18px;margin:0;padding:0;flex:none;accent-color:#5b45b5";
            label.append(radio, text);
            group.append(label);
        }
        const note = document.createElement("div");
        note.style.cssText = "font-size:14px;line-height:1.5;margin-top:6px";
        function updateNote() {
            const keep = group.querySelector(":checked").value === "keep";
            const over = plan.merged.length > plan.limit;
            note.style.color = keep && !over ? "#333" : "#a12222";
            note.textContent = !keep ? "端末だけの" + plan.extra + "件は削除されます。" :
                over ? "統合後は" + plan.merged.length + "件です。上限の" + plan.limit +
                    "件を超えるため、統合できません。" :
                    "重複を除き、合計" + plan.merged.length + "件になります。";
        }
        note.setAttribute("aria-live", "polite");
        group.append(note);
        group.addEventListener("change", updateNote);
        updateNote();
        return group;
    }

    function showRevivalRestoreConfirm(backup, summary = "") {

        const info =
            window.BackupManager.getBackupInfo(backup);

        if (!info) {

            pendingRevivalBackup = null;

            window.pendingRevivalBackup = null;

            showRevivalNotice(
                "バックアップ情報を取得できませんでした。",
                true
            );

            return;

        }

        const dateText =
            new Date(info.createdAt).toLocaleString("ja-JP");

        const localText = localStorage.getItem("soloRecords");
        const plan = planReportRestore(backup, localText);
        const choices = plan.extra ? reportRestoreChoices(plan) : null;
        const message = (plan.unreadable
            ? "端末の釣果レポートが読み込めないため統合できません。続けると端末のレポートはすべて消え、バックアップの内容に置き換わります。\n\n"
            : "") + summary + "バックアップ日時：" + dateText + "\n\n" +
            (choices
                ? "この端末だけにある釣果レポートが" + plan.extra + "件あります。\n" +
                  "相棒の成長と誘いの名人の記録は上書きされます。釣果を残すと、相棒の釣行記録も補正されます。"
                : "現在の引継ぎ対象データはバックアップの内容に置き換わります。\n" +
                  "バックアップにない対象データは削除されます。\n\nデータ引継ぎを実行しますか？");

        showRevivalDialog(message, {
            title: "データ引継ぎの確認",
            reportChoices: choices,
            overLimit: plan.merged.length > plan.limit,
            showCancel: true,
            confirmText: "引継ぎする",
            cancelText: "キャンセル",
            onConfirm: function () {
                if (pendingRevivalBackup !== backup || localStorage.getItem("soloRecords") !== localText) {
                    pendingRevivalBackup = window.pendingRevivalBackup = null;
                    showRevivalNotice("保存内容が変わりました。QR画像を読み込み直してください。", true);
                    return;
                }
                if (choices && choices.querySelector(":checked").value === "keep") {
                    if (plan.merged.length > plan.limit) {
                        showRevivalNotice("保存上限を超えるため、統合できません。", true);
                        return;
                    }
                    const data = { ...backup.data, soloRecords: JSON.stringify(plan.merged) };
                    const memory = JSON.parse(data.partnerMindMemory ?? "{}");
                    data.partnerMindMemory = JSON.stringify(
                        window.partnerMind.reconcileReportMemory(memory, plan.merged)
                    );
                    pendingRevivalBackup = window.pendingRevivalBackup = { ...backup, data };
                }
                restoreRevivalBackup();
            },

            onCancel: function () {

                pendingRevivalBackup = null;

                window.pendingRevivalBackup = null;

                showRevivalNotice(
                    "データ引継ぎをキャンセルしました。",
                    false
                );

            }

        });

    }


    // ==========================================
    // データ引継ぎの実行
    // ==========================================

    function restoreRevivalBackup() {

        const backup = pendingRevivalBackup;

        if (!backup) {

            showRevivalNotice(
                "復元するバックアップデータがありません。",
                true
            );

            return;

        }

        // 復元直前に再検証
        try {

            window.BackupManager.validateBackup(backup);

        } catch (error) {

            showRevivalNotice(
                "バックアップデータが正しくありません。\n" +
                error.message,
                true
            );

            pendingRevivalBackup = null;

            window.pendingRevivalBackup = null;

            return;

        }

        const result =
            window.BackupManager.restoreBackup(backup);

        if (!result.success) {

            let message;

            if (result.rollbackFailed) {

                message =
                    "重大なエラーが発生しました。\n" +
                    "復元と元データへの復旧の両方に失敗しています。\n\n" +
                    "エラー：" + result.error + "\n" +
                    "復旧エラー：" + result.rollbackError;

            } else {

                message =
                    "復元に失敗しました。\n" +
                    "復元前のデータに戻しました。\n\n" +
                    result.error;

            }

            showRevivalNotice(message, true);

            console.error("復元失敗:", result);

            pendingRevivalBackup = null;

            window.pendingRevivalBackup = null;

            return;

        }

        pendingRevivalBackup = null;

        window.pendingRevivalBackup = null;

        console.log("バックアップ復元成功:", result);

        showRevivalRestoreComplete(result);

    }


    // ==========================================
    // データ引継ぎ完了
    // ==========================================

    function showRevivalRestoreComplete(result) {
        window.partnerMind?.suspendForRestore();
        showRevivalDialog(
            "データ引継ぎが完了しました。\nアプリを再読み込みして反映してください。",
            {
                title: "引継ぎ完了",
                requireReload: true,
                confirmText: "再読み込みして反映"
            }
        );
    }

    // ==========================================
    // 画面外クリックでメインモーダルを閉じる
    // ==========================================

    document.addEventListener("click", function (event) {

        const modal = document.getElementById("revivalModal");

        if (
            modal &&
            event.target === modal
        ) {
            closeRevivalModal();
        }

    });


    // ==========================================
    // HTMLから呼び出す関数を公開
    // ==========================================

    window.openRevivalModal = openRevivalModal;

    window.closeRevivalModal = closeRevivalModal;

    window.createRevivalBackup = createRevivalBackup;

    window.saveRevivalQr = saveRevivalQr;

    window.openRevivalRestore = openRevivalRestore;

    window.readRevivalQrFile = readRevivalQrFile;

    window.restoreRevivalBackup = restoreRevivalBackup;

})();
