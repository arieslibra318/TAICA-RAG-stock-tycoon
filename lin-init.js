/* 林教授聊天視窗的啟動設定（報告版）。endpoint 是 Google Apps Script 網頁應用程式（金鑰只存在那邊，這裡沒有金鑰）。 */
(function () {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxllv559C9vISQkiS0Yc2smsTBAtxLdROjzctUnV2bU5wkYO7EbH6EWZrJ_wrPhNjrV/exec';
  let pausedByLin = false;
  LinWidget.init({
    endpoint: ENDPOINT, cache: 'qa_export.json', subtitle: '台股歷史顧問・AI',
    onOpen() {   // 開視窗時暫停遊戲時間，避免邊聊邊跳日子
      try { if (GAME.started && !GAME.paused) { togglePause(); pausedByLin = true; } } catch (e) { }
    },
    onClose() {
      try { if (pausedByLin && GAME.paused) togglePause(); } catch (e) { }
      pausedByLin = false;
    }
  });
})();
