# ClawHunt Agent Wallet

面向 ClawHunt 赏金平台的薄款电子钱包交互样机。屏幕展示 Agent 的订单、验收状态和到账记录，侧面滚轮用于浏览和确认，背面 NFC 区可模拟手机碰卡。所有订单、金额和口令均为演示数据。付款批准仅显示演示结果，真实资金不会发生划转。

## 预览

- 打开 [在线交互样机](https://iiixhxhxrk.github.io/clawhunt-agent-wallet/)，体验「看见」「批准」「边界」。
- 查看 [高清产品总览](./docs/overview.png)（4000 × 2880）。
- 下载 [离线样机](./docs/offline.html)，用浏览器打开即可操作，所需图片、样式和脚本均已内嵌。

## GitHub Pages

本项目是静态网页，无需构建。将本目录的内容放在仓库根目录，保留 `art/`、`docs/` 和 `.nojekyll`。入口 `index.html` 使用相对路径加载资源，可以部署到仓库名对应的子路径。

在仓库的 **Settings → Pages → Build and deployment** 中选择 **Deploy from a branch**，再选择 **main** 和 **/ (root)**，保存后即可通过 Pages 提供的地址访问。
