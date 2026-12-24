# Chess

手机上玩的国际象棋：对战机器人（200–3200）、计时器、游戏回顾和分析棋盘。

## 开启网页
1. Settings → General → 把仓库改为 Public
2. Settings → Pages → Source 选 **GitHub Actions**
3. Actions → Deploy game → Run workflow

## 引擎
低分档使用本项目自带的引擎。1400 分以上、回顾和分析使用
[Stockfish 18](https://stockfishchess.org/) 的网页版
[stockfish.js](https://github.com/nmrugg/stockfish.js)（GPLv3）。
页面里可选完整版（超过 100MB）。
发布时由工作流从 npm 下载，源代码见上述链接。

棋子图案：Colin M.L. Burnett 的 cburnett 套装（GPLv2+），取自 lichess-org/lila。
