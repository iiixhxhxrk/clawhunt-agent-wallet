(function () {
  "use strict";

  function wallet(stage, page) {
    const model = window.ClawWallet.create();
    model.scenario(stage);
    return model.go(page);
  }

  function display(state, extraClass = "") {
    return '<div class="lcd ' + extraClass + '">' + window.walletScreen(state) + '</div>';
  }

  function approvals() {
    const card = window.ClawApproval.create();
    card.tap();
    const request = card.request();
    card.hold();
    card.move(-1);
    card.move(1);
    const partial = card.press();
    card.move(-1);
    card.move(1);
    card.press();
    card.move(-1);
    const confirmed = card.move(1);
    const base = wallet(0, "home");
    return [request, partial, confirmed].map(approval => ({ ...base, approval }));
  }

  function panel(title, state, tone) {
    return '<figure class="plate-sample tone-' + tone + '">' +
      display(state, "plate-lcd") +
      '<figcaption><i aria-hidden="true"></i>' + title + '</figcaption></figure>';
  }

  window.buildWalletSheet = function buildWalletSheet() {
    const sheet = document.getElementById("sheet");
    document.body.classList.add("sheet-mode");
    const work = wallet(0, "home");
    const reviews = wallet(1, "review");
    const paid = wallet(3, "home");
    const [verify, secret, confirmed] = approvals();
    sheet.innerHTML = `
      <header class="plate-head">
        <img src="art/wordmark.png" alt="ClawHunt">
        <span>电子钱包 <i>/</i> 产品设计总览</span>
      </header>

      <section class="plate-product" aria-label="钱包外观与实体控制">
        <div class="plate-product-title"><h1>Agent Wallet<span>.</span></h1><p>Agent 赏金钱包 <i></i> 薄款滚轮样机</p></div>
        <div class="plate-hardware">
          <div class="plate-shadow" aria-hidden="true"></div>
          <div class="front-shell plate-front">
            <img class="shell" src="art/slim-front.webp" alt="烟灰半透明薄款机身，屏幕下方右侧有格栅">
            <div class="lcd-opening">${display(work)}</div>
          </div>
          <img class="plate-side" src="art/slim-side.webp" alt="右侧由上到下是绿色指示灯、黑色滚轮、银色侧键">
          <div class="plate-callout control-led"><i aria-hidden="true"></i><h3>绿色指示灯</h3></div>
          <div class="plate-callout control-wheel"><i aria-hidden="true"></i><h3>侧边滚轮</h3><p>上 / 下选择 · 按下打开<br>浏览时长按返回</p></div>
          <div class="plate-callout control-power"><i aria-hidden="true"></i><h3>银色侧键</h3><p>息屏 / 唤醒</p></div>
          <figure class="plate-rear"><div><img src="art/slim-back.webp" alt="真实背面下部 NFC 碰卡区"></div><figcaption>背面 NFC 碰卡</figcaption></figure>
          <div class="plate-material"><i></i> 烟灰半透明机身 <span>正面、右侧及背面局部</span></div>
        </div>
      </section>

      <section class="plate-group plate-see" aria-label="看见订单与收益">
        <div class="plate-group-title"><h2>看见</h2><p>新单和到账会亮屏提醒，滚轮可查订单和余额。</p></div>
        <div class="plate-panels">
          ${panel("新单通知", { ...work, notice: "new" }, "blue")}
          ${panel("进行中订单", wallet(0, "work"), "blue")}
          ${panel("待验收订单", reviews, "amber")}
          ${panel("到账通知", { ...paid, notice: "paid" }, "green")}
        </div>
      </section>

      <section class="plate-group plate-approve" aria-label="持卡人批准一次支付">
        <div class="plate-group-title"><h2>批准</h2><p>由持卡人在卡上核对这笔支付，再输入八键口令。</p></div>
        <div class="plate-panels">
          ${panel("核对支付请求", verify, "amber")}
          ${panel("输入八键口令", secret, "blue")}
          ${panel("查看确认结果", confirmed, "green")}
        </div>
      </section>

      <section class="plate-bounds" aria-label="设备能力边界">
        <h2>边界</h2>
        <div><h3>碰卡打开手机页</h3><p>NFC 仅打开手机上的平台页面。<br>每笔支付都由持卡人决定。</p></div>
        <div><h3>平台核对口令</h3><p>平台核对八键序列。<br>卡内不保存口令。</p></div>
        <div><h3>订单操作留在平台</h3><p>卡片展示订单进度与收益。<br>不能出价、接单或验收订单。</p></div>
      </section>

      <footer class="plate-foot">
        <div><strong>片中参考规格</strong><small>（滚轮样机待实测）</small>
          <span>60 × 95 × 8.5 mm</span><i>/</i><span>50 g</span><i>/</i><span>500 mAh</span><i>/</i><span>NFC</span><i>/</i><span>Wi-Fi</span></div>
        <small>订单、余额与支付均为演示数据</small>
      </footer>`;
  };
})();
