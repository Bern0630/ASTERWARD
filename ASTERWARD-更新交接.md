# ASTERWARD 更新交接

## 目前進度

第一版在原 Mac 的 `/Users/bernardc/Desktop/ASTERWARD`，目前是未提交的本機改動。研究與學習文章在正文下方新增整列可點擊的返回卡片，中英文各自回到對應列表。學習文章原本在標題下方的返回連結已移除，六篇中英文文章的標題也已移除 D0、Week 01、Week 02 等前綴。文章網址維持原樣。

差異檢查已通過。建置與瀏覽器驗證尚未完成，也未發布。原 Mac 的 Astro 開發伺服器在載入相依套件時卡住，該次預覽程序已結束。iCloud 是否造成讀取變慢仍待確認。

## 換裝置後的執行順序

1. **先移交未提交的改動。** 單純從 GitHub 重新 clone 不會包含這一版。在原 Mac 的專案目錄執行以下命令，將產生的 patch 和本交接檔傳到另一台裝置。patch 會包含這十個已修改的追蹤檔案。

   ```sh
   git diff HEAD -- src/layouts/ArticleLayout.astro src/components/LearningPage.astro src/pages/trends src/pages/en/trends src/content/learning > ../ASTERWARD-article-return.patch
   ```

2. **在新裝置準備本機工作目錄。** 建議放在 iCloud 同步範圍之外，例如 `~/Projects/ASTERWARD`。從 `https://github.com/Bern0630/ASTERWARD.git` clone，使用符合 Astro 要求的 Node.js 22（至少 22.22.0）及 pnpm 10。把 patch 放在專案目錄的上一層。若改用完整專案副本，先用 `git status --short` 確認改動已在副本，再跳過套用 patch。

   ```sh
   git apply --check ../ASTERWARD-article-return.patch
   git apply ../ASTERWARD-article-return.patch
   pnpm install --frozen-lockfile
   pnpm run dev
   ```

   等終端機印出 `Local` 網址再開啟。若超過一分鐘仍沒有網址，先記下終端輸出、`node -v` 與 `pnpm -v`，再查啟動程序。跨裝置時重新安裝套件即可，可省去搬移 `node_modules`。

3. **驗收後再建置。** 各開一篇中英文研究文章與學習文章，確認卡片位於正文和頁尾之間，點擊會返回同語言的列表。確認學習文章列表、正文標題和瀏覽器分頁都沒有課程編號。縮到手機寬度檢查卡片是否好點，並用 Tab 測試焦點框。接著執行：

   ```sh
   pnpm run build
   pnpm run verify
   git diff --check
   ```

## 發布網站

- **GitHub Pages**：目前 repo 的 `.github/workflows/deploy.yml` 會在改動推送到 `main` 後建置、驗證並部署。驗收通過後，提交本次的網站改動並合併或推送到 `main`，到 GitHub Actions 確認 **Deploy to GitHub Pages** 成功，再開部署紀錄提供的網址抽查。
- **截圖中的 ChatGPT Sites 網址**：`asterward.fairy-lemon-0493.chatgpt.site` 是另一個發布目標。目前這個 checkout 沒有 `.openai/hosting.json`，尚未確認它與該站的發布來源關係。若要更新這個網址，先在 Sites 選中既有的 ASTERWARD，確認站點及其來源儲存庫，把驗證過的改動同步到該站來源，再透過 Sites 發布新版本並沿用既有瀏覽權限。以原網址實際出現新版內容作為完成條件。
