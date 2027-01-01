# 絕 歐米茄驗證戰

[開啟攻略網站](https://alkalicell.github.io/xiv-atlas/top/) · [日野主流](https://alkalicell.github.io/xiv-atlas/top/lily.html) · [莫古力](https://alkalicell.github.io/xiv-atlas/top/moogle.html) · [Tuufless](https://alkalicell.github.io/xiv-atlas/top/tuufless.html)

P1 至 P6 八人走位、日野主流／莫古力／Tuufless 對照與一圖流。預設以 1.5× 播放，時間軸使用遊戲時間。點段落、選判定或拖曳時間軸會停在選定位置。「機制變化」只顯示目前分頁可用的選項。合併播放的段落共用同一區，切換分頁後會保留選擇。可切換中、英、日招式名稱。

日野主流依「りりど／検知アストTDH／デルタハムカツ／シグマ22.5」整理。P3 電視在攻略按鈕下方可切換 [TDH](https://alkalicell.github.io/xiv-atlas/top/#m=tv&g=0)、[HTDH](https://alkalicell.github.io/xiv-atlas/top/#m=tv&g=0&priority=htdh) 和 [十字式](https://alkalicell.github.io/xiv-atlas/top/#m=tv&g=0&priority=cross)，一圖流在電視圖左下角選。P5 的 [Σ 擊退塔](https://alkalicell.github.io/xiv-atlas/top/#m=stower&g=0) 採 22.5° 法。舊連結 `lily.html` 及 `g=0` 仍可使用。[站位與來源](POSITIONS.md) 列出實際調整。

播放列的「預設攻略」會記住這台裝置選擇的攻略。分享連結指定的攻略優先。點「自動連播」可選「以當下進度往下播放」或「P1-P6完整播放」。頁首右上的箭頭可收合頂部選單，動畫頁和一圖流共用這個設定。動畫頁收合後，用頂欄中間的 P 和機制編號選單切換。

- [全能之主](https://alkalicell.github.io/xiv-atlas/top/#m=panto&v=2) 的「機制變化」欄有六個起始軸及兩個旋轉方向。第二對火扇出現後才開始跟轉。
- [Σ 中線](https://alkalicell.github.io/xiv-atlas/top/#m=stower&v=0&male=3&tip=3) 和 [Σ 遠線](https://alkalicell.github.io/xiv-atlas/top/#m=stower&v=1&male=1&tip=3) 可各自選擇八種塔尖方位。M 和塔尖須在同一軸，選相反方向會保留另一端，換軸則同步轉動。

一圖流的「比較差別」可指定主攻略與對照攻略，例如[日野主流與莫古力](https://alkalicell.github.io/xiv-atlas/top/lily.html?compare=moogle)。站位相同的項目自動省略，選擇互換可以對調左右兩欄。

播放與暫停在戰術圖左下。招式名下方會顯示承傷對象。判定前一秒以虛線預告，命中時亮起一次，再逐漸淡出。「顯示傷害」預設關閉，開啟後可展開播放列下方的減傷表，自訂坦克血量、非坦血量與可用盾值。地標、圖例說明與攻略來源在頁尾。

## 維護

共用的部分（預覽、文字編輯、測試、發布）見 [專案首頁](../../README.md)。以下是 TOP 自己的檔案。

[各機制的判定站位、原圖與影片時間](POSITIONS.md)

| 檔案 | 內容 |
| --- | --- |
| `docs/top/guide.js` | 攻略、判定時間和說明 |
| `docs/top/brief.js` | 右側「優先級與站位」和「處理步驟」的內容，修改攻略時兩邊都要更新 |
| `docs/top/arena.js` | 每位隊員的座標、線與場地判定 |
| `docs/top/floor.js` | 場地底圖與地板花紋 |
| `docs/top/effects.js` | 減益與斷線提示，並以 `damageRows` 和 `damageBook` 產生承傷對象與減傷門檻 |
| `docs/top/site.js` | 只有 TOP 有的操作：隊伍組成、P3 電視流派、Ω 判斷、流星分組 |
| `docs/top/monitors.js` | 一圖流的電視圖與 Ω 工具 |
| `sites/top/sheets.js` | 一圖流版面 |
| `sites/top/scenarios.js`、`positions.js` | 驗證時間軸、讀條邊界、塔位、接線、分攤、轉場、世界傳遞、傷害計算與判定站位 |

- 攻略比較表與一圖流的「比較差別」共用 `positionShots` 的定格時間與場景參數。首領讀條採用 `enemyWindows` 的階段時間。來源與素材說明見站內「攻略來源」及 [credits.txt](../../docs/top/credits.txt)。
- 循環程式和全能之主處理步驟裡的「1 號」～「4 號」平常顯示成麻將圖示，編輯時會變回文字。

動畫依原攻略、選定影片畫面和示例腳本整理。隨機點名、非指定距離及連續走位採用其中一種可行示例。
