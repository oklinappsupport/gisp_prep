# GISPrep Lab 快速開始（繁體中文）

GISPrep Lab 是準備 GISCI GISP 考試（2019 blueprint）的開源練習網站。需要 Node.js 20 以上，不需安裝套件或 API key。

## 在自己的電腦上使用

1. 下載或 clone 這個專案。
2. Windows：雙擊 `Start GISPrep.cmd`。其他系統：在專案資料夾執行 `npm start`，再開啟 `http://localhost:4173`。
3. 啟動視窗會顯示手機／其他電腦可用的區網網址（例如 `http://192.168.x.x:4173`）。手機和電腦需連同一個 Wi-Fi，且主機電腦保持開機。
4. 若其他裝置連不上，右鍵 `Enable LAN Access.cmd` 選「以系統管理員身分執行」一次。

## 保存進度

1. 打開上方 **Login / sync**，輸入自己選的名稱，按 **Open profile**（不需要密碼）。
2. 作答、標記、筆記、複習卡與考試紀錄會自動保存；確認出現 **Saved on server**。
3. 另一台裝置輸入**同一名稱**即可取回同一份進度；不同名稱是不同紀錄。

名稱不是密碼，知道名稱的人就能開啟該紀錄，只適合在信任的網路使用。進度存在 `data/profiles/`，請定期備份整個 `data` 資料夾，也可在網頁 **Backup & settings** 下載 JSON 備份。

## 放到網路上（Cloudflare 免費方案）

雙擊 `Deploy to Cloudflare.cmd`：第一次會開瀏覽器登入你自己的 Cloudflare 帳號、建立免費 D1 資料庫並發佈網站到 `https://gisprep.<你的子網域>.workers.dev`。詳見 README 的 “Host it online”。

## 題庫說明

所有題目都是為本專案撰寫的原創練習題（多數由 AI 撰寫並經獨立審查），不是 GISCI 官方、退役或回憶題。GISCI 官方學習指南與練習考試只提供連結；網站的 **Import GISCI PDF** 功能只會在你的瀏覽器中讀取你自己下載的官方 PDF，題目只存入你自己的紀錄。答題百分比不等於官方 scaled score。
