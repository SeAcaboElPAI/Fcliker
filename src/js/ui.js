/* ==========================================================================
   FCLIKER — Interfaz, Partículas y Eventos (src/js/ui.js)
   - Feedback multisensorial (<50ms): rebote, números flotantes y lluvia de billetes
   - Sobre B Dorado aleatorio cada 45–80s (razón variable Skinner)
   - Escaparate dinámico, Logros (71-90), Prestigio, Galería 100 y Vídeo F&D.mp4
   ========================================================================== */

(function () {
  'use strict';

  var CFG = window.FCLIKER_CONFIG;
  var AUDIO = window.FCLIKER_AUDIO;
  var ENG = window.FCLIKER_ENGINE;

  var dom = {};
  var currentRankLevel = 0;
  var newsIndex = Math.floor(Math.random() * CFG.NEWS_HEADLINES.length);
  var particles = [];
  var particleCanvasCtx = null;
  var lastFrameTime = performance.now();
  var uiRefreshTimer = 0;
  var saveTimer = 0;
  var lastUpgradeSig = '';
  var lastShowcaseSig = '';
  var currentGalleryRange = 'all';
  var goldenTimeoutId = null;
  var activeGoldenEl = null;

  /* ------------------------------------------------------------------------
     Inicialización de referencias DOM
     ------------------------------------------------------------------------ */
  function cacheDom() {
    dom.money = document.getElementById('money-display');
    dom.cps = document.getElementById('cps-display');
    dom.cpc = document.getElementById('cpc-display');
    dom.comboWrap = document.getElementById('combo-indicator');
    dom.comboVal = document.getElementById('combo-value');

    dom.rankSlot = document.getElementById('rank-img-slot');
    dom.rankTitle = document.getElementById('rank-title');
    dom.rankSub = document.getElementById('rank-sub');

    dom.emblemBtn = document.getElementById('main-emblem-btn');
    dom.emblemImg = document.getElementById('main-emblem-img');
    dom.emblemFallback = document.getElementById('main-emblem-fallback');

    dom.statClicks = document.getElementById('stat-clicks');
    dom.statTotal = document.getElementById('stat-total');
    dom.statEnvelopes = document.getElementById('stat-envelopes');
    dom.statResets = document.getElementById('stat-resets');
    dom.statBuildings = document.getElementById('stat-buildings');
    dom.statUpgrades = document.getElementById('stat-upgrades');
    dom.statTime = document.getElementById('stat-time');
    dom.autosaveStatus = document.getElementById('autosave-status');

    dom.tickerText = document.getElementById('news-ticker-text');
    dom.btnNextNews = document.getElementById('btn-next-news');
    dom.buffBar = document.getElementById('buff-bar');

    dom.showcaseRows = document.getElementById('showcase-rows');
    dom.achCount = document.getElementById('ach-count');
    dom.achBonusLine = document.getElementById('achievements-bonus-line');
    dom.achGrid = document.getElementById('achievements-grid');

    dom.prestigeImgSlot = document.getElementById('prestige-img-slot');
    dom.prestigeCurrent = document.getElementById('prestige-current');
    dom.prestigeMult = document.getElementById('prestige-mult');
    dom.prestigePending = document.getElementById('prestige-pending');
    dom.prestigeNextReq = document.getElementById('prestige-next-req');
    dom.prestigeFill = document.getElementById('prestige-progress-fill');
    dom.btnPrestige = document.getElementById('btn-prestige');
    dom.prestigeHint = document.getElementById('prestige-hint');

    dom.galleryGrid = document.getElementById('gallery-grid');

    dom.upgCount = document.getElementById('upg-available-count');
    dom.upgGrid = document.getElementById('upgrades-grid');
    dom.upgTooltip = document.getElementById('upgrade-tooltip');
    dom.buildingsList = document.getElementById('buildings-list');

    dom.floatingLayer = document.getElementById('floating-layer');
    dom.goldenLayer = document.getElementById('golden-layer');
    dom.toastStack = document.getElementById('toast-stack');
    dom.canvas = document.getElementById('fx-canvas');

    dom.btnAudio = document.getElementById('btn-audio');
    dom.btnQuickSave = document.getElementById('btn-quick-save');
    dom.btnSaveModal = document.getElementById('btn-save-modal');
    dom.saveModal = document.getElementById('save-modal');
    dom.btnCloseSaveModal = document.getElementById('btn-close-save-modal');
    dom.btnExportSave = document.getElementById('btn-export-save');
    dom.btnCopySave = document.getElementById('btn-copy-save');
    dom.btnImportSave = document.getElementById('btn-import-save');
    dom.saveCodeBox = document.getElementById('save-code-box');
    dom.saveFeedback = document.getElementById('save-modal-feedback');

    dom.offlineModal = document.getElementById('offline-modal');
    dom.offlineTimeAway = document.getElementById('offline-time-away');
    dom.offlineEarned = document.getElementById('offline-earned');
    dom.btnCloseOffline = document.getElementById('btn-close-offline');
    dom.btnClaimOffline = document.getElementById('btn-claim-offline');

    dom.btnResetHard = document.getElementById('btn-reset-hard');

    // Vídeo oficial F&D.mp4
    dom.video = document.getElementById('official-video');
    dom.videoFrame = document.getElementById('video-frame');
    dom.videoFallback = document.getElementById('video-fallback');
    dom.btnVideoMute = document.getElementById('btn-video-mute');
    dom.btnVideoCinema = document.getElementById('btn-video-cinema');
    dom.videoLocalInput = document.getElementById('video-local-input');
  }

  /* ------------------------------------------------------------------------
     Sistema de Partículas y Billetes (Canvas 2D)
     ------------------------------------------------------------------------ */
  function setupCanvas() {
    if (!dom.canvas) return;
    particleCanvasCtx = dom.canvas.getContext('2d');
    function resize() {
      dom.canvas.width = window.innerWidth;
      dom.canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
  }

  function spawnParticles(x, y, count, isGoldBurst) {
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = (isGoldBurst ? 3.5 : 2) + Math.random() * (isGoldBurst ? 6 : 4);
      var isBill = Math.random() > 0.45;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isGoldBurst ? 3.2 : 2.1),
        gravity: 0.22,
        life: 1,
        decay: 0.018 + Math.random() * 0.018,
        size: isBill ? 12 + Math.random() * 6 : 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        isBill: isBill,
        color: isBill
          ? (Math.random() > 0.35 ? '#10b981' : '#eab308')
          : (Math.random() > 0.5 ? '#fef08a' : '#eab308')
      });
    }
  }

  function drawParticles() {
    if (!particleCanvasCtx) return;
    var ctx = particleCanvasCtx;
    ctx.clearRect(0, 0, dom.canvas.width, dom.canvas.height);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.isBill) {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function spawnFloatingText(x, y, text, extraClass) {
    var el = document.createElement('div');
    el.className = 'floating-text' + (extraClass ? ' ' + extraClass : '');
    el.textContent = text;
    el.style.left = (x + (Math.random() - 0.5) * 34) + 'px';
    el.style.top = (y - 10) + 'px';
    dom.floatingLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 960);
  }

  /* ------------------------------------------------------------------------
     Toasts de notificación (logros, hitos, eventos)
     ------------------------------------------------------------------------ */
  function showToast(title, desc, kicker, imgNum) {
    var card = document.createElement('div');
    card.className = 'toast';

    if (imgNum) {
      var thumb = document.createElement('div');
      thumb.className = 'toast-thumb';
      thumb.appendChild(CFG.createSmartImage(imgNum, title, { compact: true, eager: true }));
      card.appendChild(thumb);
    }

    var body = document.createElement('div');
    body.className = 'toast-body';
    body.innerHTML =
      '<span class="toast-kicker">' + escapeHtml(kicker || 'Aviso oficial') + '</span>' +
      '<div class="toast-title">' + escapeHtml(title) + '</div>' +
      (desc ? '<div class="toast-desc">' + escapeHtml(desc) + '</div>' : '');
    card.appendChild(body);

    dom.toastStack.appendChild(card);

    setTimeout(function () {
      card.classList.add('toast-out');
      setTimeout(function () {
        if (card.parentNode) card.parentNode.removeChild(card);
      }, 240);
    }, 4200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     Sobre B Dorado (Programa de refuerzo de razón variable Skinner)
     ------------------------------------------------------------------------ */
  function scheduleNextGoldenEnvelope() {
    clearTimeout(goldenTimeoutId);
    // Entre 45 y 80 segundos aleatorios
    var delayMs = (45 + Math.random() * 35) * 1000;
    goldenTimeoutId = setTimeout(spawnGoldenEnvelope, delayMs);
  }

  function spawnGoldenEnvelope() {
    if (activeGoldenEl) {
      scheduleNextGoldenEnvelope();
      return;
    }

    var ev = CFG.GOLDEN_EVENTS[Math.floor(Math.random() * CFG.GOLDEN_EVENTS.length)];
    // Usa imagen 91..100 con fallback a la ilustración dorada generada assets/img/sobre-b.jpg
    var imgNum = 91 + Math.floor(Math.random() * 10);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'golden-envelope';
    btn.setAttribute('aria-label', 'Atrapar Sobre B Dorado');

    var maxX = Math.max(40, window.innerWidth - 130);
    var maxY = Math.max(120, window.innerHeight - 150);
    btn.style.left = Math.floor(24 + Math.random() * (maxX - 24)) + 'px';
    btn.style.top = Math.floor(110 + Math.random() * (maxY - 110)) + 'px';

    btn.appendChild(
      CFG.createSmartImage(imgNum, 'Sobre B Dorado', {
        eager: true,
        customFallbackSrc: 'assets/img/sobre-b.jpg'
      })
    );

    var timerLabel = document.createElement('span');
    timerLabel.className = 'golden-envelope-timer';
    var timeLeft = 12;
    timerLabel.textContent = 'Sobre B · ' + timeLeft + 's';
    btn.appendChild(timerLabel);

    activeGoldenEl = btn;
    dom.goldenLayer.appendChild(btn);
    AUDIO.playGoldenSpawn();

    var countdown = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft <= 0) {
        cleanup();
      } else {
        timerLabel.textContent = 'Sobre B · ' + timeLeft + 's';
      }
    }, 1000);

    function cleanup() {
      clearInterval(countdown);
      if (btn.parentNode) btn.parentNode.removeChild(btn);
      activeGoldenEl = null;
      scheduleNextGoldenEnvelope();
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var rect = btn.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;

      var resultText = ENG.triggerGoldenEvent(ev);
      AUDIO.playGoldenCatch();
      spawnParticles(cx, cy, 36, true);
      spawnFloatingText(cx, cy, '¡' + ev.name.toUpperCase() + '!', 'is-nuclear');
      showToast(ev.name, resultText, 'Sobre B Dorado', imgNum);
      renderAll();
      cleanup();
    });
  }

  /* ------------------------------------------------------------------------
     Renderizado de Componentes Principales
     ------------------------------------------------------------------------ */
  function buildBuildingsDom() {
    dom.buildingsList.innerHTML = '';
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      (function (b) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'building-card';
        btn.dataset.id = b.id;
        btn.title = b.quote;

        var imgBox = document.createElement('div');
        imgBox.className = 'building-img-box';
        imgBox.appendChild(CFG.createSmartImage(b.img, b.name));

        var info = document.createElement('div');
        info.className = 'building-info';
        info.innerHTML =
          '<div class="building-name">' + escapeHtml(b.name) + '</div>' +
          '<div class="building-cost" data-role="cost">$0</div>' +
          '<div class="building-cps" data-role="cps">+$0/seg</div>';

        var ownedCol = document.createElement('div');
        ownedCol.className = 'building-owned-col';
        ownedCol.innerHTML =
          '<span class="building-owned" data-role="owned">0</span>' +
          '<span class="building-buy-tag" data-role="qty">+1</span>';

        btn.appendChild(imgBox);
        btn.appendChild(info);
        btn.appendChild(ownedCol);

        btn.addEventListener('click', function (e) {
          if (ENG.buyBuilding(b.id)) {
            AUDIO.playBuy();
            spawnParticles(e.clientX || window.innerWidth * 0.8, e.clientY || 300, 12, false);
            renderAll();
          }
        });

        dom.buildingsList.appendChild(btn);
      })(CFG.BUILDINGS[i]);
    }
  }

  function renderBuildings() {
    var st = ENG.getState();
    var globalMult = ENG.getCps(); // solo para verificar estado
    void globalMult;
    var cards = dom.buildingsList.querySelectorAll('.building-card');

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var b = CFG.BUILDINGS[i];
      var owned = st.buildings[b.id] || 0;
      var plan = ENG.getPurchasePlan(b);
      var unitCps = ENG.getBuildingUnitCps(b).mul(
        ENG.getPrestigeMultiplier() * (1 + ENG.getAchievementCount() * 0.02)
      );

      card.classList.toggle('affordable', plan.canAfford);
      card.querySelector('[data-role="owned"]').textContent = ENG.formatCount(owned);
      card.querySelector('[data-role="cost"]').textContent = ENG.formatMoney(plan.cost);
      card.querySelector('[data-role="cps"]').textContent =
        '+' + ENG.formatMoney(unitCps) + '/seg c/u';
      card.querySelector('[data-role="qty"]').textContent =
        ENG.getBuyMode() === 'max' && !plan.isMaxFallback
          ? 'MAX (+' + plan.qty + ')'
          : '+' + plan.qty;
    }
  }

  function renderUpgrades() {
    var st = ENG.getState();
    var available = ENG.getAvailableUpgrades();
    dom.upgCount.textContent = available.length;

    // Solo reconstruir el DOM si cambió la lista visible de mejoras
    var sig = available.map(function (u) { return u.id; }).join(',');
    if (sig !== lastUpgradeSig) {
      lastUpgradeSig = sig;
      dom.upgGrid.innerHTML = '';
      dom.upgTooltip.classList.add('hidden');

      if (available.length === 0) {
        dom.upgGrid.innerHTML =
          '<div class="upg-empty">Desbloquea más mejoras haciendo clics y comprando edificios.</div>';
        return;
      }

      for (var i = 0; i < available.length; i++) {
        (function (u) {
          var tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'upg-tile';
          tile.dataset.id = u.id;
          tile.dataset.cost = String(u.cost);
          tile.setAttribute('aria-label', u.name + ' - ' + u.desc);
          tile.appendChild(CFG.createSmartImage(u.img, u.name, { compact: true }));

          tile.addEventListener('mouseenter', function () {
            var affordable = ENG.getState().money.gte(u.cost);
            dom.upgTooltip.innerHTML =
              '<h4>' + escapeHtml(u.name) + ' · Img #' + u.img + '</h4>' +
              '<p>' + escapeHtml(u.desc) + '</p>' +
              '<div class="upg-tip-cost' + (affordable ? '' : ' too-expensive') + '">' +
              ENG.formatMoney(ENG.D(u.cost)) +
              '</div>';
            dom.upgTooltip.classList.remove('hidden');
          });
          tile.addEventListener('mouseleave', function () {
            dom.upgTooltip.classList.add('hidden');
          });
          tile.addEventListener('click', function (e) {
            if (ENG.buyUpgrade(u.id)) {
              AUDIO.playUpgrade();
              spawnParticles(e.clientX || window.innerWidth * 0.8, e.clientY || 140, 16, true);
              showToast(u.name, u.desc, 'Mejora aplicada', u.img);
              dom.upgTooltip.classList.add('hidden');
              renderAll();
            }
          });

          dom.upgGrid.appendChild(tile);
        })(available[i]);
      }
    }

    var tiles = dom.upgGrid.querySelectorAll('.upg-tile');
    for (var t = 0; t < tiles.length; t++) {
      var cost = Number(tiles[t].dataset.cost);
      tiles[t].classList.toggle('affordable', st.money.gte(cost));
    }
  }

  function renderShowcase() {
    var st = ENG.getState();
    var ownedList = [];
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      var b = CFG.BUILDINGS[i];
      var c = st.buildings[b.id] || 0;
      if (c > 0) ownedList.push({ b: b, c: c });
    }

    var sig = ownedList.map(function (item) {
      return item.b.id + ':' + Math.min(item.c, 16) + ':' + item.c;
    }).join('|');
    if (sig === lastShowcaseSig) return;
    lastShowcaseSig = sig;

    dom.showcaseRows.innerHTML = '';
    if (ownedList.length === 0) {
      dom.showcaseRows.innerHTML =
        '<div class="showcase-empty">Haz clic en el Gran Escudo Central y compra tu primer <strong>Cuñado con Megáfono</strong> para ver tu imperio desplegarse aquí.</div>';
      return;
    }

    for (var r = 0; r < ownedList.length; r++) {
      var entry = ownedList[r];
      var row = document.createElement('div');
      row.className = 'showcase-row';

      var head = document.createElement('div');
      head.className = 'showcase-row-head';
      var thumb = document.createElement('div');
      thumb.className = 'showcase-thumb';
      thumb.appendChild(CFG.createSmartImage(entry.b.img, entry.b.name, { compact: true }));
      var txt = document.createElement('div');
      txt.innerHTML =
        '<div class="showcase-name">' + escapeHtml(entry.b.name) + '</div>' +
        '<div class="showcase-count">' + ENG.formatCount(entry.c) + ' unidades</div>';
      head.appendChild(thumb);
      head.appendChild(txt);

      var strip = document.createElement('div');
      strip.className = 'showcase-strip';
      var visible = Math.min(entry.c, 14);
      for (var u = 0; u < visible; u++) {
        var unit = document.createElement('div');
        unit.className = 'showcase-unit';
        unit.appendChild(CFG.createSmartImage(entry.b.img, entry.b.name, { compact: true }));
        strip.appendChild(unit);
      }
      if (entry.c > visible) {
        var more = document.createElement('span');
        more.className = 'showcase-more';
        more.textContent = '+' + ENG.formatCount(entry.c - visible);
        strip.appendChild(more);
      }

      row.appendChild(head);
      row.appendChild(strip);
      dom.showcaseRows.appendChild(row);
    }
  }

  function buildAchievementsDom() {
    dom.achGrid.innerHTML = '';
    for (var i = 0; i < CFG.ACHIEVEMENTS.length; i++) {
      var a = CFG.ACHIEVEMENTS[i];
      var card = document.createElement('div');
      card.className = 'ach-card';
      card.dataset.id = a.id;

      var thumb = document.createElement('div');
      thumb.className = 'ach-thumb';
      thumb.appendChild(CFG.createSmartImage(a.img, a.name, { compact: true }));

      var info = document.createElement('div');
      info.className = 'ach-info';
      info.innerHTML =
        '<h4 class="ach-title">' + escapeHtml(a.name) + '</h4>' +
        '<p class="ach-desc">' + escapeHtml(a.desc) + '</p>' +
        '<span class="ach-img-tag">' + (a.epic ? 'Épico · ' : '') + 'Img #' + a.img + '</span>';

      card.appendChild(thumb);
      card.appendChild(info);
      dom.achGrid.appendChild(card);
    }
  }

  function renderAchievements() {
    var st = ENG.getState();
    var count = ENG.getAchievementCount();
    dom.achCount.textContent = count;
    dom.achBonusLine.innerHTML =
      'Bono de logros actual: <strong>+' + (count * 2) + '%</strong> a toda tu producción';

    var cards = dom.achGrid.querySelectorAll('.ach-card');
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].dataset.id;
      cards[i].classList.toggle('unlocked', Boolean(st.achievements[id]));
    }
  }

  function buildGalleryDom(range) {
    dom.galleryGrid.innerHTML = '';
    var start = 1;
    var end = 100;
    if (range === '1-20') { start = 1; end = 20; }
    else if (range === '21-70') { start = 21; end = 70; }
    else if (range === '71-90') { start = 71; end = 90; }
    else if (range === '91-100') { start = 91; end = 100; }

    for (var n = start; n <= end; n++) {
      var slot = document.createElement('div');
      slot.className = 'gallery-slot';
      slot.title = 'assets/img/gallery/' + n + '.png (.jpg / .webp)';
      slot.appendChild(CFG.createSmartImage(n, 'Archivo oficial #' + n));
      dom.galleryGrid.appendChild(slot);
    }
  }

  function renderPrestige() {
    var st = ENG.getState();
    var pending = ENG.getPendingCharisma();
    var prog = ENG.getPrestigeProgress();

    dom.prestigeCurrent.textContent = ENG.formatCount(st.charisma);
    dom.prestigeMult.textContent = 'x' + ENG.getPrestigeMultiplier().toFixed(2);
    dom.prestigePending.textContent = '+' + ENG.formatCount(pending);
    dom.prestigeNextReq.textContent = ENG.formatMoney(prog.nextReq);
    dom.prestigeFill.style.width = prog.pct.toFixed(1) + '%';
    dom.btnPrestige.disabled = pending <= 0;

    if (pending > 0) {
      dom.prestigeHint.innerHTML =
        'Reiniciar ahora te otorgará <strong>+' + ENG.formatCount(pending) +
        '</strong> Puntos de Carisma Eterno permanentes.';
    } else {
      dom.prestigeHint.innerHTML =
        'Acumula más capital histórico (próximo punto en <strong>' +
        ENG.formatMoney(prog.nextReq) + '</strong>).';
    }

    dom.statResets.textContent = ENG.formatCount(st.resets);
    dom.statBuildings.textContent = ENG.formatCount(ENG.getTotalBuildings());
    dom.statUpgrades.textContent = ENG.formatCount(ENG.getUpgradeCount());
    dom.statTime.textContent = ENG.formatDuration(st.playTimeSec);
  }

  function renderBuffs() {
    var buffs = ENG.getActiveBuffs();
    if (!buffs.length) {
      dom.buffBar.classList.add('hidden');
      return;
    }
    dom.buffBar.classList.remove('hidden');
    dom.buffBar.innerHTML = buffs.map(function (b) {
      return (
        '<div class="buff-item">' +
        '<span>' + escapeHtml(b.name) + ' (x' + b.mult + ')</span>' +
        '<span class="buff-timer">' + Math.ceil(b.remaining) + 's</span>' +
        '</div>'
      );
    }).join('');
  }

  function renderRank() {
    var rank = ENG.getCurrentRank();
    if (rank.level !== currentRankLevel) {
      currentRankLevel = rank.level;
      dom.rankTitle.textContent = rank.name;
      dom.rankSub.textContent = 'Rango ' + rank.level + ' de 10 · Img #' + rank.img;
      dom.rankSlot.innerHTML = '';
      dom.rankSlot.appendChild(
        CFG.createSmartImage(rank.img, rank.name, {
          compact: true,
          eager: true,
          customFallbackSrc: 'assets/img/favicon.png'
        })
      );
    }
  }

  function renderCounters() {
    var st = ENG.getState();
    var cps = ENG.getCps();
    var cpc = ENG.getClickPower(true);
    var combo = ENG.getComboMultiplier();

    dom.money.textContent = ENG.formatMoney(st.money);
    dom.cps.textContent = ENG.formatMoney(cps);
    dom.cpc.textContent = ENG.formatMoney(cpc);
    dom.comboVal.textContent = 'x' + combo.toFixed(1);
    dom.comboWrap.classList.toggle('is-hot', combo > 1.25);

    dom.statClicks.textContent = ENG.formatCount(st.clicks);
    dom.statTotal.textContent = ENG.formatMoney(st.totalMoney);
    dom.statEnvelopes.textContent = ENG.formatCount(st.envelopesCaught);
  }

  function renderAll() {
    renderCounters();
    renderRank();
    renderBuffs();
    renderBuildings();
    renderUpgrades();
    renderShowcase();
    renderAchievements();
    renderPrestige();
  }

  /* ------------------------------------------------------------------------
     Teletipo de noticias satíricas
     ------------------------------------------------------------------------ */
  function showNextNews() {
    dom.tickerText.classList.add('is-switching');
    setTimeout(function () {
      newsIndex = (newsIndex + 1) % CFG.NEWS_HEADLINES.length;
      dom.tickerText.textContent = CFG.NEWS_HEADLINES[newsIndex];
      dom.tickerText.classList.remove('is-switching');
    }, 180);
  }

  /* ------------------------------------------------------------------------
     Eventos de Interacción
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Fallback del Gran Emblema Central
    dom.emblemImg.addEventListener('error', function () {
      dom.emblemImg.classList.add('hidden');
      dom.emblemFallback.classList.remove('hidden');
    });

    // Clic principal (<50ms feedback multisensorial)
    dom.emblemBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var rect = dom.emblemBtn.getBoundingClientRect();
      var x = e.clientX || rect.left + rect.width / 2;
      var y = e.clientY || rect.top + rect.height / 2;

      var gain = ENG.handleClick();
      var nuclear = ENG.isNuclearActive();
      AUDIO.playClick(nuclear);

      // Reiniciar animación de rebote elástico al instante
      dom.emblemBtn.classList.remove('is-bouncing');
      void dom.emblemBtn.offsetWidth;
      dom.emblemBtn.classList.add('is-bouncing');

      spawnParticles(x, y, nuclear ? 18 : 8, nuclear);
      spawnFloatingText(x, y, '+' + ENG.formatMoney(gain), nuclear ? 'is-nuclear' : '');

      // 18% de probabilidad de soltar un grito satírico
      if (Math.random() < 0.18) {
        var joke = CFG.CLICK_JOKES[Math.floor(Math.random() * CFG.CLICK_JOKES.length)];
        spawnFloatingText(x, y - 24, joke, 'is-joke');
      }

      renderCounters();
    });

    // Pestañas columna central
    var tabs = document.querySelectorAll('.center-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var target = this.dataset.tab;
        for (var j = 0; j < tabs.length; j++) {
          var isActive = tabs[j] === this;
          tabs[j].classList.toggle('active', isActive);
          tabs[j].setAttribute('aria-selected', String(isActive));
        }
        var panels = document.querySelectorAll('.tab-panel');
        for (var p = 0; p < panels.length; p++) {
          panels[p].classList.toggle('active', panels[p].id === 'tab-' + target);
        }
        if (target === 'gallery' && dom.galleryGrid.children.length === 0) {
          buildGalleryDom(currentGalleryRange);
        }
      });
    }

    // Filtros de la Galería 100
    var galBtns = document.querySelectorAll('.gal-filter');
    for (var g = 0; g < galBtns.length; g++) {
      galBtns[g].addEventListener('click', function () {
        currentGalleryRange = this.dataset.range;
        for (var k = 0; k < galBtns.length; k++) {
          galBtns[k].classList.toggle('active', galBtns[k] === this);
        }
        buildGalleryDom(currentGalleryRange);
      });
    }

    // Selector x1 / x10 / x100 / MAX
    var qtyBtns = document.querySelectorAll('.qty-btn');
    for (var q = 0; q < qtyBtns.length; q++) {
      qtyBtns[q].addEventListener('click', function () {
        ENG.setBuyMode(this.dataset.qty);
        for (var k = 0; k < qtyBtns.length; k++) {
          qtyBtns[k].classList.toggle('active', qtyBtns[k] === this);
        }
        renderBuildings();
      });
    }

    // Prestigio
    dom.btnPrestige.addEventListener('click', function () {
      var pending = ENG.getPendingCharisma();
      if (pending <= 0) return;
      var gained = ENG.doPrestige();
      if (gained > 0) {
        AUDIO.playPrestige();
        lastUpgradeSig = '';
        lastShowcaseSig = '';
        spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 55, true);
        showToast(
          'Amnistía General Declarada',
          'Has ganado +' + ENG.formatCount(gained) + ' Puntos de Carisma Eterno.',
          'Prestigio',
          100
        );
        renderAll();
      }
    });

    // Audio toggle
    function syncAudioLabel() {
      var on = AUDIO.isEnabled();
      dom.btnAudio.textContent = on ? 'Audio: ON' : 'Audio: OFF';
      dom.btnAudio.setAttribute('aria-pressed', String(on));
    }
    syncAudioLabel();
    dom.btnAudio.addEventListener('click', function () {
      AUDIO.toggle();
      syncAudioLabel();
    });

    // Noticias
    dom.btnNextNews.addEventListener('click', showNextNews);

    // Guardado rápido
    dom.btnQuickSave.addEventListener('click', function () {
      if (ENG.saveGame(false)) {
        showToast('Partida guardada', 'Tu imperio está a salvo en este navegador.', 'Guardado');
      }
    });

    // Modal Exportar / Importar Base64
    dom.btnSaveModal.addEventListener('click', function () {
      dom.saveFeedback.textContent = '';
      dom.saveCodeBox.value = ENG.exportBase64();
      dom.saveModal.classList.remove('hidden');
    });
    dom.btnCloseSaveModal.addEventListener('click', function () {
      dom.saveModal.classList.add('hidden');
    });
    dom.btnExportSave.addEventListener('click', function () {
      dom.saveCodeBox.value = ENG.exportBase64();
      dom.saveFeedback.classList.remove('is-error');
      dom.saveFeedback.textContent = 'Código Base64 generado.';
    });
    dom.btnCopySave.addEventListener('click', function () {
      if (!dom.saveCodeBox.value) dom.saveCodeBox.value = ENG.exportBase64();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(dom.saveCodeBox.value).then(function () {
          dom.saveFeedback.classList.remove('is-error');
          dom.saveFeedback.textContent = 'Copiado al portapapeles.';
        }).catch(function () {
          dom.saveCodeBox.select();
          dom.saveFeedback.textContent = 'Selecciona y copia el texto.';
        });
      } else {
        dom.saveCodeBox.select();
      }
    });
    dom.btnImportSave.addEventListener('click', function () {
      var ok = ENG.importBase64(dom.saveCodeBox.value);
      if (ok) {
        lastUpgradeSig = '';
        lastShowcaseSig = '';
        currentRankLevel = 0;
        renderAll();
        dom.saveFeedback.classList.remove('is-error');
        dom.saveFeedback.textContent = 'Partida importada correctamente.';
        showToast('Partida cargada', 'Se restauró tu imperio desde Base64.', 'Importar');
      } else {
        dom.saveFeedback.classList.add('is-error');
        dom.saveFeedback.textContent = 'El código Base64 no es válido.';
      }
    });

    // Modal Offline
    function closeOffline() {
      dom.offlineModal.classList.add('hidden');
    }
    dom.btnCloseOffline.addEventListener('click', closeOffline);
    dom.btnClaimOffline.addEventListener('click', closeOffline);

    // Cerrar modales clicando fuera o con Escape
    dom.saveModal.addEventListener('click', function (e) {
      if (e.target === dom.saveModal) dom.saveModal.classList.add('hidden');
    });
    dom.offlineModal.addEventListener('click', function (e) {
      if (e.target === dom.offlineModal) closeOffline();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dom.saveModal.classList.add('hidden');
        closeOffline();
        dom.videoFrame.classList.remove('is-cinema');
      }
    });

    // Borrar partida (doble toque sin window.confirm)
    var resetArmed = false;
    var resetTimer = null;
    dom.btnResetHard.addEventListener('click', function () {
      if (!resetArmed) {
        resetArmed = true;
        dom.btnResetHard.textContent = 'Pulsa otra vez para confirmar';
        resetTimer = setTimeout(function () {
          resetArmed = false;
          dom.btnResetHard.textContent = 'Borrar partida';
        }, 4000);
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false;
      dom.btnResetHard.textContent = 'Borrar partida';
      ENG.hardReset();
      lastUpgradeSig = '';
      lastShowcaseSig = '';
      currentRankLevel = 0;
      renderAll();
      showToast('Partida reiniciada', 'Empezamos de cero con las urnas limpias.', 'Reinicio');
    });

    // Reproductor oficial F&D.mp4
    dom.video.addEventListener('error', function () {
      dom.videoFallback.classList.remove('hidden');
    });
    dom.video.addEventListener('loadeddata', function () {
      dom.videoFallback.classList.add('hidden');
    });
    dom.btnVideoMute.addEventListener('click', function () {
      dom.video.muted = !dom.video.muted;
      dom.btnVideoMute.textContent = dom.video.muted ? 'Activar sonido' : 'Silenciar vídeo';
    });
    dom.btnVideoCinema.addEventListener('click', function () {
      var active = dom.videoFrame.classList.toggle('is-cinema');
      dom.btnVideoCinema.textContent = active ? 'Salir de cine' : 'Modo cine';
    });
    dom.videoLocalInput.addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var url = URL.createObjectURL(file);
      dom.video.src = url;
      dom.videoFallback.classList.add('hidden');
      dom.video.play().catch(function () {});
    });

    // Eventos del motor
    ENG.on('achievement', function (a) {
      AUDIO.playAchievement();
      showToast(a.name, a.desc + ' (+2% producción global)', 'Logro desbloqueado', a.img);
      renderAchievements();
    });
    ENG.on('milestone', function (info) {
      showToast(
        info.building.name + ' x' + info.count,
        '¡Producción de este edificio duplicada!',
        'Hito alcanzado',
        info.building.img
      );
    });
    ENG.on('save', function (info) {
      var hh = String(info.time.getHours()).padStart(2, '0');
      var mm = String(info.time.getMinutes()).padStart(2, '0');
      dom.autosaveStatus.textContent = 'Guardado ' + hh + ':' + mm;
    });
  }

  /* ------------------------------------------------------------------------
     Bucle principal (requestAnimationFrame)
     ------------------------------------------------------------------------ */
  function loop(now) {
    var dt = Math.min(0.25, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    ENG.tick(dt);
    drawParticles();

    uiRefreshTimer += dt;
    if (uiRefreshTimer >= 0.1) {
      uiRefreshTimer = 0;
      renderCounters();
      renderRank();
      renderBuffs();
      renderBuildings();
      renderUpgrades();
      renderShowcase();
      renderPrestige();
    }

    saveTimer += dt;
    if (saveTimer >= 10) {
      saveTimer = 0;
      ENG.saveGame(false);
    }

    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     Arranque
     ------------------------------------------------------------------------ */
  function init() {
    cacheDom();
    setupCanvas();

    // Imagen hero del panel de Prestigio (imagen 100 con fallback al emblema)
    dom.prestigeImgSlot.appendChild(
      CFG.createSmartImage(100, 'Amnistía General', {
        eager: true,
        customFallbackSrc: 'assets/img/favicon.png'
      })
    );

    buildBuildingsDom();
    buildAchievementsDom();

    // Primer titular satírico y rotación cada 9s
    dom.tickerText.textContent = CFG.NEWS_HEADLINES[newsIndex];
    setInterval(showNextNews, 9000);

    // Cargar partida guardada + modal offline si aplica
    var offline = ENG.loadGame();
    bindEvents();
    renderAll();

    if (offline) {
      dom.offlineTimeAway.textContent = ENG.formatDuration(offline.elapsedSec);
      dom.offlineEarned.textContent = '+' + ENG.formatMoney(offline.earned);
      dom.offlineModal.classList.remove('hidden');
    }

    // Programar primer Sobre B Dorado (entre 45 y 80s)
    scheduleNextGoldenEnvelope();

    // Iniciar bucle
    lastFrameTime = performance.now();
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
