// ============================================================
// paruponi の追加要素（コンフリクト回避のため別ファイル化）
//
// index.html 本体には <script src="extras.js"></script> の
// 1行を足すだけで、本体の既存コードは一切変更していません。
// 追加要素はすべてこのファイルの中で完結します。
//
// 追加されるもの:
//   💣 バクダン   … 取るとスコア -3（0未満にはならない）＋画面が揺れる
//   🌟 ビッグ星   … 取るとスコア +5（大きくて速い、たまにしか出ない）
//   ⏰ とけい     … 取ると残り時間 +3秒
// ============================================================
(function () {
  'use strict';

  var canvasEl = document.getElementById('game');
  var stageEl = document.getElementById('stage');
  var ctx2 = canvasEl.getContext('2d');
  var W2 = 360, H2 = 480;

  var items = [];
  var lastSpawn2 = 0;
  var lastTime2 = 0;
  var wasPlaying = false;
  var flashUntil = 0;

  var note = document.createElement('p');
  note.textContent = '追加要素: 💣バクダン(-3) 🌟ビッグ星(+5) ⏰とけい(+3秒)';
  note.style.cssText = 'color:#8fd0ff;font-size:12px;margin-bottom:10px;text-align:center;';
  var hud = document.getElementById('hud');
  if (hud && hud.parentNode) hud.parentNode.insertBefore(note, hud.nextSibling);

  function spawnItem(t) {
    var roll = Math.random();
    var type = roll < 0.50 ? 'bomb' : (roll < 0.82 ? 'bigstar' : 'clock');
    items.push({
      type: type,
      x: 24 + Math.random() * (W2 - 48),
      y: -24,
      r: type === 'bigstar' ? 20 : 15,
      speed: type === 'bigstar' ? 190 + Math.random() * 80 : 130 + Math.random() * 90,
      rot: Math.random() * Math.PI * 2,
      born: t
    });
  }

  function drawBigStar(x, y, r, rot) {
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.rotate(rot);
    ctx2.fillStyle = '#ffe97a';
    ctx2.strokeStyle = '#ff9d00';
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var a = (Math.PI / 5) * i - Math.PI / 2;
      ctx2[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx2.closePath();
    ctx2.fill();
    ctx2.stroke();
    ctx2.restore();
  }

  function drawItem(it) {
    if (it.type === 'bigstar') { drawBigStar(it.x, it.y, it.r, it.rot); return; }
    ctx2.save();
    ctx2.font = (it.r * 2) + 'px sans-serif';
    ctx2.textAlign = 'center';
    ctx2.textBaseline = 'middle';
    ctx2.fillText(it.type === 'bomb' ? '💣' : '⏰', it.x, it.y);
    ctx2.restore();
  }

  function applyCatch(it) {
    if (it.type === 'bomb') {
      score = Math.max(0, score - 3);
      flashUntil = performance.now() + 180;
      if (stageEl) {
        stageEl.style.transform = 'translateX(6px)';
        setTimeout(function () { stageEl.style.transform = ''; }, 90);
        setTimeout(function () { stageEl.style.transform = 'translateX(-6px)'; }, 130);
        setTimeout(function () { stageEl.style.transform = ''; }, 220);
      }
    } else if (it.type === 'bigstar') {
      score += 5;
    } else if (it.type === 'clock') {
      timeLeft = Math.min(99, timeLeft + 3);
      timeEl.textContent = Math.ceil(timeLeft);
    }
    scoreEl.textContent = score;
  }

  function extrasLoop(t) {
    requestAnimationFrame(extrasLoop);
    if (typeof playing === 'undefined') return;
    if (playing && !wasPlaying) { items = []; lastSpawn2 = t; lastTime2 = t; }
    if (!playing) { wasPlaying = false; items = []; lastTime2 = t; return; }
    wasPlaying = true;
    var dt = Math.min((t - lastTime2) / 1000, 0.05);
    lastTime2 = t;
    if (!(dt > 0)) dt = 0.016;
    if (t - lastSpawn2 > 750) { spawnItem(t); lastSpawn2 = t; }
    items = items.filter(function (it) {
      it.y += it.speed * dt;
      it.rot += dt * 2;
      var dx = it.x - player.x, dy = it.y - player.y;
      if (dx * dx + dy * dy < (it.r + player.r) * (it.r + player.r)) {
        applyCatch(it);
        return false;
      }
      return it.y < H2 + 30;
    });
    for (var i = 0; i < items.length; i++) drawItem(items[i]);
    if (t < flashUntil) {
      ctx2.fillStyle = 'rgba(255,40,40,.28)';
      ctx2.fillRect(0, 0, W2, H2);
    }
  }
  requestAnimationFrame(extrasLoop);
})();
