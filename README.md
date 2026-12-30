# 歐米茄絕境驗證戰

[開啟攻略網站](https://alkalicell.github.io/omega-protocol-atlas/) · [日野主流](https://alkalicell.github.io/omega-protocol-atlas/lily.html) · [莫古力](https://alkalicell.github.io/omega-protocol-atlas/moogle.html) · [Tuufless](https://alkalicell.github.io/omega-protocol-atlas/tuufless.html)

P1 至 P6 八人走位、日野主流／莫古力／Tuufless 對照與一圖流。預設以 1.5× 播放，時間軸使用遊戲時間。點段落、選判定或拖曳時間軸會停在選定位置。「機制變化」只顯示目前分頁可用的選項。合併播放的段落共用同一區，切換分頁後會保留選擇。可切換中、英、日招式名稱。

日野主流依「りりど／検知アストTDH／デルタハムカツ／シグマ22.5」整理。P3 電視在攻略按鈕下方可切換 [TDH](https://alkalicell.github.io/omega-protocol-atlas/#m=tv&g=0)、[HTDH](https://alkalicell.github.io/omega-protocol-atlas/#m=tv&g=0&priority=htdh) 和 [十字式](https://alkalicell.github.io/omega-protocol-atlas/#m=tv&g=0&priority=cross)，一圖流在電視圖左下角選。P5 的 [Σ 擊退塔](https://alkalicell.github.io/omega-protocol-atlas/#m=stower&g=0) 採 22.5° 法。舊連結 `lily.html` 及 `g=0` 仍可使用。[站位與來源](POSITIONS.md) 列出實際調整。

播放列的「預設攻略」會記住這台裝置選擇的攻略。分享連結指定的攻略優先。點「自動連播」可選「以當下進度往下播放」或「P1-P6完整播放」。頁首右上的箭頭可收合頂部選單，動畫頁和一圖流共用這個設定。動畫頁收合後，用頂欄中間的 P 和機制編號選單切換。

- [全能之主](https://alkalicell.github.io/omega-protocol-atlas/#m=panto&v=2) 的「機制變化」欄有六個起始軸及兩個旋轉方向。第二對火扇出現後才開始跟轉。
- [Σ 中線](https://alkalicell.github.io/omega-protocol-atlas/#m=stower&v=0&male=3&tip=3) 和 [Σ 遠線](https://alkalicell.github.io/omega-protocol-atlas/#m=stower&v=1&male=1&tip=3) 可各自選擇八種塔尖方位。M 和塔尖須在同一軸，選相反方向會保留另一端，換軸則同步轉動。

一圖流的「比較差別」可指定主攻略與對照攻略，例如[日野主流與莫古力](https://alkalicell.github.io/omega-protocol-atlas/lily.html?compare=moogle)。站位相同的項目自動省略，選擇互換可以對調左右兩欄。

播放與暫停在戰術圖左下。招式名下方會顯示承傷對象。判定前一秒以虛線預告，命中時亮起一次，再逐漸淡出。「顯示傷害」預設關閉，開啟後可展開播放列下方的減傷表，自訂坦克血量、非坦血量與可用盾值。地標、圖例說明與攻略來源在頁尾。

## 本機預覽

在專案目錄執行 `npm start`，然後開啟 [本機首頁](http://localhost:8000/)。需要 Node.js 24，不用安裝套件。要換連接埠就執行 `npm start -- 8001`。

### 在頁面上改文字

用 `npm start` 開的頁面，頁首會多一個「文字編輯」按鈕，動畫頁和一圖流都有。這個按鈕由本機伺服器加上，不在 `docs/` 裡，所以 GitHub Pages 上不會出現。

1. 按「文字編輯」，能改的字會加上虛線框。
2. 點一下就能改，改完點旁邊。空格照打的數量保留，Enter 換行，在行首按 Backspace 接回上一行。圖上的字、標題和按鈕只有一行，Enter 是完成。按鈕和分頁上的字，滑鼠移過去後按 ✎。可以切換機制、攻略和頁面繼續改，未保存的修改會留著。
3. 按「保存」寫回 `docs/` 和 `tools/sheets.js`，並重建三個一圖流頁面。按「放棄」則全部還原。

循環程式和全能之主處理步驟裡的「1 號」～「4 號」平常顯示成麻將圖示，編輯時會變回文字。

保存只改檔案，不會提交或推送。推送前請執行 `npm test`。招式名、職位代號、數字，以及程式用來對照的標籤不能在頁面上改。

## GitHub Pages

在 Settings → Pages 選 **Deploy from a branch**，分支選 `main`，資料夾選 `/docs`。公開儲存庫支援 [GitHub Free](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。發布後讀者可直接瀏覽網頁，也能查看提供給瀏覽器的前端程式和素材。各頁均有 `noindex`，此設定無法阻止搜尋公開儲存庫或限制持有網址者的存取。

## 維護

[各機制的判定站位、原圖與影片時間](POSITIONS.md)

- `docs/guide.js` 包含攻略、判定時間和說明。`docs/brief.js` 是精簡版的優先級與站位，修改攻略時兩邊都要更新。`docs/arena.js` 處理每位隊員的座標、線與場地判定。
- `docs/effects.js` 控制減益與斷線提示，並以 `damageRows` 和 `damageBook` 產生承傷對象與減傷門檻。`docs/app.js` 處理播放和介面。`docs/names.js` 處理招式名稱。`docs/topbar.js` 控制兩個頁面的置頂欄，離開頁面頂端時縮成一列，回到頂端再展開。
- `tools/edit.cjs` 是本機預覽伺服器，`tools/edit-client.js` 是頁面上的文字編輯器，`tools/texts.cjs` 負責找出每段文字在原始檔的位置並寫回。
- 攻略比較表與一圖流的「比較差別」共用 `positionShots` 的定格時間與場景參數。首領讀條採用 `enemyWindows` 的階段時間。來源與素材說明見站內「攻略來源」及 [credits.txt](docs/credits.txt)。

動畫依原攻略、選定影片畫面和示例腳本整理。隨機點名、非指定距離及連續走位採用其中一種可行示例。


## 重建與測試

使用 Node.js 24。不需要安裝任何套件。

| 指令 | 用途 |
| --- | --- |
| `npm test` | 驗證時間軸、讀條邊界、塔位、接線、分攤、轉場、世界傳遞與傷害計算 |
| `npm start` | 開啟本機預覽，可直接在頁面上改文字 |
| `npm run build` | 由 `tools/sheets.js` 與動畫資料重建三個一圖流頁面 |
| `node tools/room.cjs` | 改過戰術圖上方的提示文字後，重新量測各機制需要的高度並寫入 `docs/room.css`（需要 Playwright） |

更新 `docs/` 內檔案後再推送到 `main` 即可。發布內容僅包含 `docs/`，不需伺服器或 GitHub Actions 的自訂流程。
