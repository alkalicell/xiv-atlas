# P1–P5 站位來源與核對

單位是米，場中為 0，場地半徑 20。秒數採各階段內的動畫時間。

## 來源

| | 日野主流 | MMW |
| --- | --- | --- |
| 巨集與文字 | [Lily Doll 巨集](https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5500375/)、[時間壓縮・絕 頭標巨集](https://jp.finalfantasyxiv.com/lodestone/character/13307902/blog/5491265/)、貫たん [P2](https://kanatan.info/archives/38569803.html)、[P3](https://kanatan.info/archives/38569805.html)、[P4](https://kanatan.info/archives/38608367.html) | [聯合攻略正式版](https://docs.qq.com/doc/DUW9PQ3BNekd6anVH) |
| P1、P2 站位 | [野良主流圖解](https://fuucdayo.com/battle/5758/)與 [Tuufless Mana 版圖解](https://ffxiv.tuufless.com/mana/fru/) | 文件的圖解 |
| P3 站位 | 同上 | 時間壓縮・絕取自文件，啟示取自[官方影片](https://www.bilibili.com/video/BV1oa9LYyEHM/) |
| P4 站位 | [ぬけまる影片](https://youtu.be/nX2kfaMnCiU) | [官方影片](https://www.bilibili.com/video/BV1VaRMYxEBf/)、[時間結晶動畫](https://www.bilibili.com/video/BV1HbzQYpEde/) |
| P5 站位 | [ぬけまる影片](https://youtu.be/nzpOdfOyUNo) | 文件、[官方影片](https://www.bilibili.com/video/BV1H6RnYBExs/)、[貓爪式](https://www.bilibili.com/video/BV1TXBTYNEV5/) |

判定時間採 [cactbot 時間軸](https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/07-dt/ultimate/futures_rewritten.txt)，範圍與判定次序採 [BossMod](https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate/Dawntrail/Ultimate/FRU)。圖解量測誤差約 0.5 米。

減益的秒數採 FFLogs 通關紀錄（CRQg3fT18YwPbrH7 第 23 場、8GZYxbcWFwRVzL1Q 第 106 場）的 `applydebuff` 事件，兩場相同。遊戲沒有倒數的狀態（獵物、冰面）不顯示秒數。

## 兩套的差別

| 機制 | 日野主流 | MMW |
| --- | --- | --- |
| 場標 | 1 東北、2 東南、3 西南、4 西北 | 1 西北、2 東北、3 東南、4 西南 |
| 基本散開 | 東 H2、南 ST | 東 ST、南 H2 |
| P1 樂園絕技 | ST、D4 對調，MT 往 ST 靠一步 | ST、D4 對調，兩坦互相靠近一步 |
| P1 罪壤斷 | 王南側一橫排，單數西、雙數東 | 東西各一列，單數北、雙數南 |
| P1 三座塔補位 | D1 → D2 → D3 從北塔補滿 | 北 D1、中 D2、南 D3 |
| P2 鑽石星塵 | 全隊順時針 45° | 和同色場標的隊友對調 |
| P2 罪神聖 | 鏡像在一組順時針 45° 時，只有那組逆時針 | 同樣情況兩組都逆時針 |
| P2 鏡中奇遇 | 坦補兩側、輸出中間 | 面朝場外，左邊 MT H1 D1 D3，右邊 ST H2 D2 D4 |
| P2 光之失控 | 坦補北、輸出南，數連線的人 | 八方，從 MT 數放圈的人 |
| P2 強放逐 第 2 次 | 斜角四點 | 正四方 |
| P2 光之氾濫 | 東 D2、南 ST，東北 H2、東南 D4 | 東 ST、南 D2，東北 D4、東南 H2 |
| P3 時間壓縮・絕 同狀態兩人 | 用頭標號碼 | 照職能順序，前面的在左 |
| P3 啟示 分組 | 坦補北偏西、輸出南偏東，MT 或 D1 先換 | 坦補西、輸出東，H2 或 D4 先換 |
| P3 啟示 散開 | 照最先亮的方位，前面的站內側 | MT、D1 固定去垂直的場標 |
| P4 光與暗的龍詩 | 北 H1 H2 MT ST | 北 MT ST H1 H2 |
| P4 死亡輪迴 | 一名坦克單吃，其他七人分攤 | 兩組各去一個王 |
| P4 時間結晶 紅組順序 | H1 MT ST D1 D2 D3 D4 H2 | H1 H2 MT ST D1 D2 D3 D4 |
| P4 時間結晶 記錄位置 | 以第二組巨浪為北排 Y 字，防擊退擋第一下 | 兩組巨浪中間的數字場標，兩下都照吃 |
| P5 光塵之劍 | 往前一步、往後一步 | 貓爪式或補角式 |
| P5 覆樂園 | D1 D2 先在安全塔裡等，補師去第二座塔後面 | D1 D2 先在目標圈上等，補師穿過王到對面 |
| P5 星靈之劍 擋過的人 | 排到另一排最後 | 補進另一排第二位 |

其他分工相同。

## 坦克無敵軸

資料在 `docs/fru/invuln.js`，只看雙坦職業，兩套共通。騎戰暗槍的冷卻是 420、240、300、360 秒，`checks.js` 會核對每個搭配轉得過來。

| 雙坦 | P1 第二次爆印 | P2 四劍斬 | P3 暗夜舞蹈 | P4 真夜舞蹈 | P5 第一次孤翼 | P5 第二次孤翼 |
| --- | --- | --- | --- | --- | --- | --- |
| 戰騎 | 騎 | 戰 | 騎 | 戰 | 戰 | 騎 |
| 暗騎 | 騎 | 暗 | 騎 | 暗 | 減傷 | 都開 |
| 騎槍 | 騎 | 槍 | 騎 | 槍 | 減傷 | 都開 |
| 暗槍 | 槍 | 暗 | 槍 | 暗 | 減傷 | 都開 |
| 戰槍 | 槍＊ | 戰＊ | 槍＊ | 戰 | 戰 | 槍 |
| 戰暗 | 暗＊ | 戰＊ | 暗＊ | 戰 | 戰 | 暗 |

＊ 沒查到這個搭配的完整紀錄，照同一種分工補上。還沒用 FFLogs 核對。

- 依據：[戰騎、騎槍等搭配](https://jp.finalfantasyxiv.com/lodestone/character/48246707/blog/5622983/)、[野團巨集](https://jp.finalfantasyxiv.com/lodestone/character/36081028/blog/5741808)、[中文減傷規劃 P1 P2](https://ff14.17173.com/content/02262025/152716670.shtml)、[P3 P4](https://ff14.17173.com/content/02262025/153249662.shtml)、[P5](https://ff14.17173.com/content/02262025/153814567.shtml)、[Materia Raiding](https://materiaraiding.com/ultimate/fru)、[暗槍](https://note.com/bold_honest9813/n/n5c856837062a)。
- P3 黑色光環：兩坦開減傷分攤。MMW 也寫可以開無敵或單吃，但同一人 50 秒後的暗夜舞蹈就轉不好，所以不畫。
- P3 暗夜舞蹈：MMW 預設 MT 引導，並寫明由 ST 引導時兩坦交換位置。輪到 ST 開無敵時照這一句畫。
- P4 真夜舞蹈：Lily Doll 寫騎士以外的坦克開無敵吃兩下，MMW 影片也是一人吃兩下。ぬけまる 影片的 MT、ST 各吃一下留在文字裡。

## 和原圖不同的地方

- 日野主流的光之失控，集合點是 A、C 附近。第一批光球有一顆在正北，所以北組畫在北偏東，剛好離開爆炸範圍。
- P1 雷線的扇形，日野圖解寫 90°，動畫照 BossMod 畫 120°。
- P5 光與暗的孤翼，兩套都寫 225°，BossMod 用 240°，動畫畫 225°。
- MMW 時間結晶的碎靈一擊，D1 的位置往外移一點，避開正北的碎片。

## 照實機影片定的

影片是 youtube.com/watch?v=3-5oIvVo6p4（日野打法，MT 視點）和另外三部通關影片，2027-01-02 核對。用場標和場地邊換算，誤差約 1 米。

| 項目 | 影片看到的 |
| --- | --- |
| P1 王身上的火和雷 | 背後兩圈有缺口的環和一顆小球，火是橘色燃燒，雷是深藍加白色閃電 |
| P1 光輪召喚的分身 | 在 (0,-12)，朝南 |
| P2 強放逐 | 頭上一圈光軌，白底金橫紋的球沿圈繞行。只拍到一顆的那種，四顆照同樣樣子畫 |
| P2 踢擊、雙劍技 | 姿勢看不出先後，只能看讀條 |
| P3 地獄審判 | 巫女在 (0,10)，朝北 |
| P3 沙漏 | 半徑約 9，和 9.5 在誤差內 |
| P2 光之失控 | 六座塔上方各有一顆銀灰大球，139 秒落下、143.7 秒落地。中央的塔 150.1 秒就出現 |
| P4 開場的濕婆 | 離場中 9.2 到 9.3（兩隊），一出現就在那裡，北側南側都有 |
| P4 光之巨浪 | 濕婆浮在巨浪那一側的場外，放出第一條後消失。離場邊多遠量不準，畫 22.4 |
| P4 神聖之翼 | 白色大羽翼，不發光。舉高的那一側會被打 |
| P4 時間結晶的沙漏 | 打完還立著，約 147 秒一起碎掉。圖上打完的畫淡 |
| P5 光塵之劍 | 爆炸前整條寬帶和箭頭，光是藍白、暗是桃紅 |
| P5 死亡輪迴 | 兩組踩在目標圈邊線上，左右相距約 10（一隊，日野） |
| P5 覆樂園的塔 | 第一座不固定，兩輪都是逆時針輪流 |
| P5 潘朵拉的翅膀 | 左手白、右手黑。覆樂園讀完時同時亮，之後先打的那側亮到命中 |
| P5 星靈之劍 | 白翼那側光條金黃，黑翼那側紫紅 |

## 待核對

| 項目 | 目前的做法 |
| --- | --- |
| P2 暗水晶離場中的距離 | 各來源不同，照 MMW 的圖 |
| P4 天光輪迴集合在哪一側 | 日文來源沒指定，圖以東北示範 |
| P4 死亡輪迴的次數 | cactbot 寫五下，攻略寫四下，照攻略 |
| P4 第二次龍頭的時間（約 114.9 秒）、白圈的半徑 | 沒有公開數據，由影片估計 |
| 地板花紋 | 取自 Tuufless 圖解，還沒和遊戲畫面比對 |
| 承傷數字 | 還沒有可引用的數據，不列估值 |

## 狀態圖示待補

機制說明裡提到、但還沒有圖示的狀態。編號查自繁中版 Status.csv。

| 狀態 | 狀態編號 | 圖示號碼 | 在哪裡 |
| --- | --- | --- | --- |
| 凍結（寒波的凍住） | 沒查到 | 同名的有好幾種 | P2 強放逐（第二次） |

沒有同場八人的完整座標紀錄。沒有指定的走動路線與隨機點名，採其中一種可行示例。

## 首領的死亡特效

只給血量要打到 0% 才過關的首領。擊殺時刻是示例，畫在階段結尾。依據 [cactbot 時間軸](https://github.com/OverlayPlugin/cactbot/tree/main/ui/raidboss/data)、[BossMod](https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate)。

| 階段 | 首領 | 死亡特效 |
|---|---|---|
| P1 | 絕命戰士 | 有 |
| P2 | 濕婆 | 沒有，低於 20% 就過關 |
| P2 後 | 永久冰晶 | 不是首領，沒有 |
| P3 | 暗之巫女 | 沒有，低於 20% 就過關 |
| P4 | 濕婆、暗之巫女 | 有，兩王同時 |
| P5 | 潘朵拉 | 有 |
