# FF14 高難副本整合攻略 by 456（XIV Atlas）

[開啟網站](https://alkalicell.github.io/xiv-atlas/) · [網站與動畫規範](CLAUDE.md)

| 子專案 | 網址 | 說明 |
| --- | --- | --- |
| 絕 歐米茄驗證戰（TOP） | [/top/](https://alkalicell.github.io/xiv-atlas/top/) | [說明](sites/top/README.md)、[站位與來源](sites/top/POSITIONS.md) |
| 絕 龍詩戰爭（DSR） | [/dsr/](https://alkalicell.github.io/xiv-atlas/dsr/) | [說明](sites/dsr/README.md)、[站位與來源](sites/dsr/POSITIONS.md) |
| 絕 光暗未來殲滅戰（FRU） | [/fru/](https://alkalicell.github.io/xiv-atlas/fru/) | [說明](sites/fru/README.md)、[站位與來源](sites/fru/POSITIONS.md) |
| 絕 妖星亂舞（DMU，暫譯） | [/dmu/](https://alkalicell.github.io/xiv-atlas/dmu/) | [說明](sites/dmu/README.md)、[站位與來源](sites/dmu/POSITIONS.md) |

## 檔案放哪裡

| 資料夾 | 內容 | 改了會影響 |
| --- | --- | --- |
| `docs/shared/` | 播放器、繪圖元件、版面樣式、共用圖示 | 每一站 |
| `docs/<站>/` | 該站的攻略、走位、場地、素材 | 只有該站 |
| `sites/<站>/` | 該站的名稱與設定、一圖流內容、檢查、站位來源。不發布 | 只有該站 |
| `sites/home.cjs` | 首頁名稱、分類與各站順序 | 首頁 |
| `tools/` | 建置、測試、本機預覽、文字編輯 | 每一站 |

`docs/` 裡的 `index.html` 和各攻略的一圖流頁面（例如 `lily.html`）都由 `npm run build` 產生，不要直接改。頁面的外框改 `tools/page.html`。

共用檔案（`docs/shared/`）：

| 檔案 | 內容 |
| --- | --- |
| `base.js` | 幾何、圖片路徑等基本函式 |
| `draw.js` | 玩家、場標、連線、範圍、讀條的畫法 |
| `timeline.js`、`status.js` | 時間軸標題、狀態與承傷顯示 |
| `app.js` | 播放器與介面 |
| `stage.js`、`field.js` | 腳本引擎與圖片場地。用 `scenes.js` 寫走位的站使用 |
| `party.js` | 雙坦職業與無敵軸：隊伍組成視窗、每一招由誰開。站點在自己的 `invuln.js` 寫時間點和每種搭配，目前 FRU 使用 |
| `names.js` | 招式名稱的中、英、日切換 |
| `compare.js` | 一圖流的「比較差別」 |
| `topbar.js` | 置頂欄 |
| `style.css`、`posters.css`、`home.css` | 動畫頁、一圖流、首頁的樣式 |

## 指令

使用 Node.js 24，不用安裝套件。後面加站名就只處理該站，例如 `node tools/build.cjs --test top`。

| 指令 | 用途 |
| --- | --- |
| `npm start` | 開啟本機預覽，可直接在頁面上改文字。換連接埠：`npm start -- 8001` |
| `npm test` | 每一站的站位與時間檢查，以及文字、頁面是否同步 |
| `npm run build` | 重建每一站的頁面與首頁 |
| `node tools/same.cjs` | 改過共用檔案後，和上一次提交逐畫面比對，列出每一站變了哪裡（需要 Playwright） |
| `node tools/room.cjs <站>` | 改過戰術圖上方的提示文字後，重新量測高度並寫入該站的 `room.css`（需要 Playwright） |

### 在頁面上改文字

用 `npm start` 開的頁面，頁首會多一個「文字編輯」按鈕，動畫頁和一圖流都有。這個按鈕由本機伺服器加上，發布後不會出現。

1. 按「文字編輯」，能改的字會加上虛線框。
2. 點一下就能改，改完點旁邊。空格照打的數量保留，Enter 換行，在行首按 Backspace 接回上一行。圖上的字、標題和按鈕只有一行，Enter 是完成。按鈕和分頁上的字，滑鼠移過去後按 ✎。可以切換機制、攻略和頁面繼續改，未保存的修改會留著。
3. 按「保存」寫回原始檔並重建頁面。按「放棄」則全部還原。

共用介面上的字（例如「圖例說明」）改一次，每一站都會跟著改。保存只改檔案，不會提交或推送。推送前請執行 `npm test`。招式名、職位代號、數字、首頁，以及程式用來對照的標籤不能在頁面上改。首頁的字改 `sites/home.cjs`。

## 新增一站

以 DSR 為範本，走位用腳本寫，播放器、繪圖、一圖流版面和檢查都不用再寫。

| 檔案 | 要寫什麼 |
| --- | --- |
| `sites/<站>/site.cjs` | 名稱、階段數、設定儲存名稱、減傷資料來源 |
| `sites/home.cjs` | 把站名加進分類 |
| `docs/<站>/guide.js` | 攻略名稱與一圖流檔名（`guides`、`guideFiles`）、各攻略的步驟、差異表、判定時間與讀條 |
| `docs/<站>/scenes.js` | 每個機制的走位、判定、連線與點名。`s.timer(得到的時刻, 遊戲顯示的秒數, 誰, 狀態 ID)` 讓圖示倒數，沒寫就沒有數字。`s.fall(killTime(機制), 首領)` 播放死亡特效，只給真的被打倒的首領 |
| `docs/<站>/floor.js` | 場地大小、底圖、場標 |
| `docs/<站>/effects.js` | 狀態表、機制說明裡要加圖示的詞（`statusWords`）、提示、預設血量（`damageDefaults`） |
| `docs/<站>/brief.js`、`shots.js` | 右側各列對應的步驟、比較用的定格時間。「處理步驟」逐步列出 `guide.js` 的標題和說明，`[n]` 列接在該步下面；`stepWords` 改寫某一步的說明（空字串只留標題），`ownSteps` 裡的機制只列 `[n]` 列。`null` 和 `rule(n)` 列在「優先級與站位」 |
| `docs/<站>/skills.js` | 招式名稱中、英、日對照 |
| `docs/<站>/site.js` | 只有該站有的說明與操作 |
| `docs/<站>/assets/`、`credits.txt` | 場地、首領、狀態圖示與來源。`boss.png` 是首頁縮圖上的像素 Boss（64×56），`icon.png` 是分頁圖示 |
| `docs/<站>/room.css` | 由 `node tools/room.cjs <站>` 產生 |
| `sites/<站>/sheets.js`、`checks.js` | 一圖流的列、首領特性 |
| `sites/<站>/POSITIONS.md`、`README.md` | 站位依據、該站說明 |

攻略有幾套由 `guides` 決定，分頁、對照表、一圖流和檢查都照這個數量。每列文字寫一份（共通）或每套各一份，順序和 `guides` 相同。場標在 `floor.js` 的 `markSets` 每套一組。

還沒有傷害數字的站，`damageDefaults` 寫 `null`，`scenes.js` 的傷害填 0，「顯示傷害量」就不會出現。補上數字後再寫預設血量。

`site.cjs` 寫 `ready:false` 時，首頁只顯示「準備中」，不建置也不測試。`state:'監修中'` 會標在首頁、該站標題和一圖流的站名旁，拿掉這一項標示就消失。

## GitHub Pages

在 Settings → Pages 選 **Deploy from a branch**，分支選 `main`，資料夾選 `/docs`。各頁均有 `noindex`，此設定無法阻止搜尋公開儲存庫或限制持有網址者的存取。
