(function () {
  "use strict";

  const demo = { code: "417", amount: 1250, payee: "峰会咖啡" };
  const demonstrationPattern = "UDOUDOUD";

  function create() {
    let phase = "idle";
    let count = 0;
    let matched = true;
    let error = "";
    let hint = "";

    function get() {
      return { ...demo, phase, count, error, hint };
    }

    function enter(next) {
      phase = next;
      count = 0;
      matched = true;
      error = "";
      hint = "";
      return get();
    }

    function add(key) {
      // Only the match-so-far and count live in memory. No entered sequence is
      // retained, transmitted, exposed in a snapshot or written to storage.
      matched = matched && key === demonstrationPattern[count];
      count += 1;
      error = "";
      hint = "";
      if (count === demonstrationPattern.length) {
        if (matched) {
          phase = "confirmed";
        } else {
          enter("secret");
          error = "wrong";
          hint = "口令不对，请重新输入";
        }
      }
      return get();
    }

    function tap() {
      return phase === "idle" ? enter("phone") : get();
    }

    function request() {
      return phase === "phone" ? enter("request") : get();
    }

    function cancel() {
      if (phase === "phone") return enter("idle");
      if (phase === "request" || phase === "secret") return enter("declined");
      return get();
    }

    function hold(key = "O") {
      if (phase === "request" && key === "O") return enter("secret");
      if (phase !== "secret") return get();
      if (key === "U") return cancel();
      if (key === "O") return add("O");
      if (key === "D") {
        enter("secret");
        hint = "已清空，请重新输入";
      }
      return get();
    }

    function press() {
      if (phase === "secret") return add("O");
      if (phase === "request") hint = "继续按住滚轮以输入口令";
      return get();
    }

    function move(delta) {
      if (!Number.isFinite(delta) || delta === 0) return get();
      if (phase === "request") return cancel();
      if (phase === "secret") return add(delta < 0 ? "U" : "D");
      return get();
    }

    function reset() {
      return enter("idle");
    }

    return { get, tap, request, hold, press, move, cancel, reset };
  }

  const paths = {
    seal: '<path d="m12 2 8 3.2v6.4c0 4.8-3.4 8.2-8 10.4-4.6-2.2-8-5.6-8-10.4V5.2z"/><path d="m8.5 11.5 2.4 2.5 4.9-5.1"/>',
    lock: '<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    wheel: '<rect x="7.2" y="2" width="9.6" height="20" rx="4.8"/><path d="M10 7h4m-4 3h4m-4 3h4"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m7.8 12.1 2.8 2.8 5.6-5.8"/>',
    decline: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function control(action, label, primary = false) {
    return '<button type="button" tabindex="-1" class="ap-control' + (primary ? " ap-primary" : "") + '" data-flow-act="' + action + '">' + label + '</button>';
  }

  function title(name, text) {
    return '<div class="ap-heading"><span class="ap-symbol">' + icon(name) + '</span><h3>' + text + '</h3></div>';
  }

  function footer() {
    return '<div class="s-bottom ap-foot"><span>试运行 · 仅记录，不扣款</span><span>USD</span></div>';
  }

  function requestScreen(state) {
    const amount = "$" + (state.amount / 100).toFixed(2);
    const digits = Array.from(state.code, digit => '<i>' + escapeText(digit) + '</i>').join("");
    return title("seal", "付款请求") +
      '<div class="ap-payee"><span>付给</span><strong>' + escapeText(state.payee) + '</strong></div>' +
      '<div class="ap-amount">' + amount + '<small>USD</small></div>' +
      '<div class="ap-match"><div><b>核对码</b><small>请与手机页面比对</small></div><span class="ap-digits" aria-label="核对码 ' + escapeText(state.code) + '">' + digits + '</span></div>' +
      '<div class="ap-actions">' + control("hold", icon("wheel") + "长按输口令", true) + control("cancel", "拒绝") + '</div>' +
      '<p class="ap-help">' + escapeText(state.hint || "核对无误后，长按滚轮") + '</p>';
  }

  function secretScreen(state) {
    const slots = Array.from({ length: 8 }, (_, i) => '<i class="' + (i < state.count ? "filled" : "") + '"></i>').join("");
    return title("lock", "输入确认口令") +
      '<p class="ap-caption">' + escapeText(state.payee) + ' · $' + (state.amount / 100).toFixed(2) + '</p>' +
      '<div class="ap-progress"><span>八键口令</span><b>' + state.count + ' / 8</b></div>' +
      '<div class="ap-slots" aria-label="已输入 ' + state.count + ' 位">' + slots + '</div>' +
      '<p class="ap-message' + (state.error ? " ap-error" : "") + '">' + escapeText(state.hint || "用滚轮输入，键值始终隐藏") + '</p>' +
      '<div class="ap-keyrow">' + control("up", "<b>U</b>滚上") + control("down", "<b>D</b>滚下") + control("press", "<b>O</b>短按") + '</div>' +
      '<div class="ap-secondary">' + control("clear", "清空重输") + control("cancel", "拒绝请求") + '</div>';
  }

  function resultScreen(state) {
    const done = state.phase === "confirmed";
    return '<div class="ap-result ' + (done ? 'ap-success' : 'ap-declined') + '"><div class="ap-resultmark">' + icon(done ? "check" : "decline") + '</div>' +
      '<h3>' + (done ? "已确认" : "已拒绝") + '</h3><p>' + (done ? "本次确认已在演示中记录" : "本次请求已结束") + '</p></div>' +
      '<div class="ap-receipt"><span>' + escapeText(state.payee) + '</span><strong>$' + (state.amount / 100).toFixed(2) + '</strong></div>' +
      '<div class="ap-finish">' + control("reset", "返回钱包", true) + '</div>';
  }

  function screen(state) {
    const render = { request: requestScreen, secret: secretScreen, confirmed: resultScreen, declined: resultScreen }[state.phase];
    if (!render) return "";
    return '<div class="s-body ap-body">' + render(state) + '</div>' + footer();
  }

  window.ClawApproval = { create, screen };
}());
