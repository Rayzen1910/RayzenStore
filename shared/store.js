/**
 * AtarStore Shared Data & Interactive Preview Engine
 * Persists app catalog in localStorage and provides working actions
 * (APK download simulation, Web App live preview, toast notifications).
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'atarstore_apps_v1';

  // Crisp offline-safe SVG artwork generator for the default random app
  function svgDataUri(svg) {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg.trim());
  }

  const ORBIT_ICON = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0A315B"/>
          <stop offset="100%" stop-color="#131314"/>
        </linearGradient>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#A8C7FA"/>
          <stop offset="100%" stop-color="#81C995"/>
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="48" fill="url(#bg)"/>
      <circle cx="128" cy="128" r="76" fill="none" stroke="#2E3035" stroke-width="10"/>
      <circle cx="128" cy="128" r="76" fill="none" stroke="url(#ring)" stroke-width="10" stroke-dasharray="310 170" stroke-linecap="round"/>
      <circle cx="128" cy="128" r="42" fill="none" stroke="#A8C7FA" stroke-opacity="0.35" stroke-width="4" stroke-dasharray="10 10"/>
      <circle cx="128" cy="128" r="22" fill="#A8C7FA"/>
      <circle cx="182" cy="74" r="14" fill="#81C995"/>
      <circle cx="74" cy="182" r="10" fill="#FFB4AB"/>
    </svg>
  `);

  const ORBIT_BANNER = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
      <defs>
        <radialGradient id="glow" cx="65%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#0A315B" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#1E1F22" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#131314"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#glow)"/>
      <g opacity="0.22" stroke="#A8C7FA" stroke-width="1.5" fill="none">
        <circle cx="860" cy="320" r="120"/>
        <circle cx="860" cy="320" r="210"/>
        <circle cx="860" cy="320" r="300"/>
        <circle cx="860" cy="320" r="390"/>
      </g>
      <circle cx="860" cy="320" r="210" fill="none" stroke="#A8C7FA" stroke-width="6" stroke-dasharray="420 280" stroke-linecap="round"/>
      <circle cx="860" cy="320" r="48" fill="#A8C7FA" opacity="0.9"/>
      <circle cx="1010" cy="172" r="18" fill="#81C995"/>
      <circle cx="675" cy="420" r="15" fill="#FFB4AB"/>
      <circle cx="240" cy="140" r="3" fill="#E5E2E3" opacity="0.6"/>
      <circle cx="420" cy="220" r="2" fill="#A8C7FA" opacity="0.7"/>
      <circle cx="310" cy="500" r="2.5" fill="#E5E2E3" opacity="0.5"/>
      <circle cx="1140" cy="540" r="3" fill="#81C995" opacity="0.6"/>
    </svg>
  `);

  const SCREENSHOT_PORTRAIT_1 = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
      <rect width="360" height="640" fill="#131314"/>
      <rect x="20" y="24" width="320" height="44" rx="22" fill="#1E1F22" stroke="#2E3035"/>
      <text x="40" y="51" fill="#A8C7FA" font-family="sans-serif" font-size="14" font-weight="700">SCORE 1,420</text>
      <text x="255" y="51" fill="#81C995" font-family="sans-serif" font-size="14" font-weight="700">x3 COMBO</text>
      <circle cx="180" cy="330" r="125" fill="none" stroke="#2E3035" stroke-width="14"/>
      <circle cx="180" cy="330" r="76" fill="none" stroke="#263142" stroke-width="10"/>
      <circle cx="180" cy="330" r="28" fill="#0A315B" stroke="#A8C7FA" stroke-width="3"/>
      <circle cx="180" cy="205" r="14" fill="#A8C7FA"/>
      <circle cx="288" cy="390" r="12" fill="#81C995"/>
      <circle cx="72" cy="270" r="12" fill="#FFB4AB"/>
      <rect x="70" y="546" width="220" height="48" rx="24" fill="#A8C7FA"/>
      <text x="180" y="576" text-anchor="middle" fill="#041E49" font-family="sans-serif" font-size="15" font-weight="700">TAP TO FLIP LANE</text>
    </svg>
  `);

  const SCREENSHOT_LANDSCAPE = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#131314"/>
      <rect x="20" y="20" width="600" height="320" rx="20" fill="#1E1F22" stroke="#2E3035"/>
      <circle cx="320" cy="180" r="110" fill="none" stroke="#2E3035" stroke-width="12"/>
      <circle cx="320" cy="180" r="68" fill="none" stroke="#0A315B" stroke-width="10"/>
      <circle cx="320" cy="180" r="24" fill="#A8C7FA"/>
      <circle cx="430" cy="180" r="13" fill="#A8C7FA"/>
      <circle cx="242" cy="102" r="11" fill="#81C995"/>
      <circle cx="395" cy="255" r="12" fill="#FFB4AB"/>
      <text x="44" y="58" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">ORBIT DASH • WIDESCREEN ARENA</text>
      <text x="44" y="80" fill="#A8ABB4" font-family="sans-serif" font-size="12">Wave 07 • 60 FPS Native Canvas</text>
    </svg>
  `);

  const SCREENSHOT_PORTRAIT_2 = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
      <rect width="360" height="640" fill="#131314"/>
      <text x="28" y="56" fill="#E5E2E3" font-family="sans-serif" font-size="20" font-weight="700">Orbital Hangar</text>
      <text x="28" y="80" fill="#A8ABB4" font-family="sans-serif" font-size="13">Select your core trail</text>
      <rect x="28" y="108" width="304" height="110" rx="18" fill="#1E1F22" stroke="#A8C7FA" stroke-width="2"/>
      <circle cx="80" cy="163" r="24" fill="#A8C7FA"/>
      <text x="122" y="156" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">Pastel Pulse</text>
      <text x="122" y="180" fill="#81C995" font-family="sans-serif" font-size="13">Equipped</text>
      <rect x="28" y="236" width="304" height="110" rx="18" fill="#1E1F22" stroke="#2E3035"/>
      <circle cx="80" cy="291" r="24" fill="#81C995"/>
      <text x="122" y="284" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">Emerald Ion</text>
      <text x="122" y="308" fill="#A8ABB4" font-family="sans-serif" font-size="13">Unlocked at 500 pts</text>
      <rect x="28" y="364" width="304" height="110" rx="18" fill="#1E1F22" stroke="#2E3035"/>
      <circle cx="80" cy="419" r="24" fill="#FFB4AB"/>
      <text x="122" y="412" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">Crimson Nova</text>
      <text x="122" y="436" fill="#A8ABB4" font-family="sans-serif" font-size="13">Unlocked at 1,500 pts</text>
    </svg>
  `);

  const DEFAULT_APPS = [
    {
      id: 'orbit-dash',
      name: 'Orbit Dash',
      developer: 'Rayzen Studio',
      category: 'Arcade Action',
      tab: 'games',
      platforms: ['web', 'apk'],
      version: 'v1.4.0',
      size: '11.8 MB',
      apkFileName: 'orbit-dash-v1.4.0.apk',
      bannerName: 'orbit_dash_hero.svg',
      tagline: 'Flip orbital lanes in one tap and dodge incoming plasma rings.',
      description:
        'Orbit Dash is a fast-paced one-tap arcade runner built by Rayzen Studio. Switch between inner and outer orbital rings in real time, collect cyan energy cores, and survive escalating speed waves at 60 FPS.',
      changelog: [
        'Added live 60 FPS HTML5 Canvas engine with click, touch, and Spacebar controls.',
        'Reduced Android APK bundle size to 11.8 MB with compressed assets.',
        'Added local high-score persistence across sessions.'
      ],
      vercelUrl: 'https://orbit-dash.vercel.app',
      githubUrl: 'https://github.com/rayzen-studio/orbit-dash',
      icon: ORBIT_ICON,
      banner: ORBIT_BANNER,
      screenshots: [
        { name: 'portrait_gameplay.svg', ratio: '9:16', src: SCREENSHOT_PORTRAIT_1 },
        { name: 'widescreen_arena.svg', ratio: '16:9', src: SCREENSHOT_LANDSCAPE },
        { name: 'orbital_hangar.svg', ratio: '9:16', src: SCREENSHOT_PORTRAIT_2 }
      ],
      isBuiltInDemo: true
    }
  ];

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_APPS));
  }

  function getApps() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = cloneDefault();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneDefault();
    } catch (e) {
      return cloneDefault();
    }
  }

  function setApps(apps) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch (e) {
      // Ignore quota errors in private browsing
    }
  }

  function getAppById(id) {
    const apps = getApps();
    if (!id) return apps[0] || null;
    return apps.find(a => a.id === id) || apps[0] || null;
  }

  function saveApp(appData) {
    const apps = getApps();
    const idx = apps.findIndex(a => a.id === appData.id);
    if (idx >= 0) {
      apps[idx] = { ...apps[idx], ...appData };
    } else {
      apps.unshift(appData);
    }
    setApps(apps);
    return appData;
  }

  function deleteApp(id) {
    const apps = getApps().filter(a => a.id !== id);
    setApps(apps);
    return apps;
  }

  function resetApps() {
    const initial = cloneDefault();
    setApps(initial);
    return initial;
  }

  function slugify(text) {
    return (text || 'app')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'app-' + Date.now();
  }

  function showToast(message, variant) {
    let toast = document.getElementById('atar-global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'atar-global-toast';
      toast.className =
        'fixed bottom-20 md:bottom-lg right-lg z-50 px-md py-sm rounded-full border shadow-lg transition-all duration-200 flex items-center gap-sm pointer-events-none opacity-0 translate-y-2';
      document.body.appendChild(toast);
    }
    const isError = variant === 'error';
    const isSuccess = variant === 'success';
    toast.className =
      'fixed bottom-20 md:bottom-lg right-lg z-50 px-md py-sm rounded-full border shadow-lg transition-all duration-200 flex items-center gap-sm pointer-events-none ' +
      (isError
        ? 'bg-error-container border-error/40 text-on-error-container'
        : isSuccess
        ? 'bg-surface-container-highest border-success/50 text-success'
        : 'bg-surface-container-highest border-outline-variant text-on-surface');

    const icon = isError ? 'error' : isSuccess ? 'check_circle' : 'info';
    toast.innerHTML = `<span class="material-symbols-outlined text-[18px]" aria-hidden="true">${icon}</span><span class="font-label text-label-md">${escapeHtml(message)}</span>`;
    requestAnimationFrame(() => {
      toast.classList.remove('opacity-0', 'translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
    });
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function triggerApkDownload(app) {
    if (!app || !app.platforms.includes('apk')) {
      showToast('This app is available as a Web App only.', 'info');
      return;
    }
    const fileName = app.apkFileName || `${slugify(app.name)}-${app.version || 'v1.0.0'}.apk`;
    const manifestStub = new Blob(
      [
        `AtarStore Demo APK Package\n` +
          `App: ${app.name}\n` +
          `Version: ${app.version}\n` +
          `Developer: ${app.developer || 'Rayzen Studio'}\n` +
          `Note: Placeholder APK bundle generated for AtarStore UI preview.\n`
      ],
      { type: 'application/vnd.android.package-archive' }
    );
    const url = URL.createObjectURL(manifestStub);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloading ${fileName} (${app.size})...`, 'success');
  }

  // Interactive Web App Preview Modal (runs Orbit Dash playable canvas!)
  let activeGameLoop = null;

  function closeWebAppPreview() {
    if (activeGameLoop) {
      cancelAnimationFrame(activeGameLoop);
      activeGameLoop = null;
    }
    const modal = document.getElementById('atar-webapp-preview-modal');
    if (modal) modal.remove();
  }

  function openWebAppPreview(app) {
    closeWebAppPreview();
    if (!app) return;

    const modal = document.createElement('div');
    modal.id = 'atar-webapp-preview-modal';
    modal.className =
      'fixed inset-0 z-50 bg-surface/90 backdrop-blur-sm flex items-center justify-center p-md';
    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-xl bg-surface-container border border-outline-variant overflow-hidden shadow-2xl flex flex-col">
        <header class="flex items-center justify-between px-lg py-md border-b border-outline-variant bg-surface-container-high">
          <div class="flex items-center gap-sm min-w-0">
            <img src="${app.icon}" alt="${escapeHtml(app.name)}" class="w-9 h-9 rounded-sm object-cover border border-outline-variant">
            <div class="min-w-0">
              <div class="font-headline text-title-md text-on-surface truncate">${escapeHtml(app.name)}</div>
              <div class="font-label text-label-md text-on-surface-variant">${escapeHtml(app.version)} • Interactive Web Preview</div>
            </div>
          </div>
          <div class="flex items-center gap-xs">
            ${
              app.vercelUrl && !app.isBuiltInDemo
                ? `<a href="${escapeHtml(app.vercelUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-xs px-sm py-xs rounded-full border border-outline-variant text-primary text-label-md hover:bg-surface-container"><span>Open URL</span><span class="material-symbols-outlined text-[16px]">open_in_new</span></a>`
                : ''
            }
            <button type="button" id="close-preview-btn" aria-label="Close preview" class="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface">
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </header>
        <div id="preview-stage" class="p-lg flex flex-col items-center gap-md bg-surface"></div>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('close-preview-btn').addEventListener('click', closeWebAppPreview);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeWebAppPreview();
    });

    const stage = document.getElementById('preview-stage');
    if (app.id === 'orbit-dash' || app.isBuiltInDemo) {
      mountOrbitDashGame(stage);
    } else {
      stage.innerHTML = `
        <div class="w-full rounded-lg bg-surface-container border border-outline-variant p-lg text-center flex flex-col items-center gap-md">
          <img src="${app.icon}" alt="" class="w-16 h-16 rounded-md object-cover border border-outline-variant">
          <div>
            <h3 class="font-headline text-title-lg text-on-surface">${escapeHtml(app.name)}</h3>
            <p class="text-body-md text-on-surface-variant mt-xs">${escapeHtml(app.description || app.tagline || 'Web App preview ready.')}</p>
          </div>
          ${
            app.vercelUrl
              ? `<a href="${escapeHtml(app.vercelUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-sm px-lg py-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90">
                  <span>Launch ${escapeHtml(app.vercelUrl)}</span>
                  <span class="material-symbols-outlined text-[18px]">open_in_new</span>
                </a>`
              : `<span class="text-label-md text-on-surface-variant">No external Vercel URL configured.</span>`
          }
        </div>
      `;
    }
  }

  function mountOrbitDashGame(container) {
    const HIGH_SCORE_KEY = 'orbit_dash_highscore';
    let highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);

    container.innerHTML = `
      <div class="w-full flex items-center justify-between text-label-md font-label">
        <span class="text-on-surface">Score: <strong id="od-score" class="text-primary tabular-nums">0</strong></span>
        <span class="text-on-surface-variant">Best: <strong id="od-best" class="text-success tabular-nums">${highScore}</strong></span>
      </div>
      <div class="relative w-full flex justify-center">
        <canvas id="od-canvas" width="360" height="360" class="rounded-lg bg-surface-container border border-outline-variant cursor-pointer touch-manipulation max-w-full"></canvas>
      </div>
      <div class="w-full flex items-center justify-between gap-sm">
        <p class="text-body-md text-on-surface-variant">Click, tap, or press <kbd class="px-xs py-0.5 rounded bg-surface-container-high border border-outline-variant text-on-surface text-label-sm">Space</kbd> to flip lane.</p>
        <button type="button" id="od-restart" class="px-md py-xs rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90">Restart</button>
      </div>
    `;

    const canvas = document.getElementById('od-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('od-score');
    const bestEl = document.getElementById('od-best');

    const CX = 180;
    const CY = 180;
    const OUTER_R = 122;
    const INNER_R = 74;

    let angle = -Math.PI / 2;
    let lane = 1; // 1 = outer, 0 = inner
    let speed = 0.036;
    let score = 0;
    let gameOver = false;
    let entities = [];

    function spawnEntities() {
      entities = [
        { angle: Math.PI * 0.35, lane: 1, type: 'orb' },
        { angle: Math.PI * 0.95, lane: 0, type: 'orb' },
        { angle: Math.PI * 1.45, lane: 1, type: 'hazard' },
        { angle: Math.PI * 1.85, lane: 0, type: 'hazard' }
      ];
    }

    function resetGame() {
      angle = -Math.PI / 2;
      lane = 1;
      speed = 0.036;
      score = 0;
      gameOver = false;
      scoreEl.textContent = '0';
      spawnEntities();
    }

    function flipLane() {
      if (gameOver) {
        resetGame();
        return;
      }
      lane = lane === 1 ? 0 : 1;
    }

    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      flipLane();
    });
    document.getElementById('od-restart').addEventListener('click', resetGame);

    function onKeyDown(e) {
      if (!document.getElementById('od-canvas')) {
        window.removeEventListener('keydown', onKeyDown);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        flipLane();
      }
    }
    window.addEventListener('keydown', onKeyDown);

    spawnEntities();

    function normAngle(a) {
      let x = a % (Math.PI * 2);
      if (x < 0) x += Math.PI * 2;
      return x;
    }

    function angleDiff(a, b) {
      let d = Math.abs(normAngle(a) - normAngle(b));
      return d > Math.PI ? Math.PI * 2 - d : d;
    }

    function tick() {
      if (!document.getElementById('od-canvas')) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw orbit tracks
      ctx.strokeStyle = '#2E3035';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(CX, CY, OUTER_R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#263142';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(CX, CY, INNER_R, 0, Math.PI * 2);
      ctx.stroke();

      // Core planet
      ctx.fillStyle = '#0A315B';
      ctx.beginPath();
      ctx.arc(CX, CY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#A8C7FA';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!gameOver) {
        angle += speed;
        const playerR = lane === 1 ? OUTER_R : INNER_R;

        for (let ent of entities) {
          if (ent.lane === lane && angleDiff(angle, ent.angle) < 0.16) {
            if (ent.type === 'orb') {
              score += 10;
              scoreEl.textContent = String(score);
              if (score > highScore) {
                highScore = score;
                bestEl.textContent = String(highScore);
                localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
              }
              speed = Math.min(0.075, speed + 0.0012);
              ent.angle = normAngle(angle + Math.PI * (0.7 + Math.random() * 0.9));
              ent.lane = Math.random() > 0.5 ? 1 : 0;
            } else {
              gameOver = true;
            }
          }
        }

        // Draw entities
        for (let ent of entities) {
          const r = ent.lane === 1 ? OUTER_R : INNER_R;
          const ex = CX + Math.cos(ent.angle) * r;
          const ey = CY + Math.sin(ent.angle) * r;
          ctx.fillStyle = ent.type === 'orb' ? '#81C995' : '#FFB4AB';
          ctx.beginPath();
          ctx.arc(ex, ey, ent.type === 'orb' ? 8 : 10, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw player
        const px = CX + Math.cos(angle) * playerR;
        const py = CY + Math.sin(angle) * playerR;
        ctx.fillStyle = '#A8C7FA';
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(19, 19, 20, 0.78)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#FFB4AB';
        ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Collision!', CX, CY - 12);
        ctx.fillStyle = '#E5E2E3';
        ctx.font = '500 14px Inter, sans-serif';
        ctx.fillText(`Score: ${score} — Tap or Space to retry`, CX, CY + 18);
      }

      activeGameLoop = requestAnimationFrame(tick);
    }

    activeGameLoop = requestAnimationFrame(tick);
  }

  global.AtarStore = {
    getApps,
    setApps,
    getAppById,
    saveApp,
    deleteApp,
    resetApps,
    slugify,
    showToast,
    escapeHtml,
    triggerApkDownload,
    openWebAppPreview,
    closeWebAppPreview,
    DEFAULT_ICON: ORBIT_ICON,
    DEFAULT_BANNER: ORBIT_BANNER
  };
})(window);
