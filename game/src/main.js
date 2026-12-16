// main.js — Mirror Marigold game state: chapters, modes, scoring, hints,
// trophies, and the click hunt across the two pictures.

import { CHAPTERS, BOOKS, TROPHIES } from "./scenes.js";
import { buildScene, paintScene, seededRandom } from "./draw.js";
import { playFind, playMiss, playHint, playWin, playClick, setSound, soundOn } from "./audio.js";

const $ = (id) => document.getElementById(id);
const left = $("canvasLeft"), right = $("canvasRight");
const lctx = left.getContext("2d"), rctx = right.getContext("2d");

const store = {
  load() {
    try { return JSON.parse(localStorage.getItem("mirror-marigold") || "{}"); }
    catch { return {}; }
  },
  save(data) {
    try { localStorage.setItem("mirror-marigold", JSON.stringify(data)); } catch { /* private mode */ }
  },
};
const save = Object.assign(
  { stars: {}, trophies: [], best: {}, endlessClears: 0, dailyDone: "" },
  store.load(),
);

let chapterIndex = 0;
let chapter = CHAPTERS[0];
let scene = null;
let found = new Set();
let mode = "story"; // story | daily | endless | blitz | zen | hardcore | storm
let score = 0, streak = 0, bestStreak = 0, clicks = 0, hits = 0;
let hintsLeft = 3, hintsUsed = 0, hintIdx = null, hintUntil = 0;
let timeLeft = 0, timeTotal = 0, playing = false, paused = false;
let endlessPage = 0, lastTick = 0, rafId = 0;

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function award(name) {
  if (!save.trophies.includes(name)) {
    save.trophies.push(name);
    store.save(save);
  }
}

function totalStars() {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

function startChapter(index, nextMode = "story", seedOverride = null) {
  chapterIndex = ((index % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
  chapter = CHAPTERS[chapterIndex];
  mode = nextMode;
  const seed = seedOverride ?? (chapterIndex * 7919 + 104729);
  scene = buildScene(chapter, seed);
  found = new Set();
  score = 0; streak = 0; bestStreak = 0; clicks = 0; hits = 0;
  hintsUsed = 0; hintIdx = null;
  hintsLeft = mode === "hardcore" || mode === "storm" ? 1 : 3;
  timeTotal = mode === "blitz" ? 60 : mode === "storm" ? 90 : chapter.seconds;
  timeLeft = timeTotal;
  playing = true; paused = false;
  $("foundLog").innerHTML = "";
  closeOverlays();
  updateHud();
  draw();
}

function chapterTitle() {
  if (mode === "daily") return `Daily Picture · ${chapter.name}`;
  if (mode === "endless") return `Endless Trail · Page ${endlessPage + 1} — ${chapter.name}`;
  if (mode === "blitz") return `⚡ Blitz · ${chapter.name}`;
  if (mode === "zen") return `🍃 Zen · ${chapter.name}`;
  if (mode === "hardcore") return `💀 Hardcore · ${chapter.name}`;
  if (mode === "storm") return `🌩 Mirror Storm · ${chapter.name}`;
  return `Chapter ${chapterIndex + 1} · Book ${["I", "II", "III", "IV", "V", "VI", "VII"][chapter.book]} · ${BOOKS[chapter.book]} — ${chapter.name}`;
}

function updateHud() {
  const remain = scene.diffs.length - found.size;
  $("toFind").textContent = `${remain} to find`;
  $("foundCount").textContent = `${found.size} / ${scene.diffs.length} found`;
  $("timer").textContent = mode === "zen" ? "∞" : fmtTime(timeLeft);
  $("timer").style.background = mode !== "zen" && timeLeft <= 20 ? "#e63950" : "";
  $("score").textContent = `Score ${score}`;
  $("streak").textContent = `Streak ×${streak}`;
  $("accuracy").textContent = `Accuracy ${clicks ? Math.round(hits / clicks * 100) : 100}%`;
  $("hintBtn").textContent = `Hint (${hintsLeft})`;
  $("chapterLabel").textContent = chapterTitle();
  $("storyText").textContent = chapter.story;
  $("tipText").textContent = chapter.tip;
  $("guideFace").textContent = found.size % 2 ? "🦉" : "🦊";
  $("progressFill").style.width = `${found.size / scene.diffs.length * 100}%`;
}

function draw(now = performance.now()) {
  const hinting = hintIdx != null && now < hintUntil ? hintIdx : null;
  paintScene(lctx, chapter, scene, false, found, hinting, now);
  paintScene(rctx, chapter, scene, true, found, hinting, now);
}

function loop(now) {
  rafId = requestAnimationFrame(loop);
  if (!playing || paused) return;
  const dt = Math.min(.1, (now - lastTick) / 1000 || 0);
  lastTick = now;
  if (mode !== "zen") {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHud(); draw(now);
      endChapter(false);
      return;
    }
  }
  if (hintIdx != null && now >= hintUntil) hintIdx = null;
  updateHud();
  draw(now);
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * canvas.width,
    y: (event.clientY - rect.top) / rect.height * canvas.height,
  };
}

function onBoardClick(canvas, frame) {
  return (event) => {
    if (!playing || paused) return;
    const p = canvasPoint(canvas, event);
    clicks++;
    const hit = scene.diffs.findIndex((d, i) =>
      !found.has(i) && Math.hypot(p.x - d.x, p.y - d.y) <= d.r + 8);
    if (hit >= 0) {
      found.add(hit);
      hits++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      const points = (100 + (streak - 1) * 25) * (mode === "storm" ? 3 : mode === "blitz" ? 2 : 1);
      score += points;
      playFind(streak);
      award("First Find");
      if (streak >= 5) award("Streak ×5");
      if (streak >= 10) award("Streak ×10");
      const log = $("foundLog");
      if (!log.dataset.started) {
        log.innerHTML = `<span>${chapter.name} — find ${scene.diffs.length} differences.</span>`;
        log.dataset.started = "1";
      }
      log.innerHTML += `<span>✓ ${scene.diffs[hit].label} (+${points})</span>`;
      if (hintIdx === hit) hintIdx = null;
      updateHud(); draw();
      if (found.size === scene.diffs.length) endChapter(true);
    } else {
      streak = 0;
      playMiss();
      frame.classList.remove("shake");
      void frame.offsetWidth;
      frame.classList.add("shake");
      if (mode !== "zen") timeLeft = Math.max(0, timeLeft - (mode === "hardcore" || mode === "storm" ? 10 : 5));
      $("storyText").textContent = mode === "zen"
        ? "Professor Hoot: Not there — but in Zen, the garden forgives."
        : `Marigold: Not there! The mirror giggles. −${mode === "hardcore" || mode === "storm" ? 10 : 5}s.`;
      updateHud(); draw();
    }
  };
}

function endChapter(won) {
  playing = false;
  const accuracy = clicks ? hits / clicks : 1;
  const timeBonus = won && mode !== "zen" ? Math.round(timeLeft) * 5 : 0;
  score += timeBonus;
  let stars = 0;
  if (won) {
    stars = 1 + (accuracy >= .8 ? 1 : 0) + (accuracy === 1 && hintsUsed === 0 ? 1 : 0);
    if (mode === "story") {
      save.stars[chapterIndex] = Math.max(save.stars[chapterIndex] || 0, stars);
      save.best[chapterIndex] = Math.max(save.best[chapterIndex] || 0, score);
    }
    award("Sharp Eyes");
    const done = Object.keys(save.stars).length;
    if (done >= 6) award("Bookworm");
    if (done >= 18) award("Halfway Hero");
    if (done >= 42) award("Atlas Complete");
    if (accuracy === 1) award("Perfect Page");
    if (hintsUsed === 0) award("No Hints Needed");
    if (mode !== "zen" && timeLeft >= timeTotal / 2) award("Speed Reader");
    if (stars === 3) award("Three-Star Garden");
    if (totalStars() >= 30) award("Star Collector");
    if (totalStars() >= 100) award("Century Club");
    if (totalStars() >= 126) award("Mirror Master");
    if (chapter.book === 5) award("Glasshouse Guest");
    if (chapter.book === 6) award("Encore!");
    if (chapter.name === "Owl Parliament" && hintsUsed === 0) award("Owl Whisperer");
    if (bestStreak >= 15) award("Streak ×15");
    if (chapterIndex === CHAPTERS.length - 1 && stars === 3) award("Grand Courtier");
    if (chapterIndex === CHAPTERS.length - 1) award("Crown Bearer");
    if (mode === "daily") { award("Daily Devotee"); save.dailyDone = new Date().toDateString(); }
    if (mode === "endless") {
      save.endlessClears++;
      if (save.endlessClears >= 5) award("Endless Wanderer");
      if (save.endlessClears >= 10) award("Marathon Eyes");
    }
    if (mode === "blitz") award("Blitz Brain");
    if (mode === "zen" && accuracy === 1) award("Zen Master");
    if (mode === "hardcore") { award("Hardcore Heart"); if (accuracy === 1) award("Untouchable"); }
    if (mode === "storm") award("Storm Chaser");
    store.save(save);
    playWin();
  }
  $("endTitle").textContent = won ? `${chapter.name} — complete!` : "The mirror wins this page…";
  $("endStars").textContent = won ? "★".repeat(stars) + "☆".repeat(3 - stars) : "☆☆☆";
  $("endStats").innerHTML =
    `Score <b>${score}</b>${timeBonus ? ` (time bonus +${timeBonus})` : ""} · ` +
    `Found ${found.size}/${scene.diffs.length} · Accuracy ${Math.round(accuracy * 100)}%<br>` +
    `Best streak ×${bestStreak} · Hints used ${hintsUsed} · ` +
    (mode === "zen" ? "Zen time" : `Time left ${fmtTime(timeLeft)}`);
  $("endStory").textContent = won
    ? "Marigold: Every difference ringed. The mirror is just a mirror again — until the next page."
    : `Professor Hoot: ${scene.diffs.length - found.size} differences escaped. The page will keep; try again.`;
  $("nextBtn").textContent = mode === "endless" ? "Next page →" : "Next chapter →";
  updateHud(); draw();
  $("endOverlay").classList.add("open");
}

function useHint() {
  if (!playing || paused || hintsLeft <= 0) return;
  const remaining = scene.diffs.map((d, i) => i).filter((i) => !found.has(i));
  if (!remaining.length) return;
  hintsLeft--;
  hintsUsed++;
  hintIdx = remaining[Math.floor(Math.random() * remaining.length)];
  hintUntil = performance.now() + 2600;
  playHint();
  $("storyText").textContent = "Professor Hoot: Follow the golden glimmer — quickly, before it fades.";
  updateHud(); draw();
}

function closeOverlays() {
  for (const id of ["atlasOverlay", "trophyOverlay", "endOverlay", "pauseOverlay"])
    $(id).classList.remove("open");
}

function openAtlas() {
  const grid = $("chapterGrid");
  grid.innerHTML = "";
  CHAPTERS.forEach((ch, i) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    const stars = save.stars[i] || 0;
    tile.innerHTML =
      `<div class="book">BOOK ${["I", "II", "III", "IV", "V", "VI", "VII"][ch.book]} · ${i + 1}</div>` +
      `<div class="name">${ch.name}</div>` +
      `<div class="meta">${ch.diffs} diffs · ${fmtTime(ch.seconds)}</div>` +
      `<div class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>`;
    tile.onclick = () => { playClick(); startChapter(i, "story"); };
    grid.appendChild(tile);
  });
  closeOverlays();
  $("atlasOverlay").classList.add("open");
}

function openTrophies() {
  const grid = $("trophyGrid");
  grid.innerHTML = "";
  for (const [name, how] of TROPHIES) {
    const got = save.trophies.includes(name);
    const div = document.createElement("div");
    div.className = "trophy" + (got ? "" : " locked");
    div.innerHTML = `<b>${got ? "🏆" : "🔒"} ${name}</b><p>${how}</p>`;
    grid.appendChild(div);
  }
  $("trophySummary").textContent =
    `${save.trophies.length} of ${TROPHIES.length} trophies · ${totalStars()} of 126 stars · ` +
    `${Object.keys(save.stars).length} of 42 chapters finished.`;
  closeOverlays();
  $("trophyOverlay").classList.add("open");
}

function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function wire() {
  left.addEventListener("click", onBoardClick(left, $("frameLeft")));
  right.addEventListener("click", onBoardClick(right, $("frameRight")));
  $("hintBtn").onclick = useHint;
  $("storyBtn").onclick = () => { playClick(); $("storyText").textContent = chapter.story; };
  $("pauseBtn").onclick = () => {
    if (!playing) return;
    paused = true;
    $("pauseOverlay").classList.add("open");
  };
  $("resumeBtn").onclick = () => { paused = false; closeOverlays(); lastTick = performance.now(); };
  $("soundBtn").onclick = () => {
    setSound(!soundOn());
    $("soundBtn").textContent = soundOn() ? "Sound on" : "Sound off";
    playClick();
  };
  $("atlasBtn").onclick = openAtlas;
  $("trophyBtn").onclick = openTrophies;
  $("atlasTrophyBtn").onclick = openTrophies;
  $("trophyClose").onclick = openAtlas;
  $("dailyBtn").onclick = () => {
    const rnd = seededRandom(dailySeed());
    startChapter(Math.floor(rnd() * CHAPTERS.length), "daily", dailySeed() * 31 + 7);
  };
  $("endlessBtn").onclick = () => {
    endlessPage = 0;
    startChapter(Math.floor(Math.random() * CHAPTERS.length), "endless", Date.now() % 100000000);
  };
  $("blitzBtn").onclick = () =>
    startChapter(Math.floor(Math.random() * CHAPTERS.length), "blitz", Date.now() % 100000000);
  $("zenBtn").onclick = () => startChapter(chapterIndex, "zen");
  $("hardcoreBtn").onclick = () => startChapter(chapterIndex, "hardcore");
  $("stormBtn").onclick = () =>
    startChapter(Math.floor(Math.random() * CHAPTERS.length), "storm", Date.now() % 100000000);
  $("nextBtn").onclick = () => {
    if (mode === "endless") {
      endlessPage++;
      startChapter(Math.floor(Math.random() * CHAPTERS.length), "endless", Date.now() % 100000000);
    } else if (mode === "story") {
      startChapter(chapterIndex + 1, "story");
    } else {
      startChapter(chapterIndex, mode, Date.now() % 100000000);
    }
  };
  $("replayBtn").onclick = () => startChapter(chapterIndex, mode);
  $("endAtlasBtn").onclick = openAtlas;
  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "h") useHint();
    else if (key === "p" || key === " ") {
      e.preventDefault();
      if (paused) $("resumeBtn").click(); else $("pauseBtn").click();
    } else if (key === "escape") openAtlas();
    else if (key === "a") openTrophies();
  });
}

// Screenshot staging: ?shot=play|atlas|deep|end presets a lively page so the
// maker's screenshots show the game mid-hunt, never an empty board.
function stageShot(kind) {
  if (kind === "atlas") {
    for (let i = 0; i < CHAPTERS.length; i++) save.stars[i] = 3;
    startChapter(0, "story");
    playing = false;
    openAtlas();
  } else if (kind === "deep") {
    startChapter(41, "story");
    found = new Set([0, 1, 2]);
    hits = 3; clicks = 3; streak = 3; score = 375;
    timeLeft = 271;
    $("foundLog").dataset.started = "1";
    $("foundLog").innerHTML =
      `<span>${chapter.name} — find ${scene.diffs.length} differences.</span>` +
      [0, 1, 2].map((i) => `<span>✓ ${scene.diffs[i].label}</span>`).join("");
    playing = false;
    updateHud(); draw();
  } else if (kind === "end") {
    startChapter(18, "story");
    found = new Set(scene.diffs.map((_, i) => i));
    hits = scene.diffs.length; clicks = scene.diffs.length;
    streak = scene.diffs.length; bestStreak = streak;
    score = 1650; timeLeft = 104;
    playing = false;
    updateHud(); draw();
    endChapter(true);
    playing = false;
  } else {
    startChapter(38, "story");
    found = new Set([0, 1]);
    hits = 2; clicks = 2; streak = 2; score = 225;
    timeLeft = 229;
    $("foundLog").dataset.started = "1";
    $("foundLog").innerHTML =
      `<span>${chapter.name} — find ${scene.diffs.length} differences.</span>` +
      `<span>✓ ${scene.diffs[0].label} (+100)</span><span>✓ ${scene.diffs[1].label} (+125)</span>`;
    playing = false;
    updateHud(); draw();
  }
}

wire();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);
else {
  startChapter(0, "story");
  openAtlas();
}
lastTick = performance.now();
rafId = requestAnimationFrame(loop);
