(function () {
  "use strict";

  const paths = {
    home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/>',
    work: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12a23 23 0 0 0 18 0M10 13v2h4v-2"/>',
    review: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 14l2 2 4-4"/>',
    ledger: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M4 6V5l13-3 1 4M21 11h-6v5h6M16.8 13.5h.2"/>',
    held: '<path d="M7 3h10M7 21h10M8 3v3c0 3 4 4 4 6s-4 3-4 6v3M16 3v3c0 3-4 4-4 6s4 3 4 6v3"/>',
    paid: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    wifi: '<path d="M2 8a17 17 0 0 1 20 0M5 12a11.5 11.5 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
    batt: '<rect x="1.5" y="6" width="18.5" height="12" rx="2"/><path d="M22 10v4"/><path d="M4 9h11v6H4z" stroke="none" fill="currentColor"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>', up: '<path d="m6 14 6-6 6 6"/>', down: '<path d="m6 10 6 6 6-6"/>',
    power: '<path d="M12 2v10M6.1 5.6a9 9 0 1 0 11.8 0"/>'
  };
  function icon(name, cls = "") {
    return '<svg aria-hidden="true" class="icon ' + cls + '" viewBox="0 0 24 24">' + paths[name] + '</svg>';
  }
  const pageNames = {home:"钱包总览",work:"进行中",review:"待验收",ledger:"余额明细",detail:"订单详情"};
  const phaseNames = {work:"进行中",review:"待验收",held:"待结算",paid:"已到账"};
  const phases = ["work","review","held","paid"];
  const moods = ["工作中","待验收","待结算","已到账"];
  const explanations = [
    ["正在整理研究来源","小钳正在执行这笔赏金订单，报酬仍由平台托管。"],
    ["周报已交付","买家正在核对交付物。订单移入「待验收」，钱包余额保持 $268.00。"],
    ["买家已验收","本单净额 $48.00 列为待结算，可在余额明细中查看。"],
    ["净收益 +$48.00","结算记录已入账，小钳举币庆祝，钱包余额更新为 $316.00。"]
  ];
  const money = cents => "$" + (cents / 100).toFixed(2);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const selected = (state, i) => state.focus === i ? " selected" : "";
  function bigMoney(amount) {
    const [whole, cents] = (amount / 100).toFixed(2).split(".");
    return '<span class="sum" aria-label="' + money(amount) + '"><span class="dollar">$</span><b>' + whole + '</b><span class="cents">.' + cents + '</span></span>';
  }
  function crab(mood) {
    return '<canvas class="crab" data-mood="' + mood + '" width="96" height="64" role="img" aria-label="' + ({working:"小钳正在敲笔电",review:"小钳正在看交付稿",settled:"小钳正在举起金币"}[mood] || "小钳") + '"></canvas>';
  }
  function top() {
    return '<div class="s-top"><img src="art/wordmark.png" alt="ClawHunt"><span class="signals">' + icon("wifi") + icon("batt","batt") + '</span></div>';
  }
  function foot(text, index) {
    return '<div class="s-bottom"><span>' + text + '</span><span>' + index + '</span></div>';
  }
  function home(state) {
    const order = state.orders[0];
    const row = (page, i) => '<button tabindex="-1" class="s-row' + selected(state,i) + '" data-item="' + i + '">' +
      icon(page,page + "-icon") + '<span class="row-title">' + pageNames[page] + '</span><span class="counter">' +
      String(state.counts[page]).padStart(2,"0") + '</span>' + icon("chevron","row-chevron") + '</button>';
    const sub = ["整理来源","等待买家核对","等待平台放款","净收益 +" + money(order.net)][state.stage];
    return '<div class="s-body"><button tabindex="-1" class="s-balance' + selected(state,0) + '" data-item="0"><span class="s-balance-top"><span>可用余额</span><span class="unit">USD</span></span>' + bigMoney(state.balance) + '</button>' +
      '<div class="work-scene phase-' + order.stage + '">' + crab(state.agentState) + '<div class="scene-info"><span class="mood"><i></i>小钳 · ' + moods[state.stage] + '</span><strong>' +
      esc(order.title) + '</strong><small>' + sub + '</small></div></div><div class="s-menu">' + row("work",1) + row("review",2) + '</div></div>' + foot("滚动选择 · 按压查看",(state.focus + 1) + "/3");
  }
  function list(state) {
    const rows = state.orders.filter(order => order.stage === state.page);
    const review = state.page === "review";
    const start = Math.floor(state.focus / 2) * 2;
    const cards = rows.slice(start,start+2).map((order, index) => '<button tabindex="-1" data-item="' + (start + index) + '" class="list-record' + selected(state,start + index) +
      '"><span class="order-meta"><span>' + esc(order.id) + '</span><span>' + esc(order.category) + '</span></span><b>' + esc(order.title) + '</b><span class="list-line"><span>' +
      esc(order.step) + '</span><strong>' + money(order.amount) + '</strong></span></button>').join("");
    return '<div class="s-body"><div class="s-head"><strong class="s-head-title">' + pageNames[state.page] + '</strong><span class="s-tag ' + state.page + '">' + rows.length + ' 笔</span></div><p class="s-intro">' +
      (review ? "已交付，等待买家核对" : "小钳正在处理的赏金订单") + '</p>' + (cards || '<p class="s-empty">暂时没有订单</p>') + '</div>' + foot("按压看详情 · 长按返回",rows.length ? (state.focus+1) + "/" + rows.length : "0/0");
  }
  function ledger(state) {
    const start = Math.floor(state.focus / 3) * 3;
    const entries = state.ledger.slice(start,start+3).map((entry, index) => '<button tabindex="-1" data-item="' + (start+index) + '" class="entry' + selected(state,start+index) +
      '"><span><b>' + esc(entry.title) + '</b><small>' + esc(entry.id) + ' · ' + (entry.stage === "held" ? "待结算" : "已到账") + '</small></span><strong class="' +
      (entry.stage === "held" ? "hold" : "") + '">' + (entry.stage === "held" ? "" : "+") + money(entry.net) + '</strong></button>').join("");
    return '<div class="s-body"><div class="ledger-heading"><b>可用余额</b><span class="unit">USD</span></div>' + bigMoney(state.balance) +
      '<div class="pending-amount"><span>待结算净额</span><strong>' + money(state.pending) + '</strong></div><div class="entry-head"><span>订单流水</span><span>' + state.ledger.length +
      ' 笔</span></div>' + entries + '</div>' + foot("按压看流水 · 长按返回",(state.focus+1) + "/" + state.ledger.length);
  }
  function detail(state) {
    const order = state.detail;
    const i = phases.indexOf(order.stage);
    const timeline = ["执行","交付","验收","到账"].map((p,j) => '<span class="' + (j===i ? "now" : j<i ? "passed" : "") + '">' + p + '</span>').join("");
    const amount = i < 2 ? order.amount : order.net;
    return '<div class="s-body"><div class="order-meta"><span>' + esc(order.id) + '</span><span>' + esc(order.category) + '</span></div><h3>' + esc(order.title) +
      '</h3><span class="s-tag ' + order.stage + '">' + phaseNames[order.stage] + '</span><div class="detail-cash"><span>' + ["约定金额","约定金额","待结算净额","已到账净额"][i] +
      '</span><strong>' + money(amount) + '</strong></div><div class="detail-phase">' + crab(["working","review","review","settled"][i]) + '<div><strong>' +
      esc(order.step) + '</strong><small>小钳 · 赏金订单</small></div></div><p class="detail-desc">' + esc(order.description) + '</p><div class="s-timeline">' +
      timeline + '</div></div>' + foot("长按滚轮返回","USD");
  }
  function screen(state) {
    if (state.asleep) return '<div class="screen-ui s-asleep" role="img" aria-label="屏幕已休眠"></div>';
    if (state.approval && !["idle","phone"].includes(state.approval.phase)) {
      return '<div class="screen-ui s-approval">' + top() + window.ClawApproval.screen(state.approval) + '</div>';
    }
    if (state.notice) return '<div class="screen-ui s-notice">' + top() + window.ClawNotices.screen(state) + '</div>';
    if (state.limits) return '<div class="screen-ui">' + top() + '<div class="s-body bounds-body"><div class="s-head"><strong class="s-head-title">卡片边界</strong></div><p class="bound-label">持卡人 · 操作权限</p><div class="bound-key"><b>看见</b><span>查看新单、工作进展和到账记录。</span></div><div class="bound-key"><b>批准</b><span>核对请求后，在卡上批准或拒绝。</span></div><div class="bound-key limit"><b>由平台处理</b><span>卡上不能出价、接单或验收。</span></div></div>' + foot("按下滚轮返回钱包","") + '</div>';
    const type = (state.page === "work" || state.page === "review") ? "list" : state.page;
    const render = {home, list, ledger, detail}[type];
    return '<div class="screen-ui s-' + type + '">' + top() + render(state) + '</div>';
  }
  window.walletScreen = screen;
  const sheet = new URLSearchParams(location.search).has("sheet");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let canvases = [];
  let lastTick = 0;
  function fit() {
    document.querySelectorAll(".lcd").forEach(el => {
      const ui = el.querySelector(".screen-ui");
      if (!ui || !el.clientWidth) return;
      const box = el.getBoundingClientRect();
      // clientWidth rounds CSS pixels; computed width retains fractional dimensions.
      const width = parseFloat(getComputedStyle(el).width) || box.width;
      const height = parseFloat(getComputedStyle(el).height) || box.height;
      ui.style.transform = "scale(" + (width / 240) + "," + (height / 274) + ")";
    });
    canvases = [...document.querySelectorAll("canvas.crab")].filter(c => c.offsetWidth && c.getClientRects().length);
    paint();
  }
  function paint() {
    canvases.forEach(canvas => {
      const ctx = canvas.getContext("2d");
      const pose = (sheet || reduced.matches) ? (canvas.dataset.mood === "settled" ? 24 : 4) : frame;
      window.drawClawCrab(ctx,canvas.dataset.mood,pose);
    });
  }
  function tick(now) {
    if (!reduced.matches && !sheet && !document.hidden && now - lastTick >= 1000/6) {
      lastTick = now;
      frame++;
      paint();
    }
    requestAnimationFrame(tick);
  }
  if (sheet) {
    document.body.classList.add("sheet-mode");
    window.buildWalletSheet();
    fit();
    window.addEventListener("load",fit);
    new ResizeObserver(fit).observe(document.getElementById("sheet"));
    return;
  }
  const model = window.ClawWallet.create();
  const approval = window.ClawApproval.create();
  const q = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const sequence = q(".sequence");
  const eventSteps = [{value:"new",name:"新单",mark:"review"}, ...phases.map((mark,i) => ({value:String(i),name:i === 0 ? "干活中" : moods[i],mark}))];
  let section = "see";
  let notice = null;
  let noticeTimer;
  let playTimer;
  let playing = false;
  let currentView = "device";
  let keyboardHold;
  let gesture;
  let tabNavigating = false;

  all(".page-nav button").forEach(button => {
    const page = button.dataset.go;
    button.innerHTML = icon(page) + '<span>' + pageNames[page] + '</span>';
  });
  sequence.innerHTML = eventSteps.map(step => '<button data-stage="' + step.value + '" title="模拟平台推送' + step.name + '"><span class="stepicon">' +
    icon(step.mark) + '</span><span>' + step.name + '</span></button>').join("");
  q('[data-act="prev"]').innerHTML = icon("up");
  q('[data-act="next"]').innerHTML = icon("down");
  q('.keys [data-act="power"]').innerHTML = icon("power");
  function snapshot() {
    return {...model.get(),notice,approval:approval.get(),limits:section === "limits"};
  }
  function clearNotice() {
    clearTimeout(noticeTimer);
    notice = null;
  }
  function stopPlayback() {
    clearTimeout(playTimer);
    playing = false;
  }
  function showView(view) {
    currentView = view;
    const product = q(".product");
    product.classList.toggle("zoom",view === "zoom");
    product.classList.toggle("back-view",view === "back");
    all("[data-view]").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.view === view)));
    q("#view-caption").textContent = {device:"正面与右侧",back:"背面与右侧",zoom:"屏幕特写"}[view];
  }
  function faceScreen() {
    if (currentView === "back") showView("device");
  }
  function changeSection(next, wake = true) {
    if (!["see","approve","limits"].includes(next)) return;
    if (next !== section) {
      clearNotice();
      stopPlayback();
      approval.reset();
      section = next;
      if (next === "approve") showView("back");
      else faceScreen();
    }
    if (wake && model.get().asleep) model.power();
  }
  function showEvent(value) {
    faceScreen();
    clearNotice();
    model.scenario(value === "new" ? 0 : Number(value));
    if (value === "new" || value === "3") {
      notice = value === "new" ? "new" : "paid";
      noticeTimer = setTimeout(() => {clearNotice();render();}, value === "new" ? 6500 : 5000);
    }
    frame = 0;
    lastTick = performance.now();
    render();
  }
  function playEvents() {
    if (playing) {stopPlayback();render();return;}
    playing = true;
    function next(i) {
      showEvent(eventSteps[i].value);
      if (i === eventSteps.length - 1) {stopPlayback();render();return;}
      playTimer = setTimeout(() => next(i + 1), i === 0 ? 4500 : 3700);
    }
    next(0);
  }
  function phoneContent(a) {
    const label = {idle:"等待碰卡",phone:"公开卡片",request:"请求已发送",secret:"等待卡端确认",confirmed:"演示已确认",declined:"请求已拒绝"}[a.phase];
    const header = '<div class="phone-meta"><span>手机端 · 模拟页面</span><b>' + label + '</b></div>';
    const actionButton = (action,text) => '<button class="flow-button primary" data-flow-act="' + action + '">' + text + '</button>';
    if (a.phase === "idle") return header + '<h3>手机碰一下背面 NFC 区</h3><p>碰卡打开小钳的公开卡片页。付款请求由页面另外发起。</p>' + actionButton("tap","模拟碰卡");
    if (a.phase === "phone") return header + '<h3>小钳的公开卡片</h3><p>卡片已打开。可向持卡人发送一笔示例请求。</p><div class="phone-pair"><span>' + a.payee + '</span><b class="phone-amount">' + money(a.amount) + '</b></div><div class="flow-actions">' + actionButton("request","发起演示请求") + '</div>';
    if (["confirmed","declined"].includes(a.phase)) {
      return header + '<h3>' + (a.phase === "confirmed" ? "持卡人已确认" : "持卡人已拒绝") + '</h3><p>' + a.payee + ' · ' + money(a.amount) + '。本次为离线演示，仅显示处理结果，钱包余额保持原值。</p>' + actionButton("again","再试一次");
    }
    const guide = a.phase === "secret" ? '<details class="phone-guide"><summary>查看八次演示口令</summary><p class="demo-pattern">上　下　按　上　下　按　上　下</p></details>' : "";
    return header + '<h3>' + a.payee + ' <span class="phone-amount">' + money(a.amount) + '</span></h3><div class="phone-pair"><span>手机核对码</span><strong>' + a.code + '</strong></div><p>' +
      (a.phase === "request" ? "请与卡面逐位核对。号码、收款方与金额一致后，按住卡片滚轮。" : "用滚轮上拨、下拨与短按输入八次。卡面只显示已输入的格数。") + '</p>' + guide;
  }
  function updateControls(state) {
    const phase = state.approval.phase;
    const isRequest = phase === "request", isSecret = phase === "secret";
    q("#wheel-hint").textContent = isRequest ? "拒绝请求" : isSecret ? "输入上 / 下" : "移动选择";
    q("#press-hint").textContent = isRequest ? "查看长按提示" : isSecret ? "输入确认键" : state.notice ? "关闭提醒" : "打开选中项";
    q("#hold-hint").textContent = isRequest ? "核对后输口令" : isSecret ? "计一次确认键" : "返回上一级";
    q("#hold-key").hidden = !(isRequest || isSecret);
    q("#back-key").hidden = isRequest || isSecret;
    q("#power-label").textContent = state.asleep ? "唤醒" : "息屏";
    all(".control-row button").forEach(button => {button.disabled = state.asleep && button.dataset.act !== "power";});
  }
  function render(announce = true) {
    const state = snapshot();
    document.body.dataset.section = section;
    all("[data-mode]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.mode === section)));
    all("[data-panel]").forEach(el => {el.hidden = el.dataset.panel !== section;});
    all(".interactive-lcd").forEach(el => {el.innerHTML = screen(state);});
    const overlay = section === "limits" || !["idle","phone"].includes(state.approval.phase);
    const parentPage = state.page === "detail" ? ({held:"ledger",paid:"ledger",work:"work",review:"review"}[state.detail.stage]) : state.page;
    all(".page-nav button").forEach(b => b.setAttribute("aria-current",String(!overlay && !notice && b.dataset.go === parentPage)));
    const selectedEvent = notice === "new" ? "new" : String(state.stage);
    all(".sequence button").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.stage === selectedEvent)));
    q("[data-play]").setAttribute("aria-pressed",String(playing));
    q("[data-play]").textContent = playing ? "暂停播放" : "自动播放";
    q("#stage-icon").innerHTML = icon(notice === "new" ? "review" : phases[state.stage]);
    q("#scene-title").textContent = notice === "new" ? "小钳收到新单" : explanations[state.stage][0];
    q("#scene-desc").textContent = notice === "new" ? "平台通知卡片亮屏，显示订单标题与约定赏金。按下滚轮即可收起提醒。" : explanations[state.stage][1];
    if (section === "approve") {
      const step = {idle:0,phone:0,request:1,secret:3,confirmed:4,declined:-1}[state.approval.phase];
      all(".approval-path li").forEach((el,i) => {
        el.classList.toggle("current",i === step || (step === 1 && i === 2));
        el.classList.toggle("complete",i < step);
      });
      const phone = q("#phone-demo");
      if (phone.dataset.phase !== state.approval.phase) {
        phone.innerHTML = phoneContent(state.approval);
        phone.dataset.phase = state.approval.phase;
      }
    }
    updateControls(state);
    if (announce) q("#a11y").textContent = state.asleep ? "设备已息屏" : state.notice ? (state.notice === "paid" ? "到账" : "新单") + "提醒" :
      section === "approve" && overlay ? q(".interactive-lcd h3")?.textContent + (state.approval.phase === "secret" ? "，已输入 " + state.approval.count + " 位" : "") :
      section === "limits" ? "卡片权限边界" : pageNames[state.page] + "，第 " + (state.focus+1) + " 项";
    fit();
  }
  function flow(action) {
    if (action === "tap") {
      changeSection("approve",false); approval.tap();
    } else if (action === "request") {
      if (model.get().asleep) model.power();
      approval.request();
      faceScreen();
    } else if (action === "again") {
      approval.reset();approval.tap();
    } else if (action === "reset") {
      approval.reset();changeSection("see");model.go("home");
    } else if (!model.get().asleep) {
      if (action === "up" || action === "down") approval.move(action === "up" ? -1 : 1);
      if (action === "clear") approval.hold("D");
      if (["hold","press","cancel"].includes(action)) approval[action]();
    }
    render();
  }
  function action(name) {
    const state = snapshot();
    if (name === "power") {
      if (!state.asleep && ["request","secret"].includes(state.approval.phase)) approval.cancel();
      model.power();render();return;
    }
    if (state.asleep) return;
    if (state.notice) {clearNotice();render();return;}
    if (section === "limits") {
      if (["press","hold","back"].includes(name)) {changeSection("see");model.go("home");}
      render();return;
    }
    if (["request","secret"].includes(state.approval.phase)) {
      flow(({prev:"up",next:"down",back:"cancel"})[name] || name);return;
    }
    if (["confirmed","declined"].includes(state.approval.phase)) {flow("reset");return;}
    stopPlayback();
    if (name === "prev" || name === "next") model.move(name === "prev" ? -1 : 1);
    else if (name === "hold" || name === "back") model.back();
    else if (name === "press") model.press();
    render();
  }
  document.addEventListener("click",event => {
    const button = event.target.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.hw || d.flowAct === "hold" || d.needHold !== undefined) {
      if (d.hw && event.detail === 0) action("press");
      return;
    }
    if (d.noticeDismiss !== undefined) {clearNotice();render();return;}
    if (d.flowAct) {flow(d.flowAct);return;}
    if (d.act) {action(d.act);return;}
    if (d.play !== undefined) {playEvents();return;}
    if (d.stage !== undefined) {stopPlayback();showEvent(d.stage);return;}
    if (d.mode) changeSection(d.mode,d.mode !== "approve");
    if (d.go) {stopPlayback();clearNotice();changeSection("see");faceScreen();model.go(d.go);}
    if (d.view) showView(d.view);
    if (d.item !== undefined) {
      stopPlayback();model.move(Number(d.item) - model.get().focus);model.press();
    }
    render();
  });
  // Resolve a press only once, even if a held button changes the displayed card.
  function startHold(target, fire) {
    const hold = {fired:false,target};
    target?.classList.add("engaged");
    hold.timer = setTimeout(() => {hold.fired = true;fire();},550);
    return hold;
  }
  function endHold(hold) {
    if (!hold) return;
    clearTimeout(hold.timer);
    hold.target?.classList.remove("engaged");
  }
  document.addEventListener("pointerdown",event => {
    tabNavigating = false;
    const hit = event.target.closest("[data-hw=wheel],[data-flow-act=hold],[data-need-hold]");
    if (!hit || event.button !== 0 || gesture || !event.isPrimary) return;
    event.preventDefault();hit.setPointerCapture(event.pointerId);
    gesture = {id:event.pointerId,y:event.clientY,dragged:false,wheel:hit.dataset.hw === "wheel",
      hold:startHold(hit,() => action("hold"))};
  });
  document.addEventListener("contextmenu",e => {if (e.target.closest("[data-hw=wheel],[data-flow-act=hold],[data-need-hold]")) e.preventDefault();});
  document.addEventListener("pointermove",e => {
    if (!gesture || gesture.id !== e.pointerId || !gesture.wheel || gesture.hold.fired) return;
    const distance = e.clientY - gesture.y;
    if (Math.abs(distance) <= 11) return;
    endHold(gesture.hold);gesture.dragged = true;gesture.y = e.clientY;action(distance > 0 ? "next" : "prev");
  });
  function endGesture(e) {
    if (!gesture || gesture.id !== e.pointerId) return;
    const g = gesture;gesture = null;endHold(g.hold);
    if (e.type === "pointerup" && !g.hold.fired && !g.dragged) action("press");
  }
  document.addEventListener("pointerup",endGesture);
  document.addEventListener("pointercancel",endGesture);
  document.addEventListener("keydown",event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    const key = event.key, button = event.target.closest("button");
    if (key === "Tab") {tabNavigating = true;return;}
    const holdButton = button?.matches("[data-flow-act=hold],[data-need-hold],[data-hw=wheel]");
    const cardKey = key === "Enter" && !(tabNavigating && button && !holdButton);
    if (cardKey || (key === " " && holdButton)) {
      event.preventDefault();
      if (!keyboardHold) {
        keyboardHold = startHold(holdButton ? button : null,() => action("hold"));
        keyboardHold.key = key;
      }
      return;
    }
    const actions = {ArrowUp:"prev",ArrowDown:"next",Escape:"back",Backspace:"back",p:"power",P:"power"};
    if (actions[key]) {endHold(keyboardHold);keyboardHold=null;tabNavigating = false;event.preventDefault();action(actions[key]);}
  });
  document.addEventListener("keyup",e => {
    if (!keyboardHold || e.key !== keyboardHold.key) return;
    e.preventDefault();const hold = keyboardHold;keyboardHold = null;endHold(hold);
    if (!hold.fired) action("press");
  });
  window.addEventListener("blur",() => {endHold(keyboardHold);keyboardHold=null;endHold(gesture?.hold);gesture=null;});
  let wheelTime = -1000;
  q(".stage-world").addEventListener("wheel",event => {
    if (event.ctrlKey || Math.abs(event.deltaY) < 1) return;
    event.preventDefault();
    if (performance.now() - wheelTime < 130) return;
    wheelTime = performance.now();action(event.deltaY > 0 ? "next" : "prev");
  },{passive:false});
  new ResizeObserver(fit).observe(q(".stage-world"));
  reduced.addEventListener("change",fit);
  render(false);
  requestAnimationFrame(tick);
}());
