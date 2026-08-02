# 萬界寶鋪 · 創作工坊 —— 獨立部署版

這是一個可以獨立部署、擁有自己網址的完整專案。前端負責畫面，後端(`api/generate.js`)在伺服器端安全呼叫 Anthropic API，你的 API 金鑰不會暴露在瀏覽器裡。

## 你需要準備

1. 一個 **GitHub 帳號**（免費）：https://github.com
2. 一個 **Vercel 帳號**（免費，用 GitHub 登入即可）：https://vercel.com
3. 一組 **Anthropic API 金鑰**：
   - 前往 https://console.anthropic.com
   - 註冊/登入後，左側選單找「API Keys」
   - 點「Create Key」建立一組金鑰，複製起來（只會顯示一次）
   - 注意：Claude API 是**用量計費**，不是 claude.ai 訂閱，需要先儲值（通常最低 $5 美金）才能開始呼叫

## 部署步驟（約10分鐘）

### 第一步：把專案放到 GitHub

1. 到 GitHub 建立一個新的 repository（例如叫 `wanjie-workshop`）
2. 把這個資料夾裡的所有檔案上傳上去（可以直接在 GitHub 網頁上拖曳上傳，不需要指令）

### 第二步：在 Vercel 建立專案

1. 登入 https://vercel.com，點「Add New」→「Project」
2. 選擇剛剛上傳的 GitHub repository，點「Import」
3. Framework Preset 選 **Vite**（通常會自動偵測）
4. 先**不要急著按 Deploy**，往下找「Environment Variables」設定區

### 第三步：設定你的 API 金鑰（最重要的一步）

在「Environment Variables」欄位：

- Key 填：`ANTHROPIC_API_KEY`
- Value 填：你剛剛從 console.anthropic.com 複製的金鑰
- 按「Add」加入

這樣金鑰就安全地存放在 Vercel 伺服器端，前端程式碼永遠不會看到它。

### 第四步：部署

點擊「Deploy」，等待約1分鐘，Vercel 就會給你一個網址，例如：
`https://wanjie-workshop-xxxx.vercel.app`

這就是你**真正獨立、可以分享給任何人使用**的網頁了。

## 之後要更新內容怎麼辦？

只要修改 GitHub 上的檔案（或用 Git 推送新版本），Vercel 會自動偵測並重新部署，網址不會改變。

## 常見問題

**Q: 網頁顯示「伺服器未設定 ANTHROPIC_API_KEY」？**
A: 回到 Vercel 專案設定 → Settings → Environment Variables，確認有正確加入 `ANTHROPIC_API_KEY`，加入後需要手動觸發一次 Redeploy 才會生效。

**Q: 呼叫失敗，錯誤訊息像是額度或帳單問題？**
A: 到 console.anthropic.com 檢查帳戶餘額，Claude API 需要先儲值才能使用，跟 claude.ai 訂閱是分開計費的。

**Q: 想要換成別的視覺風格或修改文案？**
A: 直接修改 `src/App.jsx` 裡的文字或顏色（`style={{ color: "#xxxxxx" }}` 這種寫法），存檔後推送到 GitHub，Vercel 會自動更新。
