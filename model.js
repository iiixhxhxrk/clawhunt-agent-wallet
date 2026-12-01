(function () {
  "use strict";

  const homePages = ["ledger", "work", "review"];
  const demoStages = [
    { stage: "work", step: "整理来源", description: "正在核对公开数据，为本期周报整理来源和市场变化。" },
    { stage: "review", step: "等待买家验收", description: "周报、数据表和来源清单已交付，等待买家核对。" },
    { stage: "held", step: "已验收，等待放款", description: "买家已验收周报。款项将在平台满足放款条件后入账。" },
    { stage: "paid", step: "净收益已入账", description: "这笔订单已结算，净收益已计入钱包余额。" }
  ];

  // All example amounts are integer USD cents. The quoted and net amounts
  // belong to each order; the model does not infer a platform fee rate.
  const featuredOrder = {
    id: "CH-0218", title: "市场情报周报", category: "数据研究", amount: 5000, net: 4800
  };
  const otherOrders = [
    { id: "CH-0214", title: "商品目录去重", category: "数据处理", amount: 7500, net: 7200,
      stage: "work", step: "核对重复记录", description: "正按商品编码与规格合并重复项，并保留异常记录供复核。" },
    { id: "CH-0209", title: "接口回归报告", category: "软件测试", amount: 10000, net: 9600,
      stage: "review", step: "等待买家验收", description: "回归用例和执行报告已提交，买家可逐项检查结果。" },
    { id: "CH-0206", title: "产品页面适配", category: "前端开发", amount: 15000, net: 14400,
      stage: "paid", step: "净收益已入账", description: "已交付移动端页面及源文件，本单净收益已入账。" },
    { id: "CH-0198", title: "数据字段校对", category: "数据处理", amount: 8000, net: 7600,
      stage: "paid", step: "净收益已入账", description: "字段映射表和校对记录已交付，本单净收益已入账。" },
    { id: "CH-0192", title: "周报排版模板", category: "内容设计", amount: 5000, net: 4800,
      stage: "paid", step: "净收益已入账", description: "可编辑模板与使用示例已交付，本单净收益已入账。" }
  ];

  function create() {
    let stage = 0;
    let asleep = false;
    let path = [{ page: "home", focus: 1 }];

    function get() {
      const current = path[path.length - 1];
      const orders = [
        { ...featuredOrder, ...demoStages[stage] },
        ...otherOrders.map(order => ({ ...order }))
      ];
      const ledger = orders
        .filter(order => order.stage === "held" || order.stage === "paid")
        .map(order => ({
          id: order.id, title: order.title, net: order.net, stage: order.stage,
          label: order.stage === "held" ? "待放款" : "已入账"
        }));
      const counts = { work: 0, review: 0, held: 0 };
      let balance = 0;
      let pending = 0;
      for (const order of orders) {
        if (order.stage === "paid") {
          balance += order.net;
        } else {
          counts[order.stage] += 1;
          if (order.stage === "held") pending += order.net;
        }
      }
      return {
        page: current.page, focus: current.focus, asleep, stage,
        agentState: ["working", "review", "review", "settled"][stage],
        orders, ledger, counts, pending, balance,
        detail: orders.find(order => order.id === current.id) || null
      };
    }

    // The index always identifies a visible row. On the ledger the summary
    // amounts are fixed headers, and focus 0 selects the first ledger entry.
    function items(state) {
      if (state.page === "home") return homePages;
      if (state.page === "ledger") return state.ledger;
      return state.orders.filter(order => order.stage === state.page);
    }

    function move(delta) {
      const state = get();
      const rows = items(state);
      if (asleep || !rows.length || !Number.isFinite(delta)) return state;
      const next = state.focus + Math.trunc(delta) % rows.length;
      path[path.length - 1].focus = (next + rows.length) % rows.length;
      return get();
    }

    function press() {
      const state = get();
      if (asleep || state.page === "detail") return state;
      const item = items(state)[state.focus];
      if (state.page === "home") {
        path.push({ page: item, focus: 0 });
      } else if (item) {
        path.push({ page: "detail", id: item.id, focus: 0 });
      }
      return get();
    }

    function back() {
      if (!asleep && path.length > 1) path.pop();
      return get();
    }

    function power() {
      asleep = !asleep;
      return get();
    }

    // The desktop's direct page shortcuts wake the display and give the
    // hardware back button the same parent as entry through the home menu.
    function go(page) {
      if (page !== "home" && !homePages.includes(page)) return get();
      const focus = page === "home" ? path[0].focus : homePages.indexOf(page);
      path = [{ page: "home", focus }];
      if (page !== "home") path.push({ page, focus: 0 });
      asleep = false;
      return get();
    }

    function scenario(index) {
      if (!Number.isInteger(index) || !demoStages[index]) return get();
      stage = index;
      asleep = false;
      path = [{ page: "home", focus: 1 }];
      return get();
    }

    return { get, move, press, back, power, go, scenario };
  }

  window.ClawWallet = { create };
}());
