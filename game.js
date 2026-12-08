(() => {
  // === 1. IMAGE PRELOADER DENGAN AUTO-FALLBACK ===
  const imageCache = {};
  function getLoadedImage(src, onReady = null) {
    if (!src) return null;
    if (!imageCache[src]) {
      const img = new Image();
      const entry = { img, loaded: false, error: false, callbacks: [] };
      if (onReady) entry.callbacks.push(onReady);
      img.onload = () => {
        entry.loaded = true;
        entry.callbacks.forEach(cb => cb(img));
        entry.callbacks = [];
      };
      img.onerror = () => {
        entry.error = true;
        entry.callbacks = [];
      };
      img.src = src;
      imageCache[src] = entry;
    } else if (imageCache[src].loaded && !imageCache[src].error) {
      if (onReady) onReady(imageCache[src].img);
    } else if (!imageCache[src].error && onReady) {
      imageCache[src].callbacks.push(onReady);
    }
    return imageCache[src].loaded && !imageCache[src].error ? imageCache[src].img : null;
  }

  function preloadMissionAssets(mission) {
    Object.values(mission.heroSprites).forEach(src => getLoadedImage(src));
    mission.maps.forEach(m => {
      getLoadedImage(m.bgImage);
      getLoadedImage(m.duelBgImage);
      Object.values(m.boss.sprites).forEach(src => getLoadedImage(src));
    });
  }

  // === 2. AUDIO SFX SEDERHANA (WEB AUDIO API) ===
  let soundEnabled = true;
  let audioCtx = null;
  function playTone(freq, duration = 0.14, type = "triangle", gainVal = 0.12) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  // === 3. STATE UTAMA ===
  const state = {
    mission: null,
    mapIndex: 0,
    heroHp: 100,
    heroMaxHp: 100,
    keys: {},
    mapState: null,
    duelState: null,
    animFrameId: null
  };

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  }

  // === 4. INISIALISASI BERANDA & KAMUS ===
  function renderMissionCards() {
    const grid = document.getElementById("mission-cards");
    const homeBg = document.getElementById("home-bg-layer");
    grid.innerHTML = "";

    getLoadedImage(MUFROQUEST_DATA.homeBackgrounds.default, img => {
      if (homeBg.classList.contains("theme-default")) {
        homeBg.style.backgroundImage = `url('${img.src}')`;
      }
    });

    MUFROQUEST_DATA.missions.forEach(m => {
      const card = document.createElement("div");
      card.className = "mission-card";
      card.innerHTML = `
        <div>
          <div class="mission-card-banner ${m.themeClass}">
            <span class="mission-hero-tag">Misi ${m.number} • ${m.heroName}</span>
            <span class="mission-emoji-art">${m.emoji}</span>
          </div>
          <h3 style="margin-top:12px;">${m.shortTitle}</h3>
          <p class="mission-story">${m.story}</p>
        </div>
        <div class="mission-stake">"${m.stake}"</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="mission-meta">
            <span>🗺️ 3 Peta Penuh</span>
            <span>📜 24 Mufradat Tematik</span>
          </div>
          <button class="btn-primary" data-mission="${m.id}">Mulai Misi ${m.heroName} ➔</button>
        </div>
      `;

      card.addEventListener("mouseenter", () => {
        homeBg.className = `home-bg-layer theme-${m.id}`;
        const customBg = getLoadedImage(MUFROQUEST_DATA.homeBackgrounds[m.id]);
        if (customBg) {
          homeBg.style.backgroundImage = `url('${customBg.src}')`;
        }
      });

      card.addEventListener("mouseleave", () => {
        homeBg.className = "home-bg-layer theme-default";
        const defBg = getLoadedImage(MUFROQUEST_DATA.homeBackgrounds.default);
        homeBg.style.backgroundImage = defBg ? `url('${defBg.src}')` : "";
      });

      card.querySelector("button").addEventListener("click", () => startMission(m.id));
      grid.appendChild(card);
    });
  }

  function renderDictionary(filterMission = "all", query = "") {
    const list = document.getElementById("dict-list");
    list.innerHTML = "";
    const q = query.trim().toLowerCase();

    MUFROQUEST_DATA.missions.forEach(m => {
      if (filterMission !== "all" && m.id !== filterMission) return;
      m.maps.forEach(mp => {
        mp.words.forEach(w => {
          if (q && !w.id.toLowerCase().includes(q) && !w.latin.toLowerCase().includes(q) && !w.ar.includes(q)) return;
          const item = document.createElement("div");
          item.className = "dict-item";
          item.innerHTML = `
            <div class="dict-item-top">
              <span class="dict-ar" dir="rtl">${w.ar}</span>
              <span class="dict-tag">${m.heroName} • P${mp.stageNum}</span>
            </div>
            <div style="font-size:0.82rem;color:#94a3b8;">${w.latin}</div>
            <div style="font-weight:700;color:#f8fafc;">${w.id}</div>
          `;
          list.appendChild(item);
        });
      });
    });
  }

  // === 5. ALUR MISI & NARASI ===
  function startMission(missionId) {
    playTone(520, 0.15);
    state.mission = MUFROQUEST_DATA.missions.find(m => m.id === missionId);
    state.mapIndex = 0;
    state.heroHp = 100;
    preloadMissionAssets(state.mission);
    openStageNarration();
  }

  function openStageNarration() {
    const mapData = state.mission.maps[state.mapIndex];
    document.getElementById("narration-badge").textContent = `MISI ${state.mission.number}: ${state.mission.heroName.toUpperCase()} • PETA ${mapData.stageNum} / 3`;
    document.getElementById("narration-title").textContent = mapData.name;
    document.getElementById("narration-text").textContent = mapData.narration;

    const preview = document.getElementById("narration-vocab-preview");
    preview.innerHTML = mapData.words.map(w => `
      <span class="vocab-chip"><span class="ar" dir="rtl">${w.ar}</span> <span>${w.id}</span></span>
    `).join("");

    showScreen("screen-narration");
  }

  // === 6. MODE EKSPLORASI PETA PENUH LAYAR ===
  function enterExplorationMap() {
    showScreen("screen-map");
    const canvas = document.getElementById("map-canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const mapData = state.mission.maps[state.mapIndex];
    const W = canvas.width;
    const H = canvas.height;

    const scrollSpots = [
      { x: 0.18, y: 0.34 }, { x: 0.34, y: 0.28 }, { x: 0.52, y: 0.32 }, { x: 0.70, y: 0.27 },
      { x: 0.22, y: 0.66 }, { x: 0.40, y: 0.72 }, { x: 0.58, y: 0.65 }, { x: 0.75, y: 0.70 }
    ];

    state.mapState = {
      mapData,
      player: { x: W * 0.1, y: H * 0.52, speed: 4.2, walkTick: 0, facing: 1 },
      bossPos: { x: W * 0.88, y: H * 0.5 },
      scrolls: mapData.words.map((word, idx) => ({
        word,
        x: W * scrollSpots[idx].x,
        y: H * scrollSpots[idx].y,
        collected: false,
        bob: idx * 0.8
      })),
      collectedCount: 0,
      toastTimer: 0
    };

    updateMapHud();
    if (state.animFrameId) cancelAnimationFrame(state.animFrameId);
    loopExploration();
  }

  function updateMapHud() {
    const ms = state.mapState;
    document.getElementById("hud-hero-name").textContent = state.mission.heroName.toUpperCase();
    document.getElementById("hud-hero-hp").textContent = state.heroHp;
    document.getElementById("hud-map-title").textContent = `Peta ${ms.mapData.stageNum}: ${ms.mapData.name}`;
    document.getElementById("hud-scroll-count").textContent = `${ms.collectedCount} / 8`;
    document.getElementById("hud-boss-status").textContent =
      ms.collectedCount >= 8
        ? `Semua mufradat terkumpul! Dekati ${ms.mapData.boss.name} & tekan Spasi!`
        : `Dekati gulungan bercahaya lalu tekan [Spasi] untuk mengambil.`;

    const bar = document.getElementById("map-collected-bar");
    bar.innerHTML = ms.scrolls.map((s, i) => `
      <div class="slot-item ${s.collected ? "filled" : ""}">
        ${s.collected ? `<span class="slot-ar" dir="rtl">${s.word.ar}</span><span>${s.word.id}</span>` : `<span>#${i + 1}</span>`}
      </div>
    `).join("");
  }

  function showMapToast(word) {
    const toast = document.getElementById("map-toast");
    toast.innerHTML = `
      <div style="font-size:0.78rem;color:#fde68a;font-weight:800;">MUFRADAT DIPELAJARI!</div>
      <div class="toast-ar" dir="rtl">${word.ar}</div>
      <div style="font-size:0.95rem;"><strong>${word.latin}</strong> — ${word.id}</div>
    `;
    toast.classList.remove("hidden");
    state.mapState.toastTimer = 150;
  }

  function handleMapSpaceAction() {
    const ms = state.mapState;
    if (!ms) return;

    for (const s of ms.scrolls) {
      if (!s.collected && Math.hypot(ms.player.x - s.x, ms.player.y - s.y) < 72) {
        s.collected = true;
        ms.collectedCount++;
        playTone(660, 0.16);
        showMapToast(s.word);
        updateMapHud();
        return;
      }
    }

    if (ms.collectedCount >= 8 && Math.hypot(ms.player.x - ms.bossPos.x, ms.player.y - ms.bossPos.y) < 105) {
      playTone(440, 0.22, "sawtooth");
      startDuel();
    }
  }

  function drawEnvironmentTheme(ctx, W, H, theme, isDuel = false) {
    const palettes = {
      forest: ["#064e3b", "#065f46", "#14532d"],
      canyon: ["#7c2d12", "#9a3412", "#431407"],
      spring: ["#0c4a6e", "#0369a1", "#164e63"],
      ruins_gate: ["#451a03", "#78350f", "#292524"],
      underground: ["#1e1b4b", "#312e81", "#0f172a"],
      hall: ["#4c1d95", "#5b21b6", "#1e1b4b"],
      cliff: ["#334155", "#475569", "#1e293b"],
      outpost: ["#3b0764", "#581c87", "#1e1b4b"],
      gorge: ["#7f1d1d", "#991b1b", "#27272a"]
    };
    const pal = palettes[theme] || palettes.forest;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal[0]);
    grad.addColorStop(0.55, pal[1]);
    grad.addColorStop(1, pal[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.48);
    ctx.lineTo(W * 0.2, H * 0.26);
    ctx.lineTo(W * 0.42, H * 0.42);
    ctx.lineTo(W * 0.68, H * 0.22);
    ctx.lineTo(W * 0.88, H * 0.38);
    ctx.lineTo(W, H * 0.28);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    if (!isDuel) {
      ctx.strokeStyle = "rgba(254, 243, 199, 0.22)";
      ctx.lineWidth = 46;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(W * 0.08, H * 0.52);
      ctx.bezierCurveTo(W * 0.32, H * 0.38, W * 0.62, H * 0.64, W * 0.88, H * 0.5);
      ctx.stroke();
    } else {
      const groundY = H * 0.56;
      const gGrad = ctx.createLinearGradient(0, groundY, 0, H);
      gGrad.addColorStop(0, "rgba(15, 23, 42, 0.72)");
      gGrad.addColorStop(1, "rgba(2, 6, 23, 0.95)");
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, groundY, W, H - groundY);

      ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();
    }
  }

  function getElementColor(missionId) {
    if (missionId === "tariq") return "#34d399";
    if (missionId === "nabil") return "#fbbf24";
    if (missionId === "rizal") return "#38bdf8";
    return "#f59e0b";
  }

  function drawEnergyShield(ctx, x, y, scale, facing, color, alpha = 0.85, cracked = false) {
    ctx.save();
    ctx.translate(x, y - 48 * scale);
    ctx.scale(facing * scale, scale);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    const rx = 56;
    const ry = 88;
    const shieldX = 28;

    const grad = ctx.createRadialGradient(shieldX, 0, 12, shieldX, 0, ry);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.05)");
    grad.addColorStop(0.75, color + "33");
    grad.addColorStop(1, color + "cc");

    ctx.fillStyle = grad;
    ctx.strokeStyle = cracked ? "#fca5a5" : "#e0f2fe";
    ctx.lineWidth = cracked ? 2.5 : 3.5;

    ctx.beginPath();
    ctx.ellipse(shieldX, 0, rx * 0.58, ry, 0, -Math.PI * 0.46, Math.PI * 0.46);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(shieldX, 0, rx * 0.55, ry * 0.96, 0, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.fill();

    // Garis runic/heksagonal tipis di perisai
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    [-36, 0, 36].forEach(yy => {
      ctx.beginPath();
      ctx.arc(shieldX - 4, yy, 11, -0.7, 0.7);
      ctx.stroke();
    });

    // Efek retak kalau perisai pecah / tembus
    if (cracked) {
      ctx.strokeStyle = "#fee2e2";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(shieldX + 24, -22);
      ctx.lineTo(shieldX + 10, -6);
      ctx.lineTo(shieldX + 20, 8);
      ctx.lineTo(shieldX + 5, 26);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSwordWaveProjectile(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.dir, 1);

    const pulse = 0.9 + Math.sin(p.phase * 14) * 0.12;
    ctx.scale(pulse, pulse);

    // Cahaya aura luar
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 18;

    // Ekor energi melengkung
    const trailGrad = ctx.createLinearGradient(-56, 0, 18, 0);
    trailGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    trailGrad.addColorStop(0.6, p.color + "88");
    trailGrad.addColorStop(1, "#ffffff");

    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-8, 0, 44, -0.85, 0.85);
    ctx.stroke();

    // Mata tebasan bulan sabit tajam di depan
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(4, 0, 46, -0.78, 0.78);
    ctx.stroke();

    // Percikan kecil di ujung tebasan
    ctx.fillStyle = "#ffffff";
    [[-0.65, 48], [0, 50], [0.65, 48]].forEach(([ang, rad]) => {
      const sx = 4 + Math.cos(ang) * rad * 0.35;
      const sy = Math.sin(ang) * rad;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawCharacterFigure(ctx, x, y, opts) {
    const {
      colors,
      spriteImg = null,
      facing = 1,
      scale = 1,
      bob = 0,
      isAttacking = false,
      isHit = false,
      isBoss = false,
      label = ""
    } = opts;

    ctx.save();
    ctx.translate(x, y + bob);

    // Bayangan pijakan
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 46 * scale, 28 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (spriteImg) {
      const ratio = spriteImg.naturalWidth && spriteImg.naturalHeight
        ? spriteImg.naturalWidth / spriteImg.naturalHeight
        : 0.75;
      const spriteH = (isBoss ? 195 : 165) * scale;
      const spriteW = spriteH * ratio;
      ctx.save();
      if (facing < 0) ctx.scale(-1, 1);
      if (isHit) ctx.filter = "brightness(1.8) sepia(0.6)";
      ctx.drawImage(spriteImg, -spriteW / 2, -spriteH + 48 * scale, spriteW, spriteH);
      ctx.restore();
    } else {
      ctx.save();
      ctx.scale(facing * scale, scale);

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, 18);
      ctx.lineTo(-14, 42);
      ctx.moveTo(8, 18);
      ctx.lineTo(15, 42);
      ctx.stroke();

      ctx.fillStyle = isHit ? "#fca5a5" : colors.robe;
      ctx.beginPath();
      ctx.roundRect(-18, -22, 36, 44, 10);
      ctx.fill();

      ctx.fillStyle = colors.scarf;
      ctx.fillRect(-18, -4, 36, 7);

      ctx.fillStyle = colors.skin;
      ctx.beginPath();
      ctx.arc(0, -38, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBoss ? colors.accent : colors.robe;
      ctx.beginPath();
      ctx.arc(0, -42, 16.5, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = isBoss ? "#ef4444" : "#0f172a";
      ctx.beginPath();
      ctx.arc(6, -38, 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(2, -43);
      ctx.lineTo(10, isAttacking ? -40 : -42);
      ctx.stroke();

      ctx.beginPath();
      if (isAttacking || isHit) {
        ctx.arc(6, -31, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.moveTo(3, -31);
        ctx.lineTo(9, -31);
        ctx.stroke();
      }

      const armAngle = isAttacking ? -0.45 : 0.25;
      ctx.save();
      ctx.translate(10, -10);
      ctx.rotate(armAngle);
      ctx.strokeStyle = colors.skin;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(22, 4);
      ctx.stroke();

      ctx.strokeStyle = colors.weapon;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(20, -18);
      ctx.lineTo(24, 24);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    if (label) {
      ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef3c7";
      ctx.fillText(label, 0, -125 * scale);
    }

    ctx.restore();
  }

  function loopExploration() {
    const ms = state.mapState;
    if (!ms) return;
    const canvas = document.getElementById("map-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    let dx = 0, dy = 0;
    if (state.keys["KeyW"] || state.keys["ArrowUp"]) dy -= 1;
    if (state.keys["KeyS"] || state.keys["ArrowDown"]) dy += 1;
    if (state.keys["KeyA"] || state.keys["ArrowLeft"]) dx -= 1;
    if (state.keys["KeyD"] || state.keys["ArrowRight"]) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      ms.player.x = Math.max(55, Math.min(W - 55, ms.player.x + (dx / len) * ms.player.speed));
      ms.player.y = Math.max(115, Math.min(H - 115, ms.player.y + (dy / len) * ms.player.speed));
      if (dx !== 0) ms.player.facing = dx > 0 ? 1 : -1;
      ms.player.walkTick += 0.22;
    }

    if (ms.toastTimer > 0) {
      ms.toastTimer--;
      if (ms.toastTimer === 0) document.getElementById("map-toast").classList.add("hidden");
    }

    const mapBgImg = getLoadedImage(ms.mapData.bgImage);
    if (mapBgImg) {
      ctx.drawImage(mapBgImg, 0, 0, W, H);
    } else {
      drawEnvironmentTheme(ctx, W, H, ms.mapData.theme, false);
    }

    ms.scrolls.forEach(s => {
      if (s.collected) return;
      s.bob += 0.05;
      const by = s.y + Math.sin(s.bob) * 5;
      const near = Math.hypot(ms.player.x - s.x, ms.player.y - s.y) < 72;

      ctx.save();
      ctx.fillStyle = near ? "rgba(251, 191, 36, 0.35)" : "rgba(251, 191, 36, 0.16)";
      ctx.beginPath();
      ctx.arc(s.x, by, near ? 34 : 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(s.x - 16, by - 12, 32, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = "700 18px 'Amiri', serif";
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.fillText(s.word.ar, s.x, by - 22);

      if (near) {
        ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#fde68a";
        ctx.fillText("[SPASI] Ambil", s.x, by + 34);
      }
      ctx.restore();
    });

    const nearBoss = Math.hypot(ms.player.x - ms.bossPos.x, ms.player.y - ms.bossPos.y) < 105;
    drawCharacterFigure(ctx, ms.bossPos.x, ms.bossPos.y, {
      colors: {
        robe: ms.mapData.boss.color,
        scarf: ms.mapData.boss.accent,
        skin: "#cbd5e1",
        weapon: ms.mapData.boss.accent
      },
      spriteImg: getLoadedImage(ms.mapData.boss.sprites.idle),
      facing: -1,
      scale: 1.25,
      bob: Math.sin(Date.now() * 0.004) * 3,
      isBoss: true,
      label: ms.collectedCount >= 8 ? `[SPASI] Lawan ${ms.mapData.boss.name}` : `🔒 ${ms.mapData.boss.name}`
    });

    if (nearBoss && ms.collectedCount < 8) {
      ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#fca5a5";
      ctx.textAlign = "center";
      ctx.fillText(`Kumpulkan ${8 - ms.collectedCount} mufradat lagi!`, ms.bossPos.x, ms.bossPos.y + 68);
    }

    drawCharacterFigure(ctx, ms.player.x, ms.player.y, {
      colors: state.mission.heroColors,
      spriteImg: getLoadedImage(state.mission.heroSprites.idle),
      facing: ms.player.facing,
      scale: 1.0,
      bob: Math.abs(Math.sin(ms.player.walkTick)) * -5
    });

    state.animFrameId = requestAnimationFrame(loopExploration);
  }

  // === 7. MODE DUEL 6 DETIK + JEDA PERSIAPAN + PROYEKTIL TEBASAN & PERISAI ===
  function startDuel() {
    if (state.animFrameId) cancelAnimationFrame(state.animFrameId);
    state.mapState = null;
    showScreen("screen-duel");

    const canvas = document.getElementById("duel-canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const mapData = state.mission.maps[state.mapIndex];
    const wordWeights = {};
    mapData.words.forEach(w => { wordWeights[w.ar] = 10; });

    state.duelState = {
      mapData,
      bossHp: mapData.boss.maxHp,
      bossMaxHp: mapData.boss.maxHp,
      phase: "attack",
      subState: "prep",
      timer: 2.6,
      questionDuration: 6.0,
      currentWord: null,
      lastWordAr: null,
      wordWeights,
      heroOffsetX: 0,
      bossOffsetX: 0,
      heroPose: "idle",
      bossPose: "idle",
      shakeTimer: 0,
      slashEffect: null,
      projectile: null,
      shield: null,
      floatingDamages: []
    };

    document.getElementById("duel-hero-name").textContent = state.mission.heroName.toUpperCase();
    document.getElementById("duel-boss-name").textContent = mapData.boss.name.toUpperCase();
    updateDuelHpBars();
    enterDuelPrepPhase();
    loopDuel();
  }

  function updateDuelHpBars() {
    const ds = state.duelState;
    document.getElementById("duel-hero-hp-text").textContent = `${state.heroHp} / ${state.heroMaxHp} HP`;
    document.getElementById("duel-hero-hp-fill").style.width = `${Math.max(0, (state.heroHp / state.heroMaxHp) * 100)}%`;

    document.getElementById("duel-boss-hp-text").textContent = `${ds.bossHp} / ${ds.bossMaxHp} HP`;
    document.getElementById("duel-boss-hp-fill").style.width = `${Math.max(0, (ds.bossHp / ds.bossMaxHp) * 100)}%`;
  }

  function enterDuelPrepPhase() {
    const ds = state.duelState;
    ds.subState = "prep";
    ds.timer = 2.6;
    ds.heroPose = "idle";
    ds.bossPose = "idle";
    ds.shield = ds.phase === "defend"
      ? { target: "hero", color: getElementColor(state.mission.id), timer: 999, cracked: false, blockedFlash: 0 }
      : null;

    document.getElementById("duel-quiz-panel").classList.add("hidden");
    document.getElementById("duel-status-banner").classList.add("hidden");
    document.getElementById("duel-timer-box").classList.add("hidden");

    const prep = document.getElementById("duel-prep-overlay");
    prep.classList.remove("hidden");

    if (ds.phase === "attack") {
      document.getElementById("duel-prep-badge").textContent = "GILIRAN MENYERANG";
      document.getElementById("duel-prep-title").textContent = `${state.mission.heroName.toUpperCase()} BERSIAP MENYERANG!`;
      document.getElementById("duel-prep-sub").textContent = "Jawab cepat dalam 6 detik untuk menembakkan tebasan energi!";
      document.getElementById("duel-hero-phase-badge").textContent = "⚔️ PENYERANG";
      document.getElementById("duel-boss-phase-badge").textContent = "🛡️ BERTAHAN";
    } else {
      document.getElementById("duel-prep-badge").textContent = "GILIRAN BERTAHAN";
      document.getElementById("duel-prep-title").textContent = `${ds.mapData.boss.name.toUpperCase()} BERSIAP MENERJANG!`;
      document.getElementById("duel-prep-sub").textContent = "Aktifkan tangkisan kilat agar perisai menahan serangan!";
      document.getElementById("duel-hero-phase-badge").textContent = "🛡️ BERTAHAN";
      document.getElementById("duel-boss-phase-badge").textContent = "⚔️ PENYERANG";
    }
  }

  function pickWeightedWord() {
    const ds = state.duelState;
    const words = ds.mapData.words;
    const candidates = words.filter(w => w.ar !== ds.lastWordAr);
    const pool = candidates.length > 0 ? candidates : words;

    let totalWeight = 0;
    pool.forEach(w => { totalWeight += (ds.wordWeights[w.ar] || 10); });
    let r = Math.random() * totalWeight;
    for (const w of pool) {
      r -= (ds.wordWeights[w.ar] || 10);
      if (r <= 0) {
        ds.lastWordAr = w.ar;
        return w;
      }
    }
    return pool[0];
  }

  function startDuelQuestion() {
    const ds = state.duelState;
    ds.subState = "question";
    ds.timer = ds.questionDuration;
    ds.currentWord = pickWeightedWord();

    document.getElementById("duel-prep-overlay").classList.add("hidden");
    document.getElementById("duel-status-banner").classList.add("hidden");
    document.getElementById("duel-timer-box").classList.remove("hidden");
    document.getElementById("duel-quiz-panel").classList.remove("hidden");

    document.getElementById("duel-question-prompt").textContent =
      ds.phase === "attack" ? "Serang! Apa arti dari:" : "Tangkis! Apa arti dari:";
    document.getElementById("duel-arabic-word").textContent = ds.currentWord.ar;
    document.getElementById("duel-translit-word").textContent = `(${ds.currentWord.latin})`;

    const distractors = ds.mapData.words
      .filter(w => w.ar !== ds.currentWord.ar)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const choices = [ds.currentWord, ...distractors].sort(() => Math.random() - 0.5);
    const keys = ["A", "B", "C", "D"];
    const grid = document.getElementById("duel-options-grid");
    grid.innerHTML = "";

    choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.dataset.key = keys[idx];
      btn.dataset.correct = choice.ar === ds.currentWord.ar ? "1" : "0";
      btn.innerHTML = `<span class="option-key">${keys[idx]}</span><span>${choice.id}</span>`;
      btn.addEventListener("click", () => resolveDuelAnswer(choice.ar === ds.currentWord.ar, btn));
      grid.appendChild(btn);
    });
  }

  function addFloatingDamage(x, y, text, color) {
    state.duelState.floatingDamages.push({ x, y, text, color, alpha: 1.0 });
  }

  function spawnSwordWave(fromX, toX, y, dir, color, onImpact) {
    const ds = state.duelState;
    const distance = Math.abs(toX - fromX);
    const travelFrames = 22; // ~0.36 detik melesat ke lawan
    ds.projectile = {
      x: fromX + dir * 55,
      y,
      targetX: toX,
      vx: (dir * distance) / travelFrames,
      dir,
      color,
      phase: 0,
      framesLeft: travelFrames,
      onImpact
    };
  }

  function resolveDuelAnswer(isCorrect, clickedBtn = null, isTimeout = false) {
    const ds = state.duelState;
    if (ds.subState !== "question") return;
    ds.subState = "resolve";
    ds.timer = 2.05;

    const elapsed = Number((ds.questionDuration - Math.max(0, ds.timer_snapshot ?? 0)).toFixed(1));
    const canvas = document.getElementById("duel-canvas");
    const groundY = canvas.height * 0.56 - 42;
    const heroX = canvas.width * 0.28;
    const bossX = canvas.width * 0.72;
    const hitY = groundY - 45;
    const headY = groundY - 145;

    document.querySelectorAll(".option-btn").forEach(b => {
      b.disabled = true;
      if (b.dataset.correct === "1") b.classList.add("correct");
      else if (b === clickedBtn && !isCorrect) b.classList.add("wrong");
    });

    if (isCorrect) {
      ds.wordWeights[ds.currentWord.ar] = Math.max(2, (ds.wordWeights[ds.currentWord.ar] || 10) - 4);
    } else {
      ds.wordWeights[ds.currentWord.ar] = Math.min(20, (ds.wordWeights[ds.currentWord.ar] || 10) + 5);
    }

    document.getElementById("duel-timer-box").classList.add("hidden");
    const banner = document.getElementById("duel-status-banner");
    const bTitle = document.getElementById("duel-status-title");
    const bSub = document.getElementById("duel-status-sub");
    banner.className = "status-banner";

    if (ds.phase === "attack") {
      if (isCorrect) {
        let dmg = 10, label = "LIGHT STRIKE!";
        if (elapsed <= 2.0) { dmg = 35; label = "⚡ LIGHTNING STRIKE!"; }
        else if (elapsed <= 4.0) { dmg = 20; label = "⚔️ SOLID HIT!"; }

        const waveColor = dmg === 35 ? "#38bdf8" : (dmg === 20 ? "#fbbf24" : getElementColor(state.mission.id));
        ds.heroOffsetX = 75;
        ds.heroPose = "attack";
        playTone(dmg === 35 ? 820 : 620, 0.18);

        spawnSwordWave(heroX + 65, bossX - 45, hitY, 1, waveColor, () => {
          ds.bossHp = Math.max(0, ds.bossHp - dmg);
          ds.bossPose = "hit";
          ds.bossOffsetX = 36;
          ds.shakeTimer = dmg === 35 ? 16 : 11;
          ds.slashEffect = { x: bossX, y: hitY, timer: 16, color: waveColor };
          addFloatingDamage(bossX, headY, `-${dmg} HP`, "#fbbf24");
          playTone(220, 0.14, "triangle", 0.14);
          updateDuelHpBars();
        });

        banner.classList.add("success");
        bTitle.textContent = `${label} (${elapsed}s)`;
        bSub.textContent = `Tepat! "${ds.currentWord.ar}" berarti "${ds.currentWord.id}".`;
      } else {
        ds.heroOffsetX = 45;
        ds.heroPose = "attack";
        addFloatingDamage(bossX, headY, "0 HP (MISS)", "#94a3b8");
        playTone(210, 0.22, "sawtooth");

        banner.classList.add("danger");
        bTitle.textContent = isTimeout ? "WAKTU HABIS! SERANGAN MELESET" : "JAWABAN KELIRU! SERANGAN MELESET";
        bSub.textContent = `Arti yang benar dari "${ds.currentWord.ar}" adalah "${ds.currentWord.id}".`;
      }
    } else {
      // Fase Bertahan: Boss menembakkan tebasan energi ke arah Hero yang punya perisai
      const bossWaveColor = ds.mapData.boss.accent || "#f97316";
      ds.bossOffsetX = -65;
      ds.bossPose = "attack";
      playTone(340, 0.16, "sawtooth", 0.1);

      if (!ds.shield) {
        ds.shield = { target: "hero", color: getElementColor(state.mission.id), timer: 999, cracked: false, blockedFlash: 0 };
      }

      if (isCorrect && elapsed <= 1.0) {
        // Tangkisan sempurna: perisai memantulkan balik -5 HP ke Boss
        spawnSwordWave(bossX - 65, heroX + 65, hitY, -1, bossWaveColor, () => {
          ds.shield.blockedFlash = 20;
          ds.shield.timer = 35;
          ds.shakeTimer = 10;
          addFloatingDamage(heroX, headY, "0 HP (PARRY)", "#34d399");
          playTone(880, 0.18);

          // Efek pantulan balik ke Boss
          spawnSwordWave(heroX + 65, bossX - 45, hitY, 1, "#38bdf8", () => {
            ds.bossHp = Math.max(0, ds.bossHp - 5);
            ds.bossPose = "hit";
            ds.bossOffsetX = 24;
            addFloatingDamage(bossX, headY, "-5 HP COUNTER", "#38bdf8");
            updateDuelHpBars();
          });
        });

        banner.classList.add("success");
        bTitle.textContent = `🛡️ PERFECT PARRY & COUNTER! (${elapsed}s)`;
        bSub.textContent = `Perisai memantulkan -5 HP ke ${ds.mapData.boss.name}!`;
      } else if (isCorrect && elapsed <= 2.0) {
        // Menghindar / perisai menahan penuh
        spawnSwordWave(bossX - 65, heroX + 65, hitY, -1, bossWaveColor, () => {
          ds.shield.blockedFlash = 18;
          ds.shield.timer = 30;
          ds.heroOffsetX = -22;
          addFloatingDamage(heroX, headY, "0 HP (BLOCK)", "#34d399");
          playTone(640, 0.16);
        });

        banner.classList.add("success");
        bTitle.textContent = `🛡️ SERANGAN DITAHAN PERISAI! (${elapsed}s)`;
        bSub.textContent = `Refleks tepat menahan "${ds.currentWord.ar}" (${ds.currentWord.id}).`;
      } else if (isCorrect && elapsed <= 3.5) {
        // Perisai retak, kena -10 HP
        spawnSwordWave(bossX - 65, heroX + 35, hitY, -1, bossWaveColor, () => {
          ds.shield.cracked = true;
          ds.shield.timer = 26;
          state.heroHp = Math.max(0, state.heroHp - 10);
          ds.heroPose = "hit";
          ds.heroOffsetX = -24;
          ds.shakeTimer = 10;
          ds.slashEffect = { x: heroX, y: hitY, timer: 14, color: "#fbbf24" };
          addFloatingDamage(heroX, headY, "-10 HP", "#fbbf24");
          playTone(300, 0.18, "sawtooth");
          updateDuelHpBars();
        });

        bTitle.textContent = `⚠️ PERISAI RETAK! (${elapsed}s)`;
        bSub.textContent = `Tangkisan agak terlambat, terkena -10 HP.`;
      } else if (isCorrect) {
        // Pertahanan tembus, kena -20 HP
        spawnSwordWave(bossX - 65, heroX + 35, hitY, -1, bossWaveColor, () => {
          ds.shield.cracked = true;
          ds.shield.timer = 28;
          state.heroHp = Math.max(0, state.heroHp - 20);
          ds.heroPose = "hit";
          ds.heroOffsetX = -32;
          ds.shakeTimer = 14;
          ds.slashEffect = { x: heroX, y: hitY, timer: 16, color: "#f97316" };
          addFloatingDamage(heroX, headY, "-20 HP", "#f97316");
          playTone(240, 0.22, "sawtooth");
          updateDuelHpBars();
        });

        banner.classList.add("danger");
        bTitle.textContent = `💥 PERTAHANAN TEMBUS! (${elapsed}s)`;
        bSub.textContent = `Terlalu lambat menahan serangan, terkena -20 HP.`;
      } else {
        // Salah / habis waktu: perisai hancur, kena -30 HP
        spawnSwordWave(bossX - 65, heroX + 35, hitY, -1, bossWaveColor, () => {
          ds.shield.cracked = true;
          ds.shield.timer = 24;
          state.heroHp = Math.max(0, state.heroHp - 30);
          ds.heroPose = "hit";
          ds.heroOffsetX = -40;
          ds.shakeTimer = 18;
          ds.slashEffect = { x: heroX, y: hitY, timer: 18, color: "#ef4444" };
          addFloatingDamage(heroX, headY, "-30 HP CRITICAL", "#ef4444");
          playTone(170, 0.28, "sawtooth");
          updateDuelHpBars();
        });

        banner.classList.add("danger");
        bTitle.textContent = isTimeout ? "💀 WAKTU HABIS! CRITICAL HIT!" : "💀 SALAH JAWAB! CRITICAL HIT!";
        bSub.textContent = `Arti "${ds.currentWord.ar}" adalah "${ds.currentWord.id}". Kamu terkena -30 HP!`;
      }
    }
  }

  function loopDuel() {
    const ds = state.duelState;
    if (!ds) return;
    const canvas = document.getElementById("duel-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const dt = 1 / 60;

    ds.timer -= dt;
    if (ds.subState === "question") {
      ds.timer_snapshot = ds.timer;
      const pct = Math.max(0, ds.timer / ds.questionDuration);
      const ring = document.getElementById("duel-timer-ring");
      ring.style.strokeDashoffset = (213.6 * (1 - pct)).toFixed(1);
      ring.style.stroke = ds.timer <= 2.0 ? "#ef4444" : "#f59e0b";
      document.getElementById("duel-timer-text").textContent = `${Math.max(0, ds.timer).toFixed(1)}s`;

      if (ds.timer <= 0) {
        resolveDuelAnswer(false, null, true);
      }
    } else if (ds.subState === "prep" && ds.timer <= 0) {
      startDuelQuestion();
    } else if (ds.subState === "resolve" && ds.timer <= 0 && !ds.projectile) {
      if (ds.bossHp <= 0) {
        handleStageVictory();
        return;
      }
      if (state.heroHp <= 0) {
        ds.subState = "done";
        state.duelState = null;
        showScreen("screen-gameover");
        return;
      }
      ds.phase = ds.phase === "attack" ? "defend" : "attack";
      enterDuelPrepPhase();
    }

    // Update gerak proyektil tebasan
    if (ds.projectile) {
      ds.projectile.x += ds.projectile.vx;
      ds.projectile.phase += 0.05;
      ds.projectile.framesLeft--;
      if (ds.projectile.framesLeft <= 0) {
        const impactCb = ds.projectile.onImpact;
        ds.projectile = null;
        if (impactCb) impactCb();
      }
    }

    ds.heroOffsetX *= 0.88;
    ds.bossOffsetX *= 0.88;

    ctx.save();
    if (ds.shakeTimer > 0) {
      ds.shakeTimer--;
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    const duelBgImg = getLoadedImage(ds.mapData.duelBgImage);
    if (duelBgImg) {
      ctx.drawImage(duelBgImg, 0, 0, W, H);
    } else {
      drawEnvironmentTheme(ctx, W, H, ds.mapData.theme, true);
    }

    const groundY = H * 0.56 - 42;
    const heroX = W * 0.28 + ds.heroOffsetX;
    const bossX = W * 0.72 + ds.bossOffsetX;

    drawCharacterFigure(ctx, heroX, groundY, {
      colors: state.mission.heroColors,
      spriteImg: getLoadedImage(state.mission.heroSprites[ds.heroPose] || state.mission.heroSprites.idle),
      facing: 1,
      scale: 1.35,
      bob: Math.sin(Date.now() * 0.005) * 3,
      isAttacking: ds.heroPose === "attack",
      isHit: ds.heroPose === "hit"
    });

    drawCharacterFigure(ctx, bossX, groundY, {
      colors: {
        robe: ds.mapData.boss.color,
        scarf: ds.mapData.boss.accent,
        skin: "#cbd5e1",
        weapon: ds.mapData.boss.accent
      },
      spriteImg: getLoadedImage(ds.mapData.boss.sprites[ds.bossPose] || ds.mapData.boss.sprites.idle),
      facing: -1,
      scale: 1.5,
      bob: Math.cos(Date.now() * 0.004) * 3,
      isAttacking: ds.bossPose === "attack",
      isHit: ds.bossPose === "hit",
      isBoss: true
    });

    // Render perisai energi di depan karakter saat fase bertahan
    if (ds.shield && ds.shield.timer > 0) {
      if (ds.shield.timer < 500) ds.shield.timer--;
      if (ds.shield.blockedFlash > 0) ds.shield.blockedFlash--;
      const shieldAlpha = ds.shield.timer < 15 ? ds.shield.timer / 15 : (ds.shield.blockedFlash > 0 ? 1 : 0.78);
      drawEnergyShield(ctx, heroX, groundY, 1.35, 1, ds.shield.color, shieldAlpha, ds.shield.cracked);
      if (ds.shield.timer === 0) ds.shield = null;
    }

    // Render proyektil tebasan yang sedang meluncur
    if (ds.projectile) {
      drawSwordWaveProjectile(ctx, ds.projectile);
    }

    if (ds.slashEffect && ds.slashEffect.timer > 0) {
      ds.slashEffect.timer--;
      ctx.save();
      ctx.strokeStyle = ds.slashEffect.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ds.slashEffect.x - 45, ds.slashEffect.y - 45);
      ctx.lineTo(ds.slashEffect.x + 45, ds.slashEffect.y + 45);
      ctx.moveTo(ds.slashEffect.x + 40, ds.slashEffect.y - 40);
      ctx.lineTo(ds.slashEffect.x - 40, ds.slashEffect.y + 40);
      ctx.stroke();
      ctx.restore();
    }

    ds.floatingDamages.forEach(fd => {
      fd.y -= 0.75;
      fd.alpha -= 0.014;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fd.alpha);
      ctx.font = "800 26px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.fillText(fd.text, fd.x + 2, fd.y + 2);
      ctx.fillStyle = fd.color;
      ctx.fillText(fd.text, fd.x, fd.y);
      ctx.restore();
    });
    ds.floatingDamages = ds.floatingDamages.filter(fd => fd.alpha > 0);

    ctx.restore();
    state.animFrameId = requestAnimationFrame(loopDuel);
  }

  function handleStageVictory() {
    const completedMap = state.mission.maps[state.mapIndex];
    state.duelState = null;
    playTone(780, 0.3);

    if (state.mapIndex < state.mission.maps.length - 1) {
      document.getElementById("trans-title").textContent = `${completedMap.name} Berhasil Diamankan!`;
      document.getElementById("trans-text").textContent = `${completedMap.boss.name} telah dikalahkan dan 8 mufradat di area ini berhasil dikuasai. Pulihkan tenaga sejenak sebelum melanjutkan ke area berikutnya.`;
      document.getElementById("trans-summary").innerHTML = completedMap.words.map(w => `
        <span class="vocab-chip"><span class="ar" dir="rtl">${w.ar}</span> <span>${w.id}</span></span>
      `).join("");
      showScreen("screen-transition");
    } else {
      document.getElementById("victory-title").textContent = `Misi ${state.mission.heroName} Tuntas!`;
      document.getElementById("victory-text").textContent = `Selamat! Seluruh 3 peta dan 24 mufradat tematik dalam misi "${state.mission.shortTitle}" berhasil kamu selesaikan dengan gemilang.`;
      showScreen("screen-victory");
    }
  }

  // === 8. EVENT LISTENERS ===
  document.addEventListener("DOMContentLoaded", () => {
    renderMissionCards();
    renderDictionary();

    document.getElementById("btn-open-dict").addEventListener("click", () => {
      document.getElementById("modal-dict").classList.remove("hidden");
    });
    document.getElementById("btn-map-dict").addEventListener("click", () => {
      document.getElementById("modal-dict").classList.remove("hidden");
    });
    document.getElementById("btn-close-dict").addEventListener("click", () => {
      document.getElementById("modal-dict").classList.add("hidden");
    });

    document.getElementById("dict-search").addEventListener("input", e => {
      renderDictionary(document.getElementById("dict-filter").value, e.target.value);
    });
    document.getElementById("dict-filter").addEventListener("change", e => {
      renderDictionary(e.target.value, document.getElementById("dict-search").value);
    });

    document.getElementById("btn-open-help").addEventListener("click", () => {
      document.getElementById("modal-help").classList.remove("hidden");
    });
    document.getElementById("btn-close-help").addEventListener("click", () => {
      document.getElementById("modal-help").classList.add("hidden");
    });

    document.getElementById("btn-toggle-sound").addEventListener("click", e => {
      soundEnabled = !soundEnabled;
      e.currentTarget.textContent = soundEnabled ? "🔊" : "🔇";
    });

    document.getElementById("btn-start-map").addEventListener("click", enterExplorationMap);

    document.getElementById("btn-next-stage").addEventListener("click", () => {
      state.mapIndex++;
      state.heroHp = Math.min(state.heroMaxHp, state.heroHp + 35);
      openStageNarration();
    });

    document.getElementById("btn-retry-stage").addEventListener("click", () => {
      state.heroHp = 100;
      enterExplorationMap();
    });

    const goHome = () => {
      if (state.animFrameId) cancelAnimationFrame(state.animFrameId);
      state.mapState = null;
      state.duelState = null;
      showScreen("screen-home");
    };
    document.getElementById("btn-map-home").addEventListener("click", goHome);
    document.getElementById("btn-victory-home").addEventListener("click", goHome);
    document.getElementById("btn-gameover-home").addEventListener("click", goHome);

    window.addEventListener("keydown", e => {
      state.keys[e.code] = true;
      if (e.code === "Space" && state.mapState) {
        e.preventDefault();
        handleMapSpaceAction();
      }
      if (state.duelState && state.duelState.subState === "question") {
        const keyMap = { KeyA: "A", KeyB: "B", KeyC: "C", KeyD: "D" };
        const letter = keyMap[e.code];
        if (letter) {
          const btn = document.querySelector(`.option-btn[data-key="${letter}"]`);
          if (btn && !btn.disabled) btn.click();
        }
      }
    });

    window.addEventListener("keyup", e => {
      state.keys[e.code] = false;
    });
  });
})();
