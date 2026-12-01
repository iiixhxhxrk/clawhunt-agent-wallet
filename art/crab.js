// Each frame is a transparent 96 × 64 sprite. Advance the integer frame at 6 fps.
// "settled" plays once and holds its final pose. Reset frame to 0 for a new settlement.
(function () {
  "use strict";

  const lit = {
    ink: "#172934", ivory: "#fff5d6",
    line: "#8d9997", metal: "#687a7d", rim: "#b4c2b9", screen: "#25373b",
    signal: "#c4e59c", paper: "#e9dfc7", gold: "#ffbe57", goldRim: "#ce763b"
  };
  const dim = {
    ...lit, ivory: "#c4bcab", signal: "#8c9b84"
  };
  // Flat bands hold their contours when the blue-to-teal brand mark is reduced.
  const shellInks = {
    red:   ["#4c9cf5", "#459fea", "#38addb", "#2ab8ce", "#1ec3ba"],
    hot:   ["#73b5ff", "#68b9fb", "#5bc8ed", "#50d2dc", "#52d8ce"],
    light: ["#a6d7ff", "#9ad8ff", "#92def9", "#8ee4ed", "#95ebdc"],
    shade: ["#2f74ad", "#2e7da8", "#277e9c", "#258a94", "#208c80"],
    deep:  ["#235272", "#20536d", "#1c5a68", "#1b6067", "#176059"],
    cheek: ["#b0e2ff", "#b0e2ff", "#98eaef", "#98eaef", "#98eaef"]
  };
  const sleepyInks = {
    red: "#638992", hot: "#80a4ab", light: "#acc0bd",
    shade: "#416469", deep: "#354c51", cheek: "#99aaa7"
  };

  // The cut-out between the fingers keeps the silhouette readable on the TFT.
  const claw = [
    "   HH       hh  ",
    "  HLLH     hLLh ",
    " HLLLRH    hLRh ",
    " HLLRRH    hRRh ",
    "hLLRRRH   hRRRh ",
    "hLRRRRH  hRRRSh ",
    "hLRRRRHHhRRRRSh ",
    "hLRRRRRRRRRRSSs ",
    " hRRRRRRRRRSSs  ",
    "  hRRRRRRRSSs   ",
    "   hSSSSSSss    ",
    "     sssss      "
  ];
  const shell = [
    "          hhhhhhhhhhhhhhhh           ",
    "       hhHLLLLLLLLLLLLLLLHhhh        ",
    "    hhHLLLHHHHHHHHHHHHHHHHHHHhh     ",
    "   hLLLHHHHRRRRRRRRRRRRRRRRHHHHh    ",
    "  hLLHHRRRRRRRRRRRRRRRRRRRRRRRHHh   ",
    " hLHHRRRRRRRRRRRRRRRRRRRRRRRRRRHHh  ",
    "hHHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRHHh ",
    "hHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRHh ",
    "hHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRHh ",
    "hHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRh ",
    "hHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRh ",
    " hRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSh  ",
    "  hRRRRRRRRRRRRRRRRRRRRRRRRRRRRSh   ",
    "   hSSRRRRRRRRRRRRRRRRRRRRRRRSSs    ",
    "     hSSSSSSSSSSSSSSSSSSSSSSss      ",
    "       sssssssssssssssssss          "
  ];
  const coin = [
    "    gggggg    ",
    "  ggYYYYYYgg  ",
    " gYYIIYYYYYYg ",
    "gYIIYYYYYYYYYg",
    "gYIYYYggggYYYg",
    "gYIYYgYYYYYYYg",
    "gYYYYYgggYYYYg",
    "gYYYYYYYYgYYYg",
    "gYYYYggggYYYgg",
    " gYYYYYYYYYgg ",
    "  ggYYYYYYgg  ",
    "    gggggg    "
  ];

  const glyphs = {
    h: "deep", H: "hot", L: "light", R: "red", S: "shade",
    s: "deep", I: "ivory", Y: "gold", g: "goldRim"
  };
  const beat = [0, 1, 2, 1, 0, 0, 1, 0];

  window.drawClawCrab = function drawClawCrab(ctx, state, frame) {
    const t = Number.isFinite(frame) ? Math.max(0, Math.floor(frame)) : 0;
    const working = state === "working";
    const review = state === "review";
    const paid = state === "settled";
    const offline = state === "offline";
    const color = offline ? dim : lit;
    const cycle = t % beat.length;
    const lift = paid ? Math.min(8, t * 2) : 0;
    const bob = offline ? 0 : paid ? (t === 3 ? -2 : 0) : (cycle === 2 || cycle === 3 ? -1 : 0);
    const cx = 41;
    ctx.clearRect(0, 0, 96, 64);

    function box(x, y, width, height, name) {
      if (shellInks[name] && !offline) {
        const cuts = [32, 40, 48, 56, 96];
        let left = x;
        for (let i = 0; i < cuts.length && left < x + width; i++) {
          const right = Math.min(x + width, cuts[i]);
          if (right <= left) continue;
          ctx.fillStyle = shellInks[name][i];
          ctx.fillRect(left, y, right - left, height);
          left = right;
        }
      } else {
        ctx.fillStyle = offline && sleepyInks[name] ? sleepyInks[name] : color[name];
        ctx.fillRect(x, y, width, height);
      }
    }
    function stamp(rows, x, y, flip = false) {
      rows.forEach((row, j) => {
        for (let start = 0; start < row.length;) {
          const pixel = row[start];
          let end = start + 1;
          while (end < row.length && row[end] === pixel) end += 1;
          if (pixel !== " ") {
            const offset = flip ? row.length - end : start;
            box(x + offset, y + j, end - start, 1, glyphs[pixel]);
          }
          start = end;
        }
      });
    }
    function segment(x, y, endX, endY, weight, name) {
      const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
      for (let i = 0; i <= steps; i++) {
        box(Math.round(x + (endX - x) * i / steps),
            Math.round(y + (endY - y) * i / steps), weight, weight, name);
      }
    }
    function joint(x, y, bendX, bendY, tipX, tipY, width) {
      segment(x, y, bendX, bendY, width, "deep");
      segment(bendX, bendY, tipX, tipY, width, "deep");
      segment(x, y, bendX, bendY, width - 1, "shade");
      segment(bendX, bendY, tipX, tipY, width - 1, "hot");
    }

    // Short bent legs on each side remain planted while the shell breathes.
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg++) {
        const rootX = cx + side * (14 - leg * 3);
        const kneeX = cx + side * (23 - leg * 4);
        const toeX = cx + side * (28 - leg * 5);
        const y = 35 + leg * 3;
        joint(rootX, y + bob, kneeX, y + 1, toeX, y + 7, 3);
      }
    }
    const tap = working ? beat[cycle] * 2 : 0;
    const leftY = (working ? 22 + beat[(cycle + 4) % 8] : 23) + bob;
    const rightY = (working ? 28 + tap : review ? 26 + (cycle < 2 ? 1 : 0) : 23) + bob - lift;
    joint(26, 33 + bob, 20, 36 + bob, 17, leftY + 7, 4);
    joint(54, 33 + bob, 59, 35 + bob, 64, rightY + 7, 4);
    stamp(claw, 8, leftY);
    stamp(claw, 59, rightY, true);
    stamp(shell, 23, 26 + bob);

    const eyeY = 18 + bob;
    const blink = offline || (!paid && (t % 36 === 26 || t % 36 === 27));
    const gaze = working || review || paid ? 1 : 0;
    for (const x of [31, 46]) {
      box(x + 2, eyeY + 5, 5, 7, "shade");
      box(x + 2, eyeY + 5, 3, 6, "hot");
      if (blink) {
        box(x, eyeY + 4, 8, 3, "deep");
        box(x + 1, eyeY + 3, 6, 2, "red");
      } else {
        box(x + 1, eyeY, 6, 9, "deep");
        box(x, eyeY + 1, 8, 7, "deep");
        box(x + 1, eyeY + 1, 6, 6, "ivory");
        box(x + 2 + gaze, eyeY + 2, 3, 4, "ink");
        box(x + 2 + gaze, eyeY + 2, 1, 1, "ivory");
      }
    }
    box(29, 32 + bob, 4, 2, "cheek");
    box(50, 32 + bob, 4, 2, "cheek");
    if (paid || (!offline && !review && cycle < 4)) {
      box(38, 32 + bob, 2, 2, "deep");
      box(40, 34 + bob, 4, 2, "deep");
      box(44, 32 + bob, 2, 2, "deep");
    } else {
      box(40, 34 + bob, 5, 2, "deep");
    }

    if (working) {
      // The computer faces left, toward the crab. Its keyboard sits under the moving claw.
      for (let j = 0; j < 17; j++) {
        const x = 70 - Math.floor(j / 5);
        box(x, 30 + j, 17, 1, "rim");
        box(x + 1, 30 + j, 15, 1, j === 0 || j === 16 ? "metal" : "screen");
      }
      box(73, 34, 7, 1, "signal");
      box(72, 37, 4, 1, "line");
      box(71, 40, 6 + Math.floor(cycle / 2), 1, "signal");
      box(56, 46, 26, 2, "rim");
      box(53, 48, 28, 2, "metal");
      box(50, 50, 29, 2, "rim");
      box(50, 52, 27, 2, "metal");
      for (let x = 58; x <= 72; x += 4) box(x, 48, 2, 1, "screen");
      if (cycle === 2 || cycle === 6) {
        box(59, 44, 2, 2, "ivory");
        box(56, 42, 1, 2, "light");
      }
    } else if (review) {
      const pageY = 32 + (cycle === 5 ? -1 : 0);
      box(61, pageY + 1, 16, 19, "deep");
      box(62, pageY, 12, 19, "paper");
      box(74, pageY + 3, 3, 16, "paper");
      box(73, pageY, 2, 4, "line");
      box(75, pageY + 3, 2, 1, "line");
      for (let j = 0; j < 3; j++) {
        box(65, pageY + 6 + j * 4, 2, 1, "shade");
        box(69, pageY + 6 + j * 4, 5 - j, 1, "metal");
      }
      box(59, pageY + 10, 4, 4, "red");
      box(60, pageY + 10, 3, 1, "light");
    } else if (paid) {
      const coinY = 17 - lift + bob;
      stamp(coin, 67, coinY);
      if (t >= 3 && t <= 9) {
        const off = t < 6 ? 0 : 2;
        box(83 + off, coinY, 5, 1, "ivory");
        box(85 + off, coinY - 2, 1, 5, "ivory");
        box(65 - off, coinY - 2, 2, 2, "gold");
      }
    }
  };
})();
