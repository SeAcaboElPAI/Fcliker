/* ==========================================================================
   FCLIKER — Motor Matemático y Estado (src/js/engine.js)
   - Integración con break_infinity.js (1e308+) + respaldo BigNum autónomo
   - Curvas exponenciales (Base * 1.15^n) y duplicadores en 10/25/50/100/200/500
   - Autoguardado localStorage, Export/Import Base64 y progreso offline
   ========================================================================== */

window.FCLIKER_ENGINE = (function () {
  'use strict';

  var CFG = window.FCLIKER_CONFIG;
  var SAVE_KEY = 'fcliker_save_v1';
  var HAS_BREAK_INF = typeof window.Decimal === 'function';

  /* ------------------------------------------------------------------------
     Adaptador numérico infinito (usa break_infinity.js cuando está cargado,
     y un respaldo BigNum mantissa*10^exp cuando no hay acceso al CDN).
     ------------------------------------------------------------------------ */
  function FallbackNum(val) {
    if (val instanceof FallbackNum) {
      this.m = val.m;
      this.e = val.e;
      return;
    }
    if (typeof val === 'string') {
      var parsed = parseSci(val);
      this.m = parsed.m;
      this.e = parsed.e;
      this.norm();
      return;
    }
    if (typeof val === 'number' && isFinite(val) && val !== 0) {
      var exp = Math.floor(Math.log10(Math.abs(val)));
      this.m = val / Math.pow(10, exp);
      this.e = exp;
      this.norm();
      return;
    }
    this.m = 0;
    this.e = 0;
  }

  function parseSci(str) {
    var s = String(str).trim().toLowerCase();
    if (!s || s === '0' || s === 'nan') return { m: 0, e: 0 };
    var parts = s.split('e');
    if (parts.length === 2) {
      var m = parseFloat(parts[0]) || 0;
      var e = parseFloat(parts[1]) || 0;
      return { m: m, e: e };
    }
    var n = parseFloat(s);
    if (!isFinite(n) || n === 0) return { m: 0, e: 0 };
    var e2 = Math.floor(Math.log10(Math.abs(n)));
    return { m: n / Math.pow(10, e2), e: e2 };
  }

  FallbackNum.prototype.norm = function () {
    if (this.m === 0 || !isFinite(this.m)) {
      this.m = 0;
      this.e = 0;
      return this;
    }
    var expShift = Math.floor(Math.log10(Math.abs(this.m)));
    if (expShift !== 0) {
      this.m /= Math.pow(10, expShift);
      this.e += expShift;
    }
    return this;
  };
  FallbackNum.prototype.add = function (o) {
    var b = o instanceof FallbackNum ? o : new FallbackNum(o);
    if (this.m === 0) return new FallbackNum(b);
    if (b.m === 0) return new FallbackNum(this);
    var diff = this.e - b.e;
    if (diff > 15) return new FallbackNum(this);
    if (diff < -15) return new FallbackNum(b);
    var res = new FallbackNum(0);
    if (diff >= 0) {
      res.m = this.m + b.m * Math.pow(10, -diff);
      res.e = this.e;
    } else {
      res.m = b.m + this.m * Math.pow(10, diff);
      res.e = b.e;
    }
    return res.norm();
  };
  FallbackNum.prototype.sub = function (o) {
    var b = o instanceof FallbackNum ? o : new FallbackNum(o);
    var neg = new FallbackNum(0);
    neg.m = -b.m;
    neg.e = b.e;
    return this.add(neg);
  };
  FallbackNum.prototype.mul = function (o) {
    var b = o instanceof FallbackNum ? o : new FallbackNum(o);
    var res = new FallbackNum(0);
    res.m = this.m * b.m;
    res.e = this.e + b.e;
    return res.norm();
  };
  FallbackNum.prototype.div = function (o) {
    var b = o instanceof FallbackNum ? o : new FallbackNum(o);
    if (b.m === 0) return new FallbackNum(0);
    var res = new FallbackNum(0);
    res.m = this.m / b.m;
    res.e = this.e - b.e;
    return res.norm();
  };
  FallbackNum.prototype.pow = function (p) {
    if (this.m === 0) return new FallbackNum(0);
    var log10 = (Math.log10(Math.abs(this.m)) + this.e) * p;
    var e = Math.floor(log10);
    var m = Math.pow(10, log10 - e);
    var res = new FallbackNum(0);
    res.m = m;
    res.e = e;
    return res.norm();
  };
  FallbackNum.prototype.gte = function (o) {
    return this.cmp(o) >= 0;
  };
  FallbackNum.prototype.gt = function (o) {
    return this.cmp(o) > 0;
  };
  FallbackNum.prototype.lt = function (o) {
    return this.cmp(o) < 0;
  };
  FallbackNum.prototype.cmp = function (o) {
    var b = o instanceof FallbackNum ? o : new FallbackNum(o);
    if (this.m === 0 && b.m === 0) return 0;
    if (this.m >= 0 && b.m < 0) return 1;
    if (this.m < 0 && b.m >= 0) return -1;
    var sign = this.m >= 0 ? 1 : -1;
    if (this.e !== b.e) return this.e > b.e ? sign : -sign;
    if (this.m === b.m) return 0;
    return this.m > b.m ? 1 : -1;
  };
  FallbackNum.prototype.toNumber = function () {
    if (this.m === 0) return 0;
    if (this.e > 307) return Infinity;
    return this.m * Math.pow(10, this.e);
  };
  FallbackNum.prototype.log10 = function () {
    if (this.m <= 0) return 0;
    return Math.log10(this.m) + this.e;
  };
  FallbackNum.prototype.toString = function () {
    if (this.m === 0) return '0';
    return this.m.toPrecision(12) + 'e' + this.e;
  };

  function D(val) {
    if (HAS_BREAK_INF) {
      try {
        return new window.Decimal(val || 0);
      } catch (e) {
        return new window.Decimal(0);
      }
    }
    return new FallbackNum(val || 0);
  }

  function dLog10(d) {
    if (HAS_BREAK_INF) {
      return d.lte(0) ? 0 : d.log10();
    }
    return d.log10();
  }

  function dPow10(exp) {
    if (HAS_BREAK_INF) {
      return window.Decimal.pow10(exp);
    }
    var r = new FallbackNum(0);
    var e = Math.floor(exp);
    r.m = Math.pow(10, exp - e);
    r.e = e;
    return r.norm();
  }

  /* ------------------------------------------------------------------------
     Formateo legible de cifras hasta 1e308+
     ------------------------------------------------------------------------ */
  var SUFFIXES = [
    '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
    'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'
  ];

  function formatMoney(dVal, withSign) {
    var d = dVal && typeof dVal.toNumber === 'function' ? dVal : D(dVal);
    var prefix = withSign === false ? '' : '$';
    if (d.lt(0)) return '-' + prefix + formatMoney(d.mul(-1), false);
    if (d.lt(1000)) {
      var n = d.toNumber();
      if (n < 10 && Math.abs(n - Math.round(n)) > 0.05) {
        return prefix + n.toFixed(1);
      }
      return prefix + Math.floor(n).toLocaleString('en-US');
    }
    var exp = Math.floor(dLog10(d));
    var tier = Math.floor(exp / 3);
    if (tier < SUFFIXES.length) {
      var scaled = d.div(dPow10(tier * 3)).toNumber();
      return prefix + scaled.toFixed(scaled >= 100 ? 1 : 2) + SUFFIXES[tier];
    }
    var mant = d.div(dPow10(exp)).toNumber();
    return prefix + mant.toFixed(2) + 'e' + exp;
  }

  function formatCount(n) {
    var v = Math.floor(n || 0);
    if (v < 10000) return v.toLocaleString('en-US');
    return formatMoney(D(v), false);
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.floor(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var rem = s % 60;
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + rem + 's';
    return rem + 's';
  }

  /* ------------------------------------------------------------------------
     Estado inicial del juego
     ------------------------------------------------------------------------ */
  function createDefaultState() {
    var buildings = {};
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      buildings[CFG.BUILDINGS[i].id] = 0;
    }
    return {
      money: D(0),
      totalMoney: D(0),
      runMoney: D(0),
      clicks: 0,
      envelopesCaught: 0,
      resets: 0,
      charisma: 0,
      playTimeSec: 0,
      buildings: buildings,
      upgrades: {},
      achievements: {},
      lastSaveTime: Date.now()
    };
  }

  var state = createDefaultState();
  var buyMode = '1'; // '1' | '10' | '100' | 'max'
  var activeBuffs = []; // { id, name, type, mult, remaining, total }
  var recentClickTimestamps = [];
  var listeners = {
    achievement: [],
    milestone: [],
    save: []
  };

  function emit(event, payload) {
    var list = listeners[event] || [];
    for (var i = 0; i < list.length; i++) {
      try {
        list[i](payload);
      } catch (e) {}
    }
  }

  function on(event, cb) {
    if (listeners[event]) listeners[event].push(cb);
  }

  /* ------------------------------------------------------------------------
     Cálculos de producción, clics, hitos y costes exponenciales
     ------------------------------------------------------------------------ */
  function getMilestoneMultiplier(count) {
    var mult = 1;
    for (var i = 0; i < CFG.MILESTONES.length; i++) {
      if (count >= CFG.MILESTONES[i]) mult *= 2;
    }
    return mult;
  }

  function getBuildingUnitCps(bCfg) {
    var count = state.buildings[bCfg.id] || 0;
    var mult = D(getMilestoneMultiplier(count));

    for (var i = 0; i < CFG.UPGRADES.length; i++) {
      var u = CFG.UPGRADES[i];
      if (u.type === 'building' && u.target === bCfg.id && state.upgrades[u.id]) {
        mult = mult.mul(u.mult);
      }
    }
    return D(bCfg.baseCps).mul(mult);
  }

  function getAchievementCount() {
    return Object.keys(state.achievements).length;
  }

  function getTotalBuildings() {
    var sum = 0;
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      sum += state.buildings[CFG.BUILDINGS[i].id] || 0;
    }
    return sum;
  }

  function getUpgradeCount() {
    return Object.keys(state.upgrades).length;
  }

  function getPrestigeMultiplier() {
    return 1 + state.charisma * 0.15;
  }

  function getGlobalMultiplier() {
    var mult = D(getPrestigeMultiplier());
    // +2% por cada logro desbloqueado
    mult = mult.mul(1 + getAchievementCount() * 0.02);

    // Mejoras globales
    for (var i = 0; i < CFG.UPGRADES.length; i++) {
      var u = CFG.UPGRADES[i];
      if (u.type === 'global' && state.upgrades[u.id]) {
        mult = mult.mul(u.mult);
      }
    }

    // Buffs de Sobre B Dorado
    for (var j = 0; j < activeBuffs.length; j++) {
      if (activeBuffs[j].type === 'cpsMult') {
        mult = mult.mul(activeBuffs[j].mult);
      }
    }
    return mult;
  }

  function getCps() {
    var base = D(0);
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      var b = CFG.BUILDINGS[i];
      var count = state.buildings[b.id] || 0;
      if (count > 0) {
        base = base.add(getBuildingUnitCps(b).mul(count));
      }
    }
    return base.mul(getGlobalMultiplier());
  }

  function getComboMultiplier() {
    var now = performance.now();
    while (recentClickTimestamps.length && now - recentClickTimestamps[0] > 2000) {
      recentClickTimestamps.shift();
    }
    var cpsClicks = recentClickTimestamps.length / 2;
    return Math.min(2.5, 1 + Math.max(0, cpsClicks - 2) * 0.15);
  }

  function isNuclearActive() {
    for (var i = 0; i < activeBuffs.length; i++) {
      if (activeBuffs[i].type === 'clickMult') return true;
    }
    return false;
  }

  function getClickPower(includeCombo) {
    var base = D(1);
    var cpsPct = 0;

    for (var i = 0; i < CFG.UPGRADES.length; i++) {
      var u = CFG.UPGRADES[i];
      if (!state.upgrades[u.id]) continue;
      if (u.type === 'click') base = base.mul(u.mult);
      if (u.type === 'cpcPct') cpsPct += u.pct;
    }

    var value = base.mul(getPrestigeMultiplier());
    if (cpsPct > 0) {
      value = value.add(getCps().mul(cpsPct));
    }

    if (includeCombo !== false) {
      value = value.mul(getComboMultiplier());
    }

    for (var j = 0; j < activeBuffs.length; j++) {
      if (activeBuffs[j].type === 'clickMult') {
        value = value.mul(activeBuffs[j].mult);
      }
    }
    return value;
  }

  /* Coste geométrico exacto para comprar n unidades desde owned */
  function getBulkCost(bCfg, owned, qty) {
    if (qty <= 0) return D(0);
    var r = CFG.COST_GROWTH;
    var first = D(bCfg.baseCost).mul(D(r).pow(owned));
    if (qty === 1) return first;
    var series = D(r).pow(qty).sub(1).div(r - 1);
    return first.mul(series);
  }

  function getMaxAffordable(bCfg, owned) {
    var r = CFG.COST_GROWTH;
    var first = D(bCfg.baseCost).mul(D(r).pow(owned));
    if (state.money.lt(first)) return 0;

    // Resolver n desde fórmula geométrica cerrando con logaritmo
    var term = state.money.mul(r - 1).div(first).add(1);
    var n = Math.floor(dLog10(term) / Math.log10(r));
    n = Math.max(1, Math.min(n, 5000));

    while (n > 0 && getBulkCost(bCfg, owned, n).gt(state.money)) {
      n -= 1;
    }
    while (getBulkCost(bCfg, owned, n + 1).lte(state.money) && n < 5000) {
      n += 1;
    }
    return n;
  }

  function getPurchasePlan(bCfg) {
    var owned = state.buildings[bCfg.id] || 0;
    var qty = 1;
    if (buyMode === '10') qty = 10;
    else if (buyMode === '100') qty = 100;
    else if (buyMode === 'max') {
      qty = getMaxAffordable(bCfg, owned);
      if (qty === 0) {
        return { qty: 1, cost: getBulkCost(bCfg, owned, 1), canAfford: false, isMaxFallback: true };
      }
    }
    var cost = getBulkCost(bCfg, owned, qty);
    return { qty: qty, cost: cost, canAfford: state.money.gte(cost), isMaxFallback: false };
  }

  /* ------------------------------------------------------------------------
     Acciones del jugador
     ------------------------------------------------------------------------ */
  function handleClick() {
    recentClickTimestamps.push(performance.now());
    var gain = getClickPower(true);
    addMoney(gain);
    state.clicks += 1;
    checkAchievements();
    return gain;
  }

  function addMoney(amount) {
    state.money = state.money.add(amount);
    state.totalMoney = state.totalMoney.add(amount);
    state.runMoney = state.runMoney.add(amount);
  }

  function buyBuilding(id) {
    var bCfg = null;
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      if (CFG.BUILDINGS[i].id === id) {
        bCfg = CFG.BUILDINGS[i];
        break;
      }
    }
    if (!bCfg) return false;
    var plan = getPurchasePlan(bCfg);
    if (!plan.canAfford || plan.qty <= 0) return false;

    var prevOwned = state.buildings[id] || 0;
    state.money = state.money.sub(plan.cost);
    state.buildings[id] = prevOwned + plan.qty;

    // Avisar si cruzó un hito duplicador (10, 25, 50, 100, 200, 500)
    for (var m = 0; m < CFG.MILESTONES.length; m++) {
      var target = CFG.MILESTONES[m];
      if (prevOwned < target && state.buildings[id] >= target) {
        emit('milestone', { building: bCfg, count: target });
      }
    }

    checkAchievements();
    return true;
  }

  function isUpgradeUnlocked(u) {
    if (state.upgrades[u.id]) return false;
    var r = u.req;
    if (!r) return true;
    if (r.type === 'clicks') return state.clicks >= r.val;
    if (r.type === 'total') return state.totalMoney.gte(r.val);
    if (r.type === 'building') return (state.buildings[r.id] || 0) >= r.count;
    return true;
  }

  function getAvailableUpgrades() {
    var list = [];
    for (var i = 0; i < CFG.UPGRADES.length; i++) {
      var u = CFG.UPGRADES[i];
      if (isUpgradeUnlocked(u)) list.push(u);
    }
    list.sort(function (a, b) { return a.cost - b.cost; });
    return list;
  }

  function buyUpgrade(id) {
    var u = null;
    for (var i = 0; i < CFG.UPGRADES.length; i++) {
      if (CFG.UPGRADES[i].id === id) {
        u = CFG.UPGRADES[i];
        break;
      }
    }
    if (!u || state.upgrades[id]) return false;
    var cost = D(u.cost);
    if (state.money.lt(cost)) return false;

    state.money = state.money.sub(cost);
    state.upgrades[id] = true;
    checkAchievements();
    return true;
  }

  function triggerGoldenEvent(ev) {
    state.envelopesCaught += 1;
    var resultText = ev.desc;

    if (ev.type === 'instant') {
      var cpsGain = getCps().mul(ev.secondsOfCps || 600);
      var floorGain = getClickPower(false).mul(120);
      var reward = cpsGain.gt(floorGain) ? cpsGain : floorGain;
      addMoney(reward);
      resultText = '+' + formatMoney(reward) + ' ingresados en tu cuenta suiza.';
    } else {
      // Renovar o apilar buff
      var existing = null;
      for (var i = 0; i < activeBuffs.length; i++) {
        if (activeBuffs[i].id === ev.id) {
          existing = activeBuffs[i];
          break;
        }
      }
      if (existing) {
        existing.remaining = Math.max(existing.remaining, ev.duration) + ev.duration * 0.5;
        existing.total = existing.remaining;
      } else {
        activeBuffs.push({
          id: ev.id,
          name: ev.name,
          type: ev.type,
          mult: ev.mult,
          remaining: ev.duration,
          total: ev.duration
        });
      }
    }

    checkAchievements();
    return resultText;
  }

  /* ------------------------------------------------------------------------
     Rangos políticos y Prestigio
     ------------------------------------------------------------------------ */
  function getCurrentRank() {
    var current = CFG.RANKS[0];
    for (var i = 0; i < CFG.RANKS.length; i++) {
      if (state.totalMoney.gte(CFG.RANKS[i].req)) {
        current = CFG.RANKS[i];
      }
    }
    return current;
  }

  function getTotalCharismaFromMoney(dMoney) {
    if (dMoney.lt(CFG.PRESTIGE_BASE)) return 0;
    var logRatio = dLog10(dMoney) - Math.log10(CFG.PRESTIGE_BASE);
    return Math.floor(Math.pow(10, logRatio / 3));
  }

  function getPendingCharisma() {
    var potential = getTotalCharismaFromMoney(state.totalMoney);
    return Math.max(0, potential - state.charisma);
  }

  function getPrestigeProgress() {
    var currentPotential = getTotalCharismaFromMoney(state.totalMoney);
    var targetCharisma = Math.max(state.charisma, currentPotential) + 1;
    var nextReqExp = Math.log10(CFG.PRESTIGE_BASE) + Math.log10(targetCharisma) * 3;
    var nextReq = dPow10(nextReqExp);

    var prevExp = targetCharisma <= 1
      ? 0
      : Math.log10(CFG.PRESTIGE_BASE) + Math.log10(targetCharisma - 1) * 3;
    var curExp = dLog10(state.totalMoney);
    var pct = nextReqExp > prevExp ? ((curExp - prevExp) / (nextReqExp - prevExp)) * 100 : 0;
    return {
      pct: Math.max(0, Math.min(100, pct)),
      nextReq: nextReq
    };
  }

  function doPrestige() {
    var pending = getPendingCharisma();
    if (pending <= 0) return 0;

    state.charisma += pending;
    state.resets += 1;
    state.money = D(0);
    state.runMoney = D(0);
    state.upgrades = {};
    for (var i = 0; i < CFG.BUILDINGS.length; i++) {
      state.buildings[CFG.BUILDINGS[i].id] = 0;
    }
    activeBuffs = [];

    checkAchievements();
    saveGame(true);
    return pending;
  }

  /* ------------------------------------------------------------------------
     Verificación de los 30 Logros
     ------------------------------------------------------------------------ */
  function checkAchievements() {
    var cps = getCps();
    var totalBuildings = getTotalBuildings();
    var upgradeCount = getUpgradeCount();

    for (var i = 0; i < CFG.ACHIEVEMENTS.length; i++) {
      var a = CFG.ACHIEVEMENTS[i];
      if (state.achievements[a.id]) continue;
      var c = a.cond;
      var met = false;

      if (c.type === 'clicks') met = state.clicks >= c.val;
      else if (c.type === 'total') met = state.totalMoney.gte(c.val);
      else if (c.type === 'cps') met = cps.gte(c.val);
      else if (c.type === 'building') met = (state.buildings[c.id] || 0) >= c.count;
      else if (c.type === 'envelopes') met = state.envelopesCaught >= c.val;
      else if (c.type === 'upgrades') met = upgradeCount >= c.val;
      else if (c.type === 'resets') met = state.resets >= c.val;
      else if (c.type === 'totalBuildings') met = totalBuildings >= c.val;

      if (met) {
        state.achievements[a.id] = true;
        emit('achievement', a);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Tick de simulación
     ------------------------------------------------------------------------ */
  function tick(dtSec) {
    if (dtSec <= 0) return;
    state.playTimeSec += dtSec;

    for (var i = activeBuffs.length - 1; i >= 0; i--) {
      activeBuffs[i].remaining -= dtSec;
      if (activeBuffs[i].remaining <= 0) {
        activeBuffs.splice(i, 1);
      }
    }

    var gain = getCps().mul(dtSec);
    if (gain.gt(0)) {
      addMoney(gain);
    }
  }

  /* ------------------------------------------------------------------------
     Serialización, Autoguardado, Base64 y Progreso Offline
     ------------------------------------------------------------------------ */
  function serialize() {
    state.lastSaveTime = Date.now();
    return {
      v: 1,
      money: state.money.toString(),
      totalMoney: state.totalMoney.toString(),
      runMoney: state.runMoney.toString(),
      clicks: state.clicks,
      envelopesCaught: state.envelopesCaught,
      resets: state.resets,
      charisma: state.charisma,
      playTimeSec: state.playTimeSec,
      buildings: state.buildings,
      upgrades: state.upgrades,
      achievements: state.achievements,
      lastSaveTime: state.lastSaveTime
    };
  }

  function applySerialized(data) {
    if (!data || typeof data !== 'object') return false;
    var fresh = createDefaultState();
    fresh.money = D(data.money || 0);
    fresh.totalMoney = D(data.totalMoney || 0);
    fresh.runMoney = D(data.runMoney || 0);
    fresh.clicks = Number(data.clicks) || 0;
    fresh.envelopesCaught = Number(data.envelopesCaught) || 0;
    fresh.resets = Number(data.resets) || 0;
    fresh.charisma = Number(data.charisma) || 0;
    fresh.playTimeSec = Number(data.playTimeSec) || 0;
    fresh.lastSaveTime = Number(data.lastSaveTime) || Date.now();

    if (data.buildings && typeof data.buildings === 'object') {
      for (var i = 0; i < CFG.BUILDINGS.length; i++) {
        var bid = CFG.BUILDINGS[i].id;
        fresh.buildings[bid] = Math.max(0, Math.floor(Number(data.buildings[bid]) || 0));
      }
    }
    if (data.upgrades && typeof data.upgrades === 'object') {
      fresh.upgrades = Object.assign({}, data.upgrades);
    }
    if (data.achievements && typeof data.achievements === 'object') {
      fresh.achievements = Object.assign({}, data.achievements);
    }
    state = fresh;
    return true;
  }

  function saveGame(silent) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(serialize()));
      if (!silent) emit('save', { time: new Date() });
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadGame() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!applySerialized(parsed)) return null;

      // Calcular progreso offline (50% eficiencia, máx 24h)
      var now = Date.now();
      var elapsedSec = Math.min(86400, Math.max(0, (now - state.lastSaveTime) / 1000));
      var cps = getCps();
      if (elapsedSec >= 15 && cps.gt(0)) {
        var earned = cps.mul(elapsedSec * 0.5);
        addMoney(earned);
        return { elapsedSec: elapsedSec, earned: earned };
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function exportBase64() {
    var json = JSON.stringify(serialize());
    return btoa(unescape(encodeURIComponent(json)));
  }

  function importBase64(code) {
    try {
      var trimmed = String(code || '').trim();
      if (!trimmed) return false;
      var json = decodeURIComponent(escape(atob(trimmed)));
      var data = JSON.parse(json);
      if (!applySerialized(data)) return false;
      saveGame(true);
      checkAchievements();
      return true;
    } catch (e) {
      return false;
    }
  }

  function hardReset() {
    state = createDefaultState();
    activeBuffs = [];
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {}
  }

  return {
    D: D,
    formatMoney: formatMoney,
    formatCount: formatCount,
    formatDuration: formatDuration,
    getState: function () { return state; },
    getBuyMode: function () { return buyMode; },
    setBuyMode: function (m) { buyMode = m; },
    getActiveBuffs: function () { return activeBuffs; },
    getBuildingUnitCps: getBuildingUnitCps,
    getCps: getCps,
    getClickPower: getClickPower,
    getComboMultiplier: getComboMultiplier,
    isNuclearActive: isNuclearActive,
    getPurchasePlan: getPurchasePlan,
    getAvailableUpgrades: getAvailableUpgrades,
    getAchievementCount: getAchievementCount,
    getTotalBuildings: getTotalBuildings,
    getUpgradeCount: getUpgradeCount,
    getPrestigeMultiplier: getPrestigeMultiplier,
    getPendingCharisma: getPendingCharisma,
    getPrestigeProgress: getPrestigeProgress,
    getCurrentRank: getCurrentRank,
    handleClick: handleClick,
    buyBuilding: buyBuilding,
    buyUpgrade: buyUpgrade,
    triggerGoldenEvent: triggerGoldenEvent,
    doPrestige: doPrestige,
    tick: tick,
    saveGame: saveGame,
    loadGame: loadGame,
    exportBase64: exportBase64,
    importBase64: importBase64,
    hardReset: hardReset,
    on: on
  };
})();
