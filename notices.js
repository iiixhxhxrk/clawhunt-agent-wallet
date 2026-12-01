(function () {
  "use strict";

  const money = cents => "$" + (cents / 100).toFixed(2);
  const escapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const escapeText = value => String(value).replace(/[&<>"']/g, char => escapes[char]);

  function screen(state) {
    const paid = state.notice === "paid";
    const order = state.orders[0];
    const label = paid ? "到账提醒" : "新单提醒";
    const headline = paid ? "+" + money(order.net) : "小钳中标了";
    const orderTitle = escapeText(order.title);
    const mood = paid ? "settled" : "working";
    const note = paid ? "本单净收益" : "已加入进行中列表";
    const status = paid ? "结算后余额" : "约定赏金";
    const amount = money(paid ? state.balance : order.amount);
    return `<section class="event-notice ${paid ? "notice-paid" : "notice-new"}" aria-label="${label}">
      <div class="notice-head"><span class="notice-label"><i aria-hidden="true"></i>${label}</span><span class="notice-id">${escapeText(order.id)}</span></div>
      <div class="notice-scene">
        <span class="notice-kicker">${note}</span>
        <strong class="notice-headline">${headline}</strong>
        <canvas class="crab" data-mood="${mood}" width="96" height="64" role="img" aria-label="${paid ? "小钳举起金币" : "小钳开始工作"}"></canvas>
      </div>
      <div class="notice-ticket">
        <strong class="notice-order">${orderTitle}</strong>
        <div class="notice-amount"><span>${status}</span><strong>${amount}</strong></div>
      </div>
    </section>
    <div class="notice-foot"><span>按下滚轮关闭提醒</span><button type="button" tabindex="-1" data-notice-dismiss>知道了</button></div>`;
  }

  window.ClawNotices = { screen };
}());
