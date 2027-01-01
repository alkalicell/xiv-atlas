# 絕 龍詩戰爭

[開啟攻略網站](https://alkalicell.github.io/xiv-atlas/dsr/) · [日野主流](https://alkalicell.github.io/xiv-atlas/dsr/lily.html) · [莫古力](https://alkalicell.github.io/xiv-atlas/dsr/moogle.html) · [Tuufless](https://alkalicell.github.io/xiv-atlas/dsr/tuufless.html)

P1 至 P7 八人走位、日野主流／莫古力／Tuufless 對照與一圖流。操作與 [絕 歐米茄驗證戰](../top/README.md) 相同。「機制變化」列出會改變走位的情境，例如雷槍的安全區、彗星點名、雙龍發光。

[站位與來源](POSITIONS.md) 列出三套攻略的差異與採用的依據。

## 維護

共用的部分（預覽、文字編輯、測試、發布）見 [專案首頁](../../README.md)。以下是 DSR 自己的檔案。

| 檔案 | 內容 |
| --- | --- |
| `docs/dsr/guide.js` | 三套攻略的步驟、差異表、判定時間與首領讀條 |
| `docs/dsr/scenes.js` | 每個機制的腳本：誰在幾秒走到哪裡、判定範圍、連線與點名 |
| `docs/dsr/floor.js` | 場地、場標與底圖 |
| `docs/dsr/effects.js` | 狀態表、右上角提示、承傷對象與減傷門檻 |
| `docs/dsr/brief.js` | 右側「優先級與站位」和「處理步驟」的列對應哪個步驟 |
| `docs/dsr/shots.js` | 比較表與「比較差別」共用的定格時間 |
| `docs/dsr/site.js` | 只有 DSR 有的說明 |
| `sites/dsr/sheets.js` | 一圖流的列與圖下文字 |
| `sites/dsr/checks.js` | 自動檢查需要知道的首領特性 |

`docs/dsr/scenes.js` 的座標以米為單位，場中是 0，x 往東，y 往南。畫面、承傷名單和檢查都讀同一份腳本。

動畫依原攻略、影片畫面和公開戰鬥時間軸整理。隨機點名、非指定距離及連續走位採用其中一種可行示例。
