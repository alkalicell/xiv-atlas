# 絕 妖星亂舞（暫譯）

[開啟攻略網站](https://alkalicell.github.io/xiv-atlas/dmu/) · [日野主流](https://alkalicell.github.io/xiv-atlas/dmu/hino.html) · [MMW](https://alkalicell.github.io/xiv-atlas/dmu/mmw.html)

P1 至 P5 八人走位、日野主流／MMW 對照與一圖流。操作方式和其他站相同，見 [TOP 的說明](../top/README.md)。

- 日野主流照ふうc整理的「野良主流版」圖解，文字用ヤーン速報核對。
- MMW 是 MMW 攻略組的妖星亂舞絕境戰文件。同一個機制列出兩三種解法時，P1 到 P3 都能在攻略方式下面切換，預設是中國 8 場通關紀錄採用的那一種。
- 繁體中文版還沒有這個副本。副本名和一部分招式名、減益名是暫譯。

| 機制 | 可以切換的解法，第一個是預設 |
| --- | --- |
| P1 眾神之像 1 | 固定左右、盜火燼式 |
| P1 眾神之像 2 | 1A 四人分攤、斜角放、Yan 式 |
| P1 眾神之像 3 | 回轉壽司、1A、斜點放置 |
| P1 真假火雷 | 固定式、盜火固定、坦補上輸出下 |
| P2 遺棄末世 | 融合改 2222、盜火、灰九 |
| P3 水晶與屬性、真空波 | 夜音式、盜火、OverClock |
| P3 黑洞 | 照標記順序、一人接兩條、美野 |
| P3 轟隆隆跺腳 | 場中集合、盜火 |

P5 癲狂交響曲只畫 CCHH，灰九寫在優先順序裡並註明進隊先確認。

## 維護

共用的部分（預覽、文字編輯、測試、發布）見 [專案首頁](../../README.md)。以下是 DMU 自己的檔案。

[站位來源與待核對清單](POSITIONS.md)

| 檔案 | 內容 |
| --- | --- |
| `docs/dmu/guide.js` | 攻略、判定時間和說明。MMW 那一格可以是清單，依序是各解法的文字 |
| `docs/dmu/ways.js` | MMW 各機制有哪些解法、哪些機制共用同一個選擇 |
| `docs/dmu/scenes.js` | 每個機制的走位、連線、範圍與判定 |
| `docs/dmu/brief.js` | 右側「優先級與站位」和「處理步驟」的內容，修改攻略時兩邊都要更新 |
| `docs/dmu/shots.js` | 攻略比較表與一圖流「比較差別」的定格時間 |
| `docs/dmu/effects.js` | 狀態圖示與承傷對象 |
| `docs/dmu/floor.js` | 場地底圖與場標 |
| `docs/dmu/pixel.js` | 場上自己畫的物件，全是像素圖：真假球、魔法環、神像光球與眼睛、水晶、黑洞、箭頭、巨大凱夫卡 |
| `docs/dmu/site.js` | 變化的名稱、解法切換、來源與說明 |
| `sites/dmu/sheets.js` | 一圖流版面，MMW 另外列出其他解法 |
| `sites/dmu/checks.js` | 站位檢查的設定 |

承傷數字還沒整理，目前只列承傷對象。素材來源見 [credits.txt](../../docs/dmu/credits.txt)。
