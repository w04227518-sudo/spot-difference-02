// draw.js — every picture in Mirror Marigold is painted with canvas paths.
// A scene is a sky, a landmark, a garland, and six rows of props; the mirror
// twin repaints the same scene with a handful of props altered.

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PALETTE = ["#ff4f9a", "#ffc93c", "#2e86de", "#2ed573", "#a55eea", "#ff7f50", "#fd79a8", "#00b8d4"];

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function tri(ctx, x, y, w, h, fill) {
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}

// One prop painter per kind. Each takes (ctx, x, y, size, colour, flip) and
// draws centred on (x, y) inside roughly size × size.
const PROPS = {
  flower(ctx, x, y, s, c) {
    line(ctx, x, y + s * .5, x, y + s * .05, "#2e8b3a", 3);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ellipse(ctx, x + Math.cos(a) * s * .22, y - s * .12 + Math.sin(a) * s * .22, s * .17, s * .17, c);
    }
    circle(ctx, x, y - s * .12, s * .15, "#fff3b0");
  },
  balloon(ctx, x, y, s, c) {
    ellipse(ctx, x, y - s * .12, s * .3, s * .38, c);
    ellipse(ctx, x, y - s * .12, s * .13, s * .38, "#fff6e0");
    line(ctx, x - s * .12, y + s * .22, x - s * .1, y + s * .38, "#7a4a2a", 2);
    line(ctx, x + s * .12, y + s * .22, x + s * .1, y + s * .38, "#7a4a2a", 2);
    rect(ctx, x - s * .14, y + s * .36, s * .28, s * .18, "#a86a3a");
  },
  boat(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    tri(ctx, x, y + s * .28, s * .5, s * .85, "#ffffff");
    tri(ctx, x + d * s * .06, y + s * .28, s * .34, s * .6, c);
    ctx.beginPath();
    ctx.moveTo(x - s * .42, y + s * .3); ctx.lineTo(x + s * .42, y + s * .3);
    ctx.lineTo(x + s * .3, y + s * .5); ctx.lineTo(x - s * .3, y + s * .5);
    ctx.closePath(); ctx.fillStyle = "#8a5a3a"; ctx.fill();
  },
  cake(ctx, x, y, s, c) {
    rect(ctx, x - s * .36, y + s * .08, s * .72, s * .34, "#f7e3c3");
    rect(ctx, x - s * .3, y - s * .18, s * .6, s * .28, c);
    circle(ctx, x, y - s * .3, s * .12, "#e63950");
    line(ctx, x, y - s * .4, x + s * .08, y - s * .5, "#2e8b3a", 2);
  },
  mushroom(ctx, x, y, s, c) {
    rect(ctx, x - s * .13, y - s * .02, s * .26, s * .44, "#fff3e0");
    ctx.beginPath(); ctx.arc(x, y, s * .42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    circle(ctx, x - s * .18, y - s * .2, s * .08, "#ffffff");
    circle(ctx, x + s * .14, y - s * .28, s * .07, "#ffffff");
    circle(ctx, x + s * .02, y - s * .1, s * .06, "#ffffff");
  },
  lantern(ctx, x, y, s, c) {
    line(ctx, x, y - s * .5, x, y - s * .34, "#333", 2);
    ellipse(ctx, x, y, s * .3, s * .36, c);
    ellipse(ctx, x, y, s * .14, s * .36, "rgba(255,255,255,.55)");
    rect(ctx, x - s * .12, y + s * .34, s * .24, s * .08, "#c9920a");
  },
  shell(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x, y + s * .18, s * .38, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (let i = -2; i <= 2; i++) line(ctx, x, y + s * .18, x + i * s * .16, y - s * .16, "rgba(255,255,255,.7)", 2);
  },
  book(ctx, x, y, s, c) {
    rect(ctx, x - s * .26, y - s * .42, s * .52, s * .84, c);
    rect(ctx, x - s * .26, y - s * .42, s * .1, s * .84, "rgba(0,0,0,.25)");
    rect(ctx, x - s * .06, y - s * .28, s * .24, s * .1, "#fff3b0");
    rect(ctx, x - s * .06, y + s * .08, s * .24, s * .06, "rgba(255,255,255,.8)");
  },
  snowman(ctx, x, y, s, c) {
    circle(ctx, x, y + s * .26, s * .3, "#ffffff");
    circle(ctx, x, y - s * .22, s * .21, "#ffffff");
    rect(ctx, x - s * .2, y - s * .08, s * .4, s * .12, c);
    tri(ctx, x + s * .24, y - s * .14, s * .16, s * .1, "#ff7f50");
    circle(ctx, x - s * .07, y - s * .28, s * .035, "#222");
    circle(ctx, x + s * .07, y - s * .28, s * .035, "#222");
  },
  cactus(ctx, x, y, s, c) {
    rect(ctx, x - s * .13, y - s * .42, s * .26, s * .88, "#2e9a5a");
    rect(ctx, x - s * .34, y - s * .2, s * .16, s * .34, "#2e9a5a");
    rect(ctx, x + s * .18, y - s * .3, s * .16, s * .4, "#2e9a5a");
    circle(ctx, x, y - s * .48, s * .11, c);
  },
  gear(ctx, x, y, s, c) {
    ctx.fillStyle = c;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(i * Math.PI / 4);
      ctx.fillRect(-s * .09, -s * .46, s * .18, s * .2); ctx.restore();
    }
    circle(ctx, x, y, s * .34, c);
    circle(ctx, x, y, s * .15, "#fdf6e3");
  },
  star(ctx, x, y, s, c) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * .2 : s * .46, a = i * Math.PI / 5 - Math.PI / 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  },
  kite(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y - s * .46); ctx.lineTo(x + s * .32, y - s * .08);
    ctx.lineTo(x, y + s * .34); ctx.lineTo(x - s * .32, y - s * .08);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    line(ctx, x, y + s * .34, x + d * s * .18, y + s * .55, "#555", 2);
    circle(ctx, x + d * s * .1, y + s * .46, s * .07, "#ffc93c");
  },
  pumpkin(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * .05, s * .42, s * .36, c);
    ellipse(ctx, x, y + s * .05, s * .2, s * .36, "rgba(0,0,0,.12)");
    rect(ctx, x - s * .06, y - s * .44, s * .12, s * .16, "#2e8b3a");
    tri(ctx, x - s * .16, y - s * .02, s * .16, s * .14, "#3a2a1a");
    tri(ctx, x + s * .16, y - s * .02, s * .16, s * .14, "#3a2a1a");
    ctx.beginPath(); ctx.arc(x, y + s * .08, s * .2, .15 * Math.PI, .85 * Math.PI);
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 3; ctx.stroke();
  },
  teapot(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ellipse(ctx, x, y + s * .08, s * .36, s * .3, c);
    tri(ctx, x + d * s * .48, y + s * .1, s * .26, s * .3, c);
    ctx.beginPath(); ctx.arc(x - d * s * .36, y + s * .05, s * .16, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * .09; ctx.stroke();
    circle(ctx, x, y - s * .26, s * .1, "#c9920a");
  },
  gem(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * .36, y - s * .18); ctx.lineTo(x + s * .36, y - s * .18);
    ctx.lineTo(x, y + s * .44); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - s * .36, y - s * .18); ctx.lineTo(x, y - s * .44);
    ctx.lineTo(x + s * .36, y - s * .18); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fill();
  },
  penguin(ctx, x, y, s, c) {
    ellipse(ctx, x, y, s * .3, s * .42, "#2a3a5a");
    ellipse(ctx, x, y + s * .12, s * .19, s * .3, "#ffffff");
    circle(ctx, x - s * .1, y - s * .26, s * .045, "#fff");
    circle(ctx, x + s * .1, y - s * .26, s * .045, "#fff");
    tri(ctx, x, y - s * .1, s * .16, s * .1, "#ff9f1a");
    tri(ctx, x, y + s * .02, s * .3, s * .14, c);
  },
  bee(ctx, x, y, s, c) {
    ellipse(ctx, x - s * .1, y - s * .3, s * .2, s * .12, "rgba(255,255,255,.85)", -.5);
    ellipse(ctx, x + s * .14, y - s * .3, s * .2, s * .12, "rgba(255,255,255,.85)", .5);
    ellipse(ctx, x, y, s * .36, s * .28, "#ffc93c");
    rect(ctx, x - s * .16, y - s * .26, s * .12, s * .52, "#333");
    rect(ctx, x + s * .08, y - s * .26, s * .12, s * .52, "#333");
    circle(ctx, x + s * .3, y - s * .06, s * .05, "#333");
    void c;
  },
  umbrella(ctx, x, y, s, c) {
    ctx.beginPath(); ctx.arc(x, y - s * .05, s * .44, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - s * .05, s * .22, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill();
    line(ctx, x, y - s * .05, x, y + s * .42, "#5a3a2a", 3);
    ctx.beginPath(); ctx.arc(x + s * .09, y + s * .42, s * .09, 0, Math.PI);
    ctx.strokeStyle = "#5a3a2a"; ctx.lineWidth = 3; ctx.stroke();
  },
  fish(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ellipse(ctx, x, y, s * .38, s * .22, c);
    tri(ctx, x - d * s * .44, y + s * .2, s * .3, s * .42, c);
    circle(ctx, x + d * s * .22, y - s * .05, s * .06, "#fff");
    circle(ctx, x + d * s * .22, y - s * .05, s * .03, "#222");
  },
  firefly(ctx, x, y, s, c) {
    circle(ctx, x, y, s * .34, "rgba(255,240,150,.35)");
    ellipse(ctx, x, y, s * .16, s * .24, "#3a4a2a");
    circle(ctx, x, y + s * .16, s * .13, c);
    ellipse(ctx, x - s * .2, y - s * .16, s * .18, s * .09, "rgba(255,255,255,.7)", -.6);
    ellipse(ctx, x + s * .2, y - s * .16, s * .18, s * .09, "rgba(255,255,255,.7)", .6);
  },
  dragon(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ellipse(ctx, x, y + s * .14, s * .3, s * .34, c);
    ellipse(ctx, x, y + s * .22, s * .17, s * .26, "#fff3d6");
    circle(ctx, x + d * s * .08, y - s * .3, s * .2, c);
    tri(ctx, x - d * s * .3, y - s * .05, s * .34, s * .4, "rgba(255,255,255,.65)");
    tri(ctx, x + d * s * .02, y - s * .46, s * .12, s * .18, "#fff3d6");
    circle(ctx, x + d * s * .16, y - s * .34, s * .05, "#222");
  },
  candle(ctx, x, y, s, c) {
    rect(ctx, x - s * .15, y - s * .08, s * .3, s * .52, c);
    ellipse(ctx, x, y - s * .3, s * .1, s * .2, "#ffb347");
    ellipse(ctx, x, y - s * .26, s * .05, s * .11, "#fff3b0");
    circle(ctx, x, y - s * .3, s * .3, "rgba(255,200,100,.22)");
  },
  apple(ctx, x, y, s, c) {
    circle(ctx, x - s * .14, y + s * .08, s * .26, c);
    circle(ctx, x + s * .14, y + s * .08, s * .26, c);
    line(ctx, x, y - s * .14, x + s * .05, y - s * .36, "#6a4a2a", 3);
    ellipse(ctx, x + s * .2, y - s * .3, s * .16, s * .08, "#2ed573", -.5);
  },
  anchor(ctx, x, y, s, c) {
    line(ctx, x, y - s * .4, x, y + s * .34, c, s * .1);
    line(ctx, x - s * .24, y - s * .22, x + s * .24, y - s * .22, c, s * .09);
    ctx.beginPath(); ctx.arc(x, y - s * .46, s * .1, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * .07; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + s * .05, s * .34, .15 * Math.PI, .85 * Math.PI);
    ctx.strokeStyle = c; ctx.lineWidth = s * .1; ctx.stroke();
  },
  bell(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * .34, y + s * .3); ctx.quadraticCurveTo(x - s * .3, y - s * .34, x, y - s * .38);
    ctx.quadraticCurveTo(x + s * .3, y - s * .34, x + s * .34, y + s * .3);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, x, y + s * .42, s * .1, "#8a6a2a");
    circle(ctx, x, y - s * .44, s * .08, "#8a6a2a");
  },
  moon(ctx, x, y, s, c) {
    circle(ctx, x, y, s * .38, c);
    circle(ctx, x + s * .18, y - s * .1, s * .32, "rgba(20,30,70,.92)");
  },
  butterfly(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ellipse(ctx, x - s * .26, y - s * .14, s * .26, s * .18, c, -.6);
    ellipse(ctx, x + s * .26, y - s * .14, s * .26, s * .18, c, .6);
    ellipse(ctx, x - s * .22, y + s * .16, s * .2, s * .14, c, .5);
    ellipse(ctx, x + s * .22, y + s * .16, s * .2, s * .14, c, -.5);
    ellipse(ctx, x, y, s * .08, s * .3, "#3a2a4a");
    circle(ctx, x - s * .26, y - s * .16, s * .07, "#ffffff");
    circle(ctx, x + s * .26, y - s * .16, s * .07, "#ffffff");
    line(ctx, x, y - s * .28, x - d * s * .2, y - s * .48, "#3a2a4a", 2);
    line(ctx, x, y - s * .28, x + d * s * .2, y - s * .48, "#3a2a4a", 2);
    circle(ctx, x - d * s * .2, y - s * .48, s * .05, c);
    circle(ctx, x + d * s * .2, y - s * .48, s * .05, c);
  },
  key(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ctx.beginPath(); ctx.arc(x - d * s * .24, y - s * .18, s * .2, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * .11; ctx.stroke();
    line(ctx, x - d * s * .08, y - s * .04, x + d * s * .34, y + s * .38, c, s * .11);
    line(ctx, x + d * s * .2, y + s * .24, x + d * s * .36, y + s * .12, c, s * .09);
    line(ctx, x + d * s * .32, y + s * .36, x + d * s * .48, y + s * .24, c, s * .09);
    circle(ctx, x - d * s * .24, y - s * .18, s * .07, "#fff3b0");
  },
  cupcake(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * .3, y + s * .02); ctx.lineTo(x + s * .3, y + s * .02);
    ctx.lineTo(x + s * .22, y + s * .44); ctx.lineTo(x - s * .22, y + s * .44);
    ctx.closePath(); ctx.fillStyle = "#c98a5a"; ctx.fill();
    for (let i = -2; i <= 2; i++)
      line(ctx, x + i * s * .12, y + s * .06, x + i * s * .09, y + s * .4, "rgba(90,50,20,.5)", 2);
    ellipse(ctx, x, y - s * .08, s * .34, s * .2, c);
    ellipse(ctx, x, y - s * .24, s * .24, s * .16, c);
    circle(ctx, x, y - s * .4, s * .11, "#e63950");
    circle(ctx, x - s * .18, y - s * .16, s * .045, "#ffffff");
    circle(ctx, x + s * .16, y - s * .1, s * .045, "#ffc93c");
    circle(ctx, x + s * .02, y - s * .28, s * .045, "#2ed573");
  },
  potion(ctx, x, y, s, c) {
    rect(ctx, x - s * .09, y - s * .44, s * .18, s * .2, "#c9a86a");
    rect(ctx, x - s * .13, y - s * .28, s * .26, s * .14, "#8a9ac8");
    ellipse(ctx, x, y + s * .16, s * .32, s * .3, c);
    ellipse(ctx, x, y + s * .3, s * .26, s * .16, "rgba(255,255,255,.35)");
    circle(ctx, x - s * .12, y + s * .1, s * .07, "rgba(255,255,255,.8)");
    circle(ctx, x + s * .1, y + s * .24, s * .055, "rgba(255,255,255,.8)");
    circle(ctx, x + s * .04, y - s * .02, s * .045, "rgba(255,255,255,.8)");
    rect(ctx, x - s * .14, y + s * .08, s * .28, s * .16, "#fff3e0");
  },
  crown(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x - s * .4, y + s * .3); ctx.lineTo(x - s * .4, y - s * .14);
    ctx.lineTo(x - s * .2, y + s * .06); ctx.lineTo(x, y - s * .34);
    ctx.lineTo(x + s * .2, y + s * .06); ctx.lineTo(x + s * .4, y - s * .14);
    ctx.lineTo(x + s * .4, y + s * .3); ctx.closePath();
    ctx.fillStyle = "#ffc93c"; ctx.fill();
    rect(ctx, x - s * .4, y + s * .3, s * .8, s * .12, "#e8a81a");
    circle(ctx, x, y + s * .1, s * .11, c);
    circle(ctx, x - s * .24, y + s * .14, s * .08, c);
    circle(ctx, x + s * .24, y + s * .14, s * .08, c);
    circle(ctx, x, y - s * .4, s * .07, c);
    circle(ctx, x - s * .4, y - s * .2, s * .06, c);
    circle(ctx, x + s * .4, y - s * .2, s * .06, c);
  },
  guitar(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(d * .6);
    ellipse(ctx, 0, s * .18, s * .3, s * .34, c);
    ellipse(ctx, 0, -s * .08, s * .22, s * .24, c);
    circle(ctx, 0, s * .02, s * .12, "#5a3a1a");
    rect(ctx, -s * .05, -s * .52, s * .1, s * .34, "#8a5a3a");
    rect(ctx, -s * .08, -s * .62, s * .16, s * .12, "#5a3a1a");
    line(ctx, 0, -s * .5, 0, s * .3, "rgba(255,255,255,.8)", 1.5);
    ctx.restore();
  },
  turtle(ctx, x, y, s, c, flip) {
    const d = flip ? -1 : 1;
    ellipse(ctx, x - d * s * .3, y + s * .3, s * .14, s * .08, "#2e9a5a", d * .5);
    ellipse(ctx, x + d * s * .28, y + s * .3, s * .14, s * .08, "#2e9a5a", -d * .5);
    ctx.beginPath(); ctx.arc(x, y + s * .28, s * .42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    circle(ctx, x, y - s * .02, s * .13, "rgba(255,255,255,.55)");
    circle(ctx, x - s * .24, y + s * .08, s * .09, "rgba(255,255,255,.55)");
    circle(ctx, x + s * .24, y + s * .08, s * .09, "rgba(255,255,255,.55)");
    circle(ctx, x + d * s * .46, y + s * .1, s * .13, "#7ac86a");
    circle(ctx, x + d * s * .5, y + s * .06, s * .035, "#222");
  },
  owl(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * .08, s * .32, s * .42, c);
    ellipse(ctx, x, y + s * .2, s * .2, s * .28, "#fff3e0");
    tri(ctx, x - s * .24, y - s * .3, s * .18, s * .22, c);
    tri(ctx, x + s * .24, y - s * .3, s * .18, s * .22, c);
    circle(ctx, x - s * .13, y - s * .18, s * .11, "#ffffff");
    circle(ctx, x + s * .13, y - s * .18, s * .11, "#ffffff");
    circle(ctx, x - s * .13, y - s * .18, s * .05, "#222");
    circle(ctx, x + s * .13, y - s * .18, s * .05, "#222");
    tri(ctx, x, y + s * .02, s * .12, s * .1, "#ffc93c");
    tri(ctx, x - s * .1, y + s * .52, s * .16, s * .12, c);
    tri(ctx, x + s * .1, y + s * .52, s * .16, s * .12, c);
  },
};

// Landmarks stand behind the prop rows, centred, with a flag or a glow.
function drawLandmark(ctx, kind, w, horizon) {
  const cx = w / 2;
  ctx.save();
  if (kind === "castle") {
    rect(ctx, cx - 110, horizon - 130, 220, 130, "#b8a8d8");
    for (const dx of [-110, 70]) {
      rect(ctx, cx + dx, horizon - 180, 40, 180, "#c9bce8");
      tri(ctx, cx + dx + 20, horizon - 178, 56, 52, "#ff4f9a");
    }
    rect(ctx, cx - 26, horizon - 205, 52, 205, "#a894cc");
    tri(ctx, cx, horizon - 203, 72, 62, "#7a4a9e");
    line(ctx, cx, horizon - 265, cx, horizon - 292, "#555", 3);
    tri(ctx, cx + 14, horizon - 268, 28, 20, "#ffc93c");
    for (const [dx, dy] of [[-70, -90], [50, -90], [-12, -150], [-70, -40], [50, -40]])
      rect(ctx, cx + dx, horizon + dy, 22, 30, "#fff3b0");
    ctx.beginPath(); ctx.arc(cx, horizon, 26, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#5a3a7a"; ctx.fill();
  } else if (kind === "lighthouse") {
    for (let i = 0; i < 5; i++)
      rect(ctx, cx - 34 + i * 3, horizon - 40 - i * 34, 68 - i * 6, 34, i % 2 ? "#ffffff" : "#e63950");
    rect(ctx, cx - 22, horizon - 238, 44, 30, "#333");
    circle(ctx, cx, horizon - 223, 13, "#fff3b0");
    tri(ctx, cx, horizon - 236, 60, 30, "#e63950");
    rect(ctx, cx - 130, horizon - 60, 90, 60, "#f7e3c3");
    tri(ctx, cx - 85, horizon - 58, 110, 42, "#c96a4a");
  } else if (kind === "windmill") {
    tri(ctx, cx, horizon, 130, 210, "#f3e5c3");
    ctx.save(); ctx.translate(cx, horizon - 185);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2 + .4);
      rect(ctx, -7, -105, 14, 105, "#ffffff");
      rect(ctx, 7, -105, 26, 70, "#ffd9e8");
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, cx, horizon - 185, 12, "#8a5a3a");
    rect(ctx, cx - 18, horizon - 62, 36, 62, "#8a5a3a");
  } else if (kind === "ferris") {
    ctx.beginPath(); ctx.arc(cx, horizon - 140, 115, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffe9f5"; ctx.lineWidth = 7; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const px = cx + Math.cos(a) * 115, py = horizon - 140 + Math.sin(a) * 115;
      line(ctx, cx, horizon - 140, px, py, "rgba(255,255,255,.7)", 3);
      circle(ctx, px, py + 12, 15, PALETTE[i % PALETTE.length]);
    }
    line(ctx, cx - 60, horizon, cx, horizon - 140, "#ffe9f5", 8);
    line(ctx, cx + 60, horizon, cx, horizon - 140, "#ffe9f5", 8);
  } else if (kind === "clocktower") {
    rect(ctx, cx - 42, horizon - 235, 84, 235, "#c9b8a8");
    tri(ctx, cx, horizon - 233, 110, 58, "#5a6a8a");
    circle(ctx, cx, horizon - 180, 32, "#fff8e7");
    line(ctx, cx, horizon - 180, cx, horizon - 204, "#333", 4);
    line(ctx, cx, horizon - 180, cx + 18, horizon - 168, "#333", 4);
    rect(ctx, cx - 90, horizon - 95, 60, 95, "#b8a894");
    rect(ctx, cx + 30, horizon - 95, 60, 95, "#b8a894");
  } else if (kind === "observatory") {
    rect(ctx, cx - 95, horizon - 105, 190, 105, "#8a9ac8");
    ctx.beginPath(); ctx.arc(cx, horizon - 105, 82, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#e8eefc"; ctx.fill();
    rect(ctx, cx + 8, horizon - 196, 26, 70, "#5a6a8a");
    ctx.save(); ctx.translate(cx + 60, horizon - 215); ctx.rotate(-.6);
    rect(ctx, -16, -70, 32, 95, "#c9920a"); ctx.restore();
    rect(ctx, cx - 20, horizon - 58, 40, 58, "#3a4a6a");
  } else if (kind === "rocket") {
    ellipse(ctx, cx, horizon - 140, 44, 105, "#f2f4f8");
    tri(ctx, cx, horizon - 238, 62, 52, "#e63950");
    circle(ctx, cx, horizon - 175, 19, "#7ec8f7");
    tri(ctx, cx - 52, horizon - 30, 44, 74, "#e63950");
    tri(ctx, cx + 52, horizon - 30, 44, 74, "#e63950");
    tri(ctx, cx, horizon + 6, 40, 58, "#ffb347");
  } else if (kind === "train") {
    rect(ctx, cx - 170, horizon - 92, 240, 72, "#2e86de");
    rect(ctx, cx + 70, horizon - 118, 95, 98, "#e63950");
    rect(ctx, cx + 118, horizon - 158, 30, 44, "#333");
    for (let i = 0; i < 5; i++) rect(ctx, cx - 150 + i * 44, horizon - 78, 30, 30, "#fff3b0");
    for (const dx of [-130, -50, 30, 105, 150]) circle(ctx, cx + dx, horizon - 12, 17, "#333");
    rect(ctx, cx - 210, horizon - 4, 420, 7, "#6a4a2a");
  } else if (kind === "waterfall") {
    rect(ctx, cx - 150, horizon - 200, 90, 200, "#8a9a7a");
    rect(ctx, cx + 60, horizon - 200, 90, 200, "#8a9a7a");
    const grad = ctx.createLinearGradient(0, horizon - 200, 0, horizon);
    grad.addColorStop(0, "#bfefff"); grad.addColorStop(1, "#4aa3e8");
    rect(ctx, cx - 60, horizon - 200, 120, 200, grad);
    for (let i = 0; i < 5; i++)
      line(ctx, cx - 42 + i * 21, horizon - 195, cx - 42 + i * 21, horizon - 8, "rgba(255,255,255,.65)", 4);
    ellipse(ctx, cx, horizon - 4, 95, 15, "rgba(255,255,255,.75)");
  } else if (kind === "crystal") {
    for (const [dx, h, c] of [[-90, 150, "#a55eea"], [-30, 215, "#7ec8f7"], [35, 175, "#fd79a8"], [95, 125, "#2ed573"]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx - 30, horizon); ctx.lineTo(cx + dx, horizon - h);
      ctx.lineTo(cx + dx + 30, horizon); ctx.closePath();
      ctx.fillStyle = c; ctx.globalAlpha = .88; ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (kind === "igloo") {
    ctx.beginPath(); ctx.arc(cx, horizon, 125, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.strokeStyle = "#b8d4ea"; ctx.lineWidth = 3;
    for (const r of [45, 82, 112]) {
      ctx.beginPath(); ctx.arc(cx, horizon, r, Math.PI, 0); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, horizon, 34, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#7aa8c8"; ctx.fill();
  } else if (kind === "beehive") {
    line(ctx, cx, horizon - 250, cx, horizon - 205, "#6a4a2a", 5);
    for (let i = 0; i < 5; i++)
      ellipse(ctx, cx, horizon - 185 + i * 30, 58 - Math.abs(i - 2) * 9, 24, i % 2 ? "#e8a81a" : "#ffc93c");
    circle(ctx, cx, horizon - 78, 15, "#8a5a1a");
    rect(ctx, cx - 170, horizon - 70, 14, 70, "#6a4a2a");
    circle(ctx, cx - 163, horizon - 105, 52, "#4e9a51");
    rect(ctx, cx + 156, horizon - 70, 14, 70, "#6a4a2a");
    circle(ctx, cx + 163, horizon - 105, 52, "#4e9a51");
  } else if (kind === "pagoda") {
    for (let i = 0; i < 3; i++) {
      const wdt = 190 - i * 42, y = horizon - i * 62;
      rect(ctx, cx - wdt / 2 + 22, y - 44, wdt - 44, 44, "#f7e3c3");
      tri(ctx, cx, y - 42, wdt + 34, 34, "#c93a5a");
    }
    line(ctx, cx, horizon - 212, cx, horizon - 242, "#c9920a", 4);
    circle(ctx, cx, horizon - 248, 8, "#ffc93c");
  } else if (kind === "chapel") {
    rect(ctx, cx - 80, horizon - 140, 160, 140, "#d8c8e8");
    tri(ctx, cx, horizon - 138, 195, 62, "#5a3a7a");
    rect(ctx, cx - 24, horizon - 245, 48, 90, "#c9b8dc");
    tri(ctx, cx, horizon - 243, 66, 48, "#5a3a7a");
    circle(ctx, cx, horizon - 105, 24, "#ffd9f0");
    rect(ctx, cx - 19, horizon - 62, 38, 62, "#5a3a7a");
  } else {
    // cottage, bakery, library, barn, market, tent, palm, arch, treehouse
    const wall = { cottage: "#f7e3c3", bakery: "#ffd9e8", library: "#e8d8b8", barn: "#c94a4a", market: "#ffe8c9", tent: "#f7b84a", palm: "#e8d8a8", arch: "#f2c98a", treehouse: "#a86a3a" }[kind] || "#f7e3c3";
    const roof = { cottage: "#c96a4a", bakery: "#ff7eb6", library: "#7a4a2a", barn: "#8a3a3a", market: "#2e86de", tent: "#e8873a", palm: "#2e9a5a", arch: "#d8a85a", treehouse: "#4e9a51" }[kind] || "#c96a4a";
    if (kind === "palm") {
      ctx.beginPath(); ctx.moveTo(cx, horizon);
      ctx.quadraticCurveTo(cx + 26, horizon - 130, cx + 52, horizon - 215);
      ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 17; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.08 + i * 0.17);
        ctx.beginPath(); ctx.moveTo(cx + 52, horizon - 215);
        ctx.quadraticCurveTo(cx + 52 + Math.cos(a) * 78, horizon - 215 - Math.sin(a) * 62,
          cx + 52 + Math.cos(a) * 128, horizon - 215 - Math.sin(a) * 30 + 38);
        ctx.strokeStyle = "#2e9a5a"; ctx.lineWidth = 9; ctx.stroke();
      }
      circle(ctx, cx + 40, horizon - 202, 12, "#8a5a2a");
      circle(ctx, cx + 64, horizon - 200, 12, "#8a5a2a");
    } else if (kind === "arch") {
      rect(ctx, cx - 130, horizon - 185, 46, 185, wall);
      rect(ctx, cx + 84, horizon - 185, 46, 185, wall);
      ctx.beginPath(); ctx.arc(cx, horizon - 140, 108, Math.PI, 0);
      ctx.lineWidth = 46; ctx.strokeStyle = wall; ctx.stroke();
    } else if (kind === "tent") {
      tri(ctx, cx, horizon, 300, 205, wall);
      tri(ctx, cx, horizon, 110, 128, "#8a5a2a");
      line(ctx, cx, horizon - 205, cx, horizon - 238, "#555", 3);
      tri(ctx, cx + 15, horizon - 220, 30, 20, "#ff4f9a");
    } else {
      rect(ctx, cx - 105, horizon - 125, 210, 125, wall);
      tri(ctx, cx, horizon - 123, 250, 78, roof);
      rect(ctx, cx - 22, horizon - 66, 44, 66, "#7a4a2a");
      rect(ctx, cx - 82, horizon - 98, 36, 36, "#fff3b0");
      rect(ctx, cx + 46, horizon - 98, 36, 36, "#fff3b0");
      if (kind === "market") {
        for (let i = 0; i < 6; i++)
          rect(ctx, cx - 120 + i * 40, horizon - 138, 40, 20, i % 2 ? "#ffffff" : roof);
      }
      if (kind === "treehouse") {
        circle(ctx, cx - 120, horizon - 165, 62, "#4e9a51");
        circle(ctx, cx + 120, horizon - 165, 62, "#4e9a51");
        circle(ctx, cx, horizon - 225, 70, "#5aa85e");
      }
    }
  }
  ctx.restore();
}

function drawGuide(ctx, x, y, s, who) {
  if (who === "fox") {
    tri(ctx, x - s * .3, y - s * .28, s * .34, s * .42, "#e87a2a");
    tri(ctx, x + s * .3, y - s * .28, s * .34, s * .42, "#e87a2a");
    circle(ctx, x, y, s * .42, "#f28c38");
    ellipse(ctx, x, y + s * .2, s * .26, s * .2, "#fff3e0");
    circle(ctx, x - s * .16, y - s * .06, s * .055, "#222");
    circle(ctx, x + s * .16, y - s * .06, s * .055, "#222");
    circle(ctx, x, y + s * .14, s * .07, "#333");
    circle(ctx, x - s * .3, y + s * .14, s * .09, "rgba(255,120,150,.55)");
    circle(ctx, x + s * .3, y + s * .14, s * .09, "rgba(255,120,150,.55)");
  } else {
    ellipse(ctx, x, y, s * .4, s * .46, "#7a5aa8");
    ellipse(ctx, x, y + s * .16, s * .26, s * .3, "#e8dcff");
    circle(ctx, x - s * .15, y - s * .14, s * .13, "#ffffff");
    circle(ctx, x + s * .15, y - s * .14, s * .13, "#ffffff");
    circle(ctx, x - s * .15, y - s * .14, s * .06, "#222");
    circle(ctx, x + s * .15, y - s * .14, s * .06, "#222");
    tri(ctx, x, y + s * .06, s * .16, s * .12, "#ffb347");
  }
}

// Build the prop layout for a chapter: six rows, nearer rows bigger.
// Returns { props, diffs } where each diff alters one prop in the twin.
export function buildScene(chapter, seed) {
  const rnd = seededRandom(seed);
  const W = 640, H = 448, horizon = 252;
  const props = [];
  const rows = [
    { y: 274, n: 11, s: 34 }, { y: 300, n: 11, s: 42 }, { y: 328, n: 11, s: 50 },
    { y: 356, n: 10, s: 58 }, { y: 386, n: 9, s: 68 }, { y: 418, n: 8, s: 80 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const x = 38 + (W - 76) * (i + .5) / row.n + (rnd() - .5) * 16;
      props.push({
        x, y: row.y + (rnd() - .5) * 8, s: row.s * (.92 + rnd() * .16),
        colour: PALETTE[Math.floor(rnd() * PALETTE.length)],
        flip: rnd() < .5,
      });
    }
  }
  // Sky dressing: clouds, birds, sparkles — same in both pictures.
  const sky = [];
  for (let i = 0; i < 48; i++)
    sky.push({ x: rnd() * W, y: 12 + rnd() * 170, r: 1.6 + rnd() * 3.2 });
  const clouds = [];
  for (let i = 0; i < 6; i++)
    clouds.push({ x: 60 + rnd() * (W - 120), y: 36 + rnd() * 92, s: .7 + rnd() * .8 });
  const birds = [];
  for (let i = 0; i < 8; i++)
    birds.push({ x: 50 + rnd() * (W - 100), y: 26 + rnd() * 104, s: 6 + rnd() * 6 });
  // Foreground dressing: grass tufts and tiny blossoms along the bottom,
  // identical in both pictures so the hunt stays fair.
  const tufts = [];
  for (let i = 0; i < 90; i++)
    tufts.push({ x: rnd() * W, y: horizon + 26 + rnd() * (H - horizon - 34), s: 5 + rnd() * 8 });

  // Choose the differences: spread across rows, never two neighbours.
  const order = props.map((_, i) => i).sort(() => rnd() - .5);
  const kinds = ["colour", "vanish", "appear", "flip", "grow", "shrink"];
  const diffs = [];
  const used = new Set();
  for (const idx of order) {
    if (diffs.length >= chapter.diffs) break;
    if (used.has(idx) || used.has(idx - 1) || used.has(idx + 1)) continue;
    used.add(idx);
    const kind = kinds[diffs.length % kinds.length];
    const p = props[idx];
    diffs.push({
      idx, kind, x: p.x, y: p.y - p.s * .08, r: Math.max(30, p.s * .62),
      label: {
        colour: `A ${chapter.prop} changed colour`,
        vanish: `A ${chapter.prop} vanished`,
        appear: `A ${chapter.prop} appeared`,
        flip: `A ${chapter.prop} turned around`,
        grow: `A ${chapter.prop} grew`,
        shrink: `A ${chapter.prop} shrank`,
      }[kind],
    });
  }
  return { props, diffs, sky, clouds, birds, tufts, horizon, W, H };
}

export function paintScene(ctx, chapter, scene, twin, found, hintIdx, glimmer) {
  const { W, H, horizon } = scene;
  const grad = ctx.createLinearGradient(0, 0, 0, horizon);
  grad.addColorStop(0, chapter.sky[1]); grad.addColorStop(1, chapter.sky[0]);
  rect(ctx, 0, 0, W, horizon, grad);
  // Sun / moon glow
  circle(ctx, W - 92, 66, 46, "rgba(255,244,190,.5)");
  circle(ctx, W - 92, 66, 30, "#fff3b0");
  for (const sp of scene.sky) circle(ctx, sp.x, sp.y, sp.r, "rgba(255,255,255,.75)");
  for (const cl of scene.clouds) {
    ellipse(ctx, cl.x, cl.y, 52 * cl.s, 24 * cl.s, "rgba(255,255,255,.92)");
    ellipse(ctx, cl.x - 34 * cl.s, cl.y + 8 * cl.s, 34 * cl.s, 17 * cl.s, "rgba(255,255,255,.92)");
    ellipse(ctx, cl.x + 36 * cl.s, cl.y + 8 * cl.s, 36 * cl.s, 18 * cl.s, "rgba(255,255,255,.92)");
  }
  ctx.strokeStyle = "rgba(60,50,80,.8)"; ctx.lineWidth = 2.4;
  for (const b of scene.birds) {
    ctx.beginPath();
    ctx.arc(b.x - b.s, b.y, b.s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(b.x + b.s, b.y, b.s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Distant hills
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= W; x += 64)
    ctx.lineTo(x + 32, horizon - 34 - ((x / 64) % 2) * 22), ctx.lineTo(x + 64, horizon);
  ctx.closePath(); ctx.fillStyle = "rgba(120,90,140,.35)"; ctx.fill();

  drawLandmark(ctx, chapter.landmark, W, horizon);

  // Two garlands of bunting, crossing like festival ribbons
  for (const [lift, sag, count, size] of [[58, 1.55, 19, 19], [96, 1.1, 15, 15]]) {
    ctx.beginPath(); ctx.moveTo(6, horizon - lift);
    ctx.quadraticCurveTo(W / 2, horizon - lift + sag * 34, W - 6, horizon - lift);
    ctx.strokeStyle = "rgba(90,60,40,.8)"; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < count; i++) {
      const t = (i + .5) / count;
      const x = 6 + (W - 12) * t;
      const y = horizon - lift + sag * 52 * 2 * t * (1 - t);
      tri(ctx, x, y + size * .9, size, size * .95, PALETTE[(i + lift) % PALETTE.length]);
    }
  }
  // Rainbow arc behind the landmark on bright pages
  ctx.save();
  ctx.globalAlpha = .34;
  ["#ff6b81", "#ffb347", "#ffe066", "#7bed9f", "#70a1ff"].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(W / 2, horizon + 6, 238 - i * 13, Math.PI, 0);
    ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.stroke();
  });
  ctx.restore();

  // Ground
  const ggrad = ctx.createLinearGradient(0, horizon, 0, H);
  ggrad.addColorStop(0, chapter.ground); ggrad.addColorStop(1, shade(chapter.ground, -34));
  rect(ctx, 0, horizon, W, H - horizon, ggrad);
  // Winding garden path from the landmark to the viewer
  ctx.beginPath();
  ctx.moveTo(W / 2 - 26, horizon + 4);
  ctx.quadraticCurveTo(W / 2 - 70, horizon + 90, W / 2 - 96, H);
  ctx.lineTo(W / 2 + 96, H);
  ctx.quadraticCurveTo(W / 2 + 70, horizon + 90, W / 2 + 26, horizon + 4);
  ctx.closePath(); ctx.fillStyle = "rgba(255,243,214,.4)"; ctx.fill();
  // Ground speckles
  const rnd = seededRandom(991);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * W, y = horizon + 8 + rnd() * (H - horizon - 14);
    ellipse(ctx, x, y, 5 + rnd() * 7, 2.4, "rgba(255,255,255,.16)");
  }
  // Grass tufts and blossom dots
  for (const t of scene.tufts || []) {
    line(ctx, t.x, t.y, t.x - t.s * .5, t.y - t.s, "rgba(30,110,50,.55)", 2);
    line(ctx, t.x, t.y, t.x, t.y - t.s * 1.2, "rgba(30,110,50,.55)", 2);
    line(ctx, t.x, t.y, t.x + t.s * .5, t.y - t.s, "rgba(30,110,50,.55)", 2);
  }

  // Props, far rows first. The twin alters the difference props.
  const diffByIdx = new Map(scene.diffs.map((d, i) => [d.idx, { ...d, i }]));
  scene.props.forEach((p, idx) => {
    let { colour, flip, s } = p;
    const d = diffByIdx.get(idx);
    if (twin && d) {
      if (d.kind === "vanish") return;
      if (d.kind === "colour") colour = PALETTE[(PALETTE.indexOf(colour) + 3) % PALETTE.length];
      if (d.kind === "flip") flip = !flip;
      if (d.kind === "grow") s *= 1.45;
      if (d.kind === "shrink") s *= .58;
    }
    if (!twin && d && d.kind === "appear") return;
    PROPS[chapter.prop](ctx, p.x, p.y, s, colour, flip);
  });

  drawGuide(ctx, 46, H - 44, 74, "fox");
  drawGuide(ctx, W - 46, H - 44, 74, "owl");

  // Found rings on both pictures
  scene.diffs.forEach((d, i) => {
    if (!found.has(i)) return;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = "#2ed573"; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.5; ctx.stroke();
  });
  // Hint glimmer
  if (hintIdx != null && scene.diffs[hintIdx]) {
    const d = scene.diffs[hintIdx];
    const pulse = 1 + Math.sin(glimmer / 160) * .14;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,201,60,.95)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = glimmer / 500 + i * Math.PI / 3;
      circle(ctx, d.x + Math.cos(a) * d.r * 1.25, d.y + Math.sin(a) * d.r * 1.25, 4, "#ffc93c");
    }
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
