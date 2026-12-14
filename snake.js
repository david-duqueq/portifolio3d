/* DKB Snake — lógica do easter egg, extraída do index.html do portfólio.
   Carregado só no primeiro clique no nome; ao carregar, ele mesmo liga
   o clique que abre o modal. */
        (function() {
            const trigger = document.getElementById('easter-egg-trigger');
            const modalOverlay = document.getElementById('snake-modal-overlay');
            const btnCloseSnake = document.getElementById('btn-close-snake');

            const canvas = document.getElementById('snake-canvas');
            const ctx = canvas.getContext('2d');

            const COLS = 20;
            const ROWS = 12;
            const CELL = 12;

            const rootStyle = getComputedStyle(document.documentElement);
            const PIXEL_COLOR = rootStyle.getPropertyValue('--lcd-pixel').trim() || '#00d2ff';
            const BG_COLOR = rootStyle.getPropertyValue('--lcd-bg').trim() || '#06141b';

            const hudScore = document.getElementById('hud-score');
            const hudHi = document.getElementById('hud-hi');
            const bonusHud = document.getElementById('bonus-hud');
            const bonusIconEl = document.getElementById('bonus-icon');
            const bonusTimerEl = document.getElementById('bonus-timer');

            const screenMenu = document.getElementById('screen-menu');
            const screenPause = document.getElementById('screen-pause');
            const screenGameover = document.getElementById('screen-gameover');
            const gameoverStats = document.getElementById('gameover-stats');
            const menuMazeLabel = document.getElementById('menu-maze');
            const menuLevelLabel = document.getElementById('menu-level');
            const menuOptions = document.querySelectorAll('#screen-menu .lcd-option');
            const pauseOptions = document.querySelectorAll('#screen-pause .lcd-option');
            const pauseInfo = document.getElementById('pause-info');
            const screenPhase = document.getElementById('screen-phase');
            const phaseTitle = document.getElementById('phase-title');
            const phaseInfo = document.getElementById('phase-info');
            const phaseLabel = document.getElementById('phase-label');
            const phaseFill = document.getElementById('phase-fill');
            const screenReady = document.getElementById('screen-ready');
            const screenName = document.getElementById('screen-name');
            const nameTitle = document.getElementById('name-title');
            const nameInput = document.getElementById('name-input');
            const menuContinue = document.getElementById('menu-continue');
            const phaseTrack = document.querySelector('.phase-track');
            const boardList = document.getElementById('board-list');
            const sbSub = document.getElementById('sb-sub');
            const DIR_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'z', 'q'];

            const MAZES = [
                { name: 'LIVRE', walls: [] },
                {
                    name: 'CAIXA',
                    walls: (() => {
                        const w = [];
                        for (let x = 0; x < COLS; x++) {
                            w.push({ x, y: 0 }, { x, y: ROWS - 1 });
                        }
                        for (let y = 1; y < ROWS - 1; y++) {
                            w.push({ x: 0, y }, { x: COLS - 1, y });
                        }
                        return w;
                    })()
                },
                {
                    name: 'TÚNEL',
                    walls: [
                        { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 },
                        { x: COLS-1, y: 0 }, { x: COLS-2, y: 0 }, { x: COLS-3, y: 0 }, { x: COLS-1, y: 1 }, { x: COLS-1, y: 2 },
                        { x: 0, y: ROWS-1 }, { x: 1, y: ROWS-1 }, { x: 2, y: ROWS-1 }, { x: 0, y: ROWS-2 }, { x: 0, y: ROWS-3 },
                        { x: COLS-1, y: ROWS-1 }, { x: COLS-2, y: ROWS-1 }, { x: COLS-3, y: ROWS-1 }, { x: COLS-1, y: ROWS-2 }, { x: COLS-1, y: ROWS-3 },
                        { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }, { x: 12, y: 4 }, { x: 13, y: 4 }, { x: 14, y: 4 },
                        { x: 5, y: 7 }, { x: 6, y: 7 }, { x: 7, y: 7 }, { x: 12, y: 7 }, { x: 13, y: 7 }, { x: 14, y: 7 }
                    ]
                },
                {
                    name: 'ESPIRAL',
                    walls: [
                        { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 2 }, { x: 6, y: 2 }, { x: 7, y: 2 }, { x: 8, y: 2 }, { x: 9, y: 2 },
                        { x: 16, y: 2 }, { x: 16, y: 3 }, { x: 16, y: 4 }, { x: 16, y: 5 }, { x: 16, y: 6 },
                        { x: 3, y: 5 }, { x: 3, y: 6 }, { x: 3, y: 7 }, { x: 3, y: 8 }, { x: 3, y: 9 },
                        { x: 10, y: 9 }, { x: 11, y: 9 }, { x: 12, y: 9 }, { x: 13, y: 9 }, { x: 14, y: 9 }, { x: 15, y: 9 }, { x: 16, y: 9 }
                    ]
                },
                {
                    name: 'PILARES',
                    walls: [
                        { x: 4, y: 2 }, { x: 5, y: 2 }, { x: 4, y: 3 }, { x: 5, y: 3 },
                        { x: 14, y: 2 }, { x: 15, y: 2 }, { x: 14, y: 3 }, { x: 15, y: 3 },
                        { x: 4, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 9 }, { x: 5, y: 9 },
                        { x: 14, y: 8 }, { x: 15, y: 8 }, { x: 14, y: 9 }, { x: 15, y: 9 }
                    ]
                },
                {
                    name: 'DIVISA',
                    walls: (() => {
                        const w = [];
                        for (let y = 0; y <= 4; y++) w.push({ x: 10, y });
                        for (let y = 7; y <= 11; y++) w.push({ x: 10, y });
                        return w;
                    })()
                },
                {
                    name: 'ZIGUE',
                    walls: (() => {
                        const w = [];
                        for (let x = 0; x <= 11; x++) w.push({ x, y: 3 });
                        for (let x = 8; x <= 19; x++) w.push({ x, y: 8 });
                        return w;
                    })()
                }
            ];

            const CHALLENGE_STAGES = [];
            [0, 1, 2, 3, 4, 5, 6].forEach(m => CHALLENGE_STAGES.push({ name: MAZES[m].name, maze: m, blocks: 0 }));
            for (let b = 1; b <= 6; b++) CHALLENGE_STAGES.push({ name: 'BLOCOS ' + b, maze: 0, blocks: b * 2, final: b === 6 });

            const SINGLE_TAGS = ['LIV', 'DES', 'CXA', 'TUN', 'ESP', 'PIL', 'DIV', 'ZIG'];
            const MODES = [
                { name: 'LIVRE', tag: SINGLE_TAGS[0], stages: [{ name: 'LIVRE', maze: 0, blocks: 0, final: true }] },
                { name: 'DESAFIO', tag: SINGLE_TAGS[1], campaign: true, stages: CHALLENGE_STAGES }
            ];
            [1, 2, 3, 4, 5, 6].forEach(m => MODES.push({
                name: MAZES[m].name,
                tag: SINGLE_TAGS[m + 1],
                stages: [{ name: MAZES[m].name, maze: m, blocks: 0, final: true }]
            }));

            const LEVEL_SPEEDS = {
                1: 320, 2: 280, 3: 245, 4: 215, 5: 185,
                6: 160, 7: 135, 8: 110, 9: 85
            };

            let gameState = 'MENU';
            let isModalOpen = false;
            let menuIndex = 0;
            let mazeIndex = 0;
            let level = 7;

            let snake = [];
            let dir = { x: 1, y: 0 };
            let inputQueue = [];
            let food = { x: 10, y: 6 };
            let bonus = null;
            let foodsEaten = 0;
            let score = 0;
            let highScore = parseInt(localStorage.getItem('dkb_snake_hi') || '0', 10);
            let moveTimer = null;
            let soundEnabled = true;

            let lives = 3;
            let slowTicks = 0;
            const RANK_KEY = 'dkb_snake_rank';

            const PHASE_GOAL_MULT = 2;
            const PHASE_GOAL_BASE = 12;
            const PHASE_GOAL_STEP = 3;
            const PHASE_SPEEDUP = 0.96;
            const MIN_INTERVAL = 55;
            const MAX_LIVES = 5;
            const BOARD_KEY = 'dkb_snake_board';
            const BOARD_SIZE = 10;
            let phase = 1;
            let phaseStartScore = 0;
            let extraWalls = [];
            let pauseIndex = 0;
            let menuMode = 1;
            let currentMode = MODES[1];
            let stageList = currentMode.stages;
            let suspended = false;
            let suspendedLevel = 7;
            let readyLockUntil = 0;
            let nameEntryOpen = false;
            let board = [];
            let lastEntry = null;

            function buzz(pattern) {
                try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
            }

            const BONUS_TICKS_BASE = 46;
            const BONUS_TICKS_MIN = 24;
            const BONUS_TICKS_PER_PHASE = 2;

            const SLOW_STEPS = 25;
            const SHRINK_AMOUNT = 4;
            const SNAKE_MIN_LENGTH = 4;
            const CODE_TIMEOUT_MS = 2000;
            const SECRET_ITEM_GIVES_POINTS = false;

            const BONUS_ITEMS = [
                { type: 'frog',   icon: '🐸', code: '111', weight: 15, pointsMult: 1,
                  desc: '+1 vida (limite: MAX_LIVES)',
                  effect: () => { if (lives < MAX_LIVES) lives++; } },
                { type: 'shrink', icon: '✂️', code: '222', weight: 20, pointsMult: 1,
                  desc: 'Diminui a cobra (SHRINK_AMOUNT segmentos, mínimo SNAKE_MIN_LENGTH)',
                  effect: () => {
                      const cut = Math.min(SHRINK_AMOUNT, snake.length - SNAKE_MIN_LENGTH);
                      if (cut > 0) snake.splice(snake.length - cut, cut);
                  } },
                { type: 'spider', icon: '🕷️', code: '333', weight: 22, pointsMult: 2,
                  desc: 'Pontos em dobro' },
                { type: 'turtle', icon: '🐢', code: '444', weight: 15, pointsMult: 1,
                  desc: 'Deixa a cobra mais lenta por SLOW_STEPS passos',
                  effect: () => { slowTicks = SLOW_STEPS; startMoveLoop(); } },
                { type: 'bug',    icon: '🐞', code: '555', weight: 28, pointsMult: 1,
                  desc: 'Pontos normais' }
            ];

            const SECRET_CODES = {};
            BONUS_ITEMS.forEach(it => {
                if (SECRET_CODES[it.code]) console.warn('Código repetido na tabela BONUS_ITEMS:', it.code);
                SECRET_CODES[it.code] = it;
            });
            let codeBuffer = '';
            let codeLastTime = 0;

            const GLOBAL_BOARD_URL = 'https://david-duque-default-rtdb.firebaseio.com';
            const GLOBAL_BOARD_PATH = 'board';
            const BOARD_TIMEOUT_MS = 4000;

            let audioCtx = null;
            function playTone(freq, duration, type = 'square', delay = 0) {
                if (!soundEnabled || !isModalOpen) return;
                try {
                    if (!audioCtx) {
                        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    }
                    if (audioCtx.state === 'suspended') audioCtx.resume();

                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

                    gain.gain.setValueAtTime(0.05, audioCtx.currentTime + delay);
                    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

                    osc.connect(gain);
                    gain.connect(audioCtx.destination);

                    osc.start(audioCtx.currentTime + delay);
                    osc.stop(audioCtx.currentTime + delay + duration);
                } catch (e) {}
            }

            const sfx = {
                move: () => playTone(160, 0.02, 'triangle'),
                eat: () => {
                    playTone(587.33, 0.05, 'square', 0);
                    playTone(880.00, 0.07, 'square', 0.05);
                },
                bonus: () => {
                    playTone(523.25, 0.05, 'square', 0);
                    playTone(659.25, 0.05, 'square', 0.05);
                    playTone(783.99, 0.05, 'square', 0.10);
                    playTone(1046.50, 0.10, 'square', 0.15);
                },
                menu: () => playTone(440, 0.04, 'square'),
                boot: () => {
                    playTone(261.63, 0.08, 'square', 0);
                    playTone(329.63, 0.08, 'square', 0.09);
                    playTone(392.00, 0.08, 'square', 0.18);
                    playTone(523.25, 0.18, 'square', 0.27);
                },
                phase: () => {
                    playTone(523.25, 0.07, 'square', 0);
                    playTone(659.25, 0.07, 'square', 0.08);
                    playTone(783.99, 0.07, 'square', 0.16);
                    playTone(1046.50, 0.07, 'square', 0.24);
                    playTone(1318.51, 0.16, 'square', 0.32);
                },
                die: () => {
                    playTone(300, 0.10, 'sawtooth', 0);
                    playTone(220, 0.12, 'sawtooth', 0.10);
                    playTone(150, 0.22, 'sawtooth', 0.22);
                }
            };

            function formatScore(num) {
                return String(num).padStart(4, '0');
            }

            function updateHUD() {
                hudScore.textContent = formatScore(score) + ' ♥' + lives;
                hudHi.textContent = 'HI:' + formatScore(highScore);
                const stNow = stageList[phase - 1] || stageList[0];
                phaseLabel.textContent = currentMode.campaign ? ('F' + phase + ' ' + stNow.name) : ('MODO ' + currentMode.name);
                phaseTrack.style.visibility = currentMode.campaign ? 'visible' : 'hidden';
                const pct = stNow.final ? 100 : Math.max(0, Math.min(100, ((score - phaseStartScore) / phaseGoal()) * 100));
                phaseFill.style.width = pct + '%';
                if (bonus) {
                    bonusHud.classList.add('active');
                    bonusIconEl.textContent = bonus.icon;
                    bonusTimerEl.textContent = bonus.perm ? '--' : String(bonus.ticks).padStart(2, '0');
                } else {
                    bonusHud.classList.remove('active');
                }
            }

            function updateMenuUI() {
                menuContinue.style.display = suspended ? '' : 'none';
                const items = menuItems();
                if (menuIndex >= items.length) menuIndex = 0;
                menuOptions.forEach(o => o.classList.remove('selected'));
                if (items[menuIndex]) items[menuIndex].classList.add('selected');
                menuMazeLabel.textContent = MODES[menuMode].name;
                menuLevelLabel.textContent = level;
            }

            function stopMoveLoop() {
                if (moveTimer !== null) {
                    clearInterval(moveTimer);
                    moveTimer = null;
                }
            }

            function currentInterval() {
                const base = LEVEL_SPEEDS[level] || 135;
                const boost = 1 - Math.min(foodsEaten, 30) * 0.01;
                const phaseMul = Math.pow(PHASE_SPEEDUP, phase - 1);
                return Math.max(MIN_INTERVAL, Math.round(base * boost * phaseMul * (slowTicks > 0 ? 1.6 : 1)));
            }

            function startMoveLoop() {
                stopMoveLoop();
                moveTimer = setInterval(gameStep, currentInterval());
            }

            function enterReady() {
                gameState = 'READY';
                readyLockUntil = Date.now() + 350;
                screenReady.classList.remove('hidden');
            }

            function beginPlay() {
                if (gameState !== 'READY' && gameState !== 'PHASE') return false;
                if (Date.now() < readyLockUntil) return false;
                screenReady.classList.add('hidden');
                screenPhase.classList.add('hidden');
                gameState = 'PLAYING';
                startMoveLoop();
                return true;
            }

            function stageLabel() {
                return currentMode.campaign ? ('FASE ' + phase + ' ' + stageList[phase - 1].name) : ('MODO ' + currentMode.name);
            }

            function boardTag() {
                return currentMode.campaign ? ('F' + phase) : currentMode.tag;
            }

            function trackSecretCode(key) {
                if (['shift', 'control', 'alt', 'meta'].includes(key)) return;
                if (!/^[0-9]$/.test(key)) { codeBuffer = ''; return; }
                const now = Date.now();
                if (now - codeLastTime > CODE_TIMEOUT_MS) codeBuffer = '';
                codeLastTime = now;
                codeBuffer = (codeBuffer + key).slice(-8);
                for (const code in SECRET_CODES) {
                    if (codeBuffer.endsWith(code)) {
                        codeBuffer = '';
                        if (spawnBonus(SECRET_CODES[code])) {
                            draw();
                            sfx.bonus();
                            buzz(15);
                        }
                        return;
                    }
                }
            }

            function resetSnake() {
                snake = [
                    { x: 6, y: 6, full: false },
                    { x: 5, y: 6, full: false },
                    { x: 4, y: 6, full: false },
                    { x: 3, y: 6, full: false }
                ];
                dir = { x: 1, y: 0 };
                inputQueue = [];
            }

            function applyStage() {
                const st = stageList[phase - 1];
                mazeIndex = st.maze;
                if (st.blocks === 0) {
                    extraWalls = [];
                } else {
                    if (extraWalls.length > st.blocks) extraWalls = extraWalls.slice(0, st.blocks);
                    const need = st.blocks - extraWalls.length;
                    if (need > 0) addPhaseWalls(need);
                }
            }

            function menuItems() {
                return Array.from(menuOptions).filter(o => o.style.display !== 'none');
            }
            function menuAction() {
                const items = menuItems();
                return items[menuIndex] ? items[menuIndex].dataset.action : 'new';
            }
            function menuMove(d) {
                const n = menuItems().length;
                menuIndex = (menuIndex + d + n) % n;
                sfx.menu();
                updateMenuUI();
            }
            function menuAdjust(action, delta) {
                if (action === 'level') level = ((level - 1 + delta + 9) % 9) + 1;
                else if (action === 'stage') {
                    menuMode = (menuMode + delta + MODES.length) % MODES.length;
                    if (!suspended) {
                        currentMode = MODES[menuMode];
                        stageList = currentMode.stages;
                        updateHUD();
                    }
                }
                else return;
                sfx.menu();
                updateMenuUI();
                draw();
            }
            function menuActivate(action) {
                if (action === 'continue') resumeSuspended();
                else if (action === 'new') startGame();
                else menuAdjust(action, 1);
            }
            function suspendToMenu() {
                suspended = true;
                suspendedLevel = level;
                showMenu(true);
            }
            function resumeSuspended() {
                if (!suspended) return;
                suspended = false;
                level = suspendedLevel;
                screenMenu.classList.add('hidden');
                sfx.menu();
                updateHUD();
                draw();
                enterReady();
            }

            const introEl = document.getElementById('logo-intro');
            const introCanvas = document.getElementById('intro-canvas');
            const introCtx = introCanvas.getContext('2d');
            const introText = document.getElementById('intro-text');
            const INTRO_CELL = 4;
            const INTRO_COLS = introCanvas.width / INTRO_CELL;
            const INTRO_ROWS = introCanvas.height / INTRO_CELL;
            const INTRO_TOTAL = 3.6;
            let introActive = false;
            let introRaf = null;
            let introStart = 0;
            let introCells = [];
            let introBeeped = false;
            let introHideTimer = null;
            let logoReady = false;
            const logoImg = new Image();
            logoImg.onload = () => { logoReady = true; };
            logoImg.src = 'DKB.png';

            const DKB_GLYPHS = {
                D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
                K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
                B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110']
            };

            function fallbackLogoCells() {
                const cells = [];
                const S = 3, gap = 4, word = 'DKB';
                const totalW = word.length * 5 * S + (word.length - 1) * gap;
                const ox = Math.floor((INTRO_COLS - totalW) / 2);
                const oy = Math.floor((INTRO_ROWS - 7 * S) / 2);
                for (let i = 0; i < word.length; i++) {
                    const g = DKB_GLYPHS[word[i]];
                    for (let r = 0; r < 7; r++) {
                        for (let c = 0; c < 5; c++) {
                            if (g[r][c] !== '1') continue;
                            for (let sy = 0; sy < S; sy++) {
                                for (let sx = 0; sx < S; sx++) {
                                    cells.push({ x: ox + i * (5 * S + gap) + c * S + sx, y: oy + r * S + sy });
                                }
                            }
                        }
                    }
                }
                return cells;
            }

            function realLogoCells() {
                if (!logoReady || !logoImg.naturalWidth) return null;
                try {
                    const maxW = 60, maxH = 28;
                    const sc = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
                    const gw = Math.max(1, Math.round(logoImg.naturalWidth * sc));
                    const gh = Math.max(1, Math.round(logoImg.naturalHeight * sc));
                    const off = document.createElement('canvas');
                    off.width = gw;
                    off.height = gh;
                    const octx = off.getContext('2d');
                    octx.drawImage(logoImg, 0, 0, gw, gh);
                    const data = octx.getImageData(0, 0, gw, gh).data;
                    const px = (x, y) => {
                        const i = (y * gw + x) * 4;
                        return [data[i], data[i + 1], data[i + 2], data[i + 3]];
                    };
                    const corners = [px(0, 0), px(gw - 1, 0), px(0, gh - 1), px(gw - 1, gh - 1)];
                    const opaqueBg = corners.every(c => c[3] > 200);
                    const bg = [0, 1, 2].map(k => corners.reduce((a, c) => a + c[k], 0) / 4);
                    const ox = Math.floor((INTRO_COLS - gw) / 2);
                    const oy = Math.floor((INTRO_ROWS - gh) / 2);
                    const cells = [];
                    for (let y = 0; y < gh; y++) {
                        for (let x = 0; x < gw; x++) {
                            const p = px(x, y);
                            const on = opaqueBg
                                ? (Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2])) > 90
                                : p[3] > 110;
                            if (on) cells.push({ x: ox + x, y: oy + y });
                        }
                    }
                    return cells.length > 20 ? cells : null;
                } catch (e) {
                    return null;
                }
            }

            function buildIntro() {
                const base = realLogoCells() || fallbackLogoCells();
                introCells = base.map(c => ({
                    tx: c.x,
                    ty: c.y,
                    sx: c.x + (Math.random() - 0.5) * 120,
                    sy: c.y + (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 40),
                    delay: Math.random() * 0.7
                }));
            }

            function introFrame(now) {
                if (!introActive) return;
                const t = (now - introStart) / 1000;
                const W = introCanvas.width, H = introCanvas.height;
                introCtx.clearRect(0, 0, W, H);
                const barX = ((t - 1.7) / 0.6) * (INTRO_COLS + 8) - 4;
                const glitching = t > 2.45 && t < 2.6;
                for (const c of introCells) {
                    const k = Math.min(1, Math.max(0, (t - c.delay) / 0.9));
                    if (k <= 0) continue;
                    const e = 1 - Math.pow(1 - k, 3);
                    const x = c.sx + (c.tx - c.sx) * e;
                    const y = c.sy + (c.ty - c.sy) * e;
                    const shift = (glitching && c.ty % 5 === 0) ? ((c.ty * 7) % 5) - 2 : 0;
                    introCtx.globalAlpha = Math.min(1, k * 1.6);
                    introCtx.fillStyle = (k >= 1 && Math.abs(c.tx - barX) < 2.5) ? '#e8fbff' : PIXEL_COLOR;
                    introCtx.fillRect(Math.round((x + shift) * INTRO_CELL), Math.round(y * INTRO_CELL), INTRO_CELL - 1, INTRO_CELL - 1);
                }
                introCtx.globalAlpha = 1;
                const full = 'DAVID DUQUE';
                const typed = Math.max(0, Math.min(full.length, Math.floor((t - 2.0) / 0.07)));
                introText.textContent = full.slice(0, typed) + ((t > 2.0 && Math.floor(t * 4) % 2 === 0) ? '_' : ' ');
                if (!introBeeped && t > 0.95) {
                    introBeeped = true;
                    sfx.boot();
                }
                if (t >= INTRO_TOTAL) {
                    endIntro();
                    return;
                }
                introRaf = requestAnimationFrame(introFrame);
            }

            function startIntro() {
                clearTimeout(introHideTimer);
                buildIntro();
                introActive = true;
                introBeeped = false;
                modalOverlay.classList.add('intro-on');
                introEl.classList.remove('fade-out');
                introEl.classList.remove('hidden');
                introStart = performance.now();
                introRaf = requestAnimationFrame(introFrame);
            }

            function endIntro() {
                if (!introActive) return;
                introActive = false;
                if (introRaf) cancelAnimationFrame(introRaf);
                introRaf = null;
                introEl.classList.add('fade-out');
                modalOverlay.classList.remove('intro-on');
                const wrap = document.querySelector('.snake-modal-wrapper');
                wrap.classList.add('power-on');
                setTimeout(() => wrap.classList.remove('power-on'), 700);
                introHideTimer = setTimeout(() => {
                    introEl.classList.add('hidden');
                    introEl.classList.remove('fade-out');
                }, 350);
            }

            function skipIntro() { endIntro(); }

            function stopIntro() {
                introActive = false;
                if (introRaf) cancelAnimationFrame(introRaf);
                introRaf = null;
                clearTimeout(introHideTimer);
                introEl.classList.add('hidden');
                introEl.classList.remove('fade-out');
                modalOverlay.classList.remove('intro-on');
            }

            introEl.addEventListener('click', skipIntro);

            function openSnakeModal() {
                isModalOpen = true;
                modalOverlay.classList.add('active');
                modalOverlay.setAttribute('aria-hidden', 'false');
                document.body.classList.add('snake-open');
                btnCloseSnake.focus();
                showMenu();
                startIntro();
                refreshBoard();
            }

            function closeSnakeModal() {
                isModalOpen = false;
                stopMoveLoop();
                stopIntro();
                modalOverlay.classList.remove('active');
                modalOverlay.setAttribute('aria-hidden', 'true');
                document.body.classList.remove('snake-open');
                trigger.focus();
            }

            trigger.addEventListener('click', openSnakeModal);
            trigger.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openSnakeModal();
                }
            });
            btnCloseSnake.addEventListener('click', closeSnakeModal);
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    closeSnakeModal();
                }
            });

            (function setupSwipe() {
                const lcdBox = document.querySelector('.lcd-container');
                let start = null;
                const MIN = 24;

                lcdBox.addEventListener('touchstart', (e) => {
                    const t = e.changedTouches[0];
                    start = { x: t.clientX, y: t.clientY };
                }, { passive: true });

                lcdBox.addEventListener('touchmove', (e) => {
                    if (!start || gameState !== 'PLAYING') return;
                    const t = e.changedTouches[0];
                    const dx = t.clientX - start.x;
                    const dy = t.clientY - start.y;
                    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN) return;
                    if (Math.abs(dx) > Math.abs(dy)) {
                        queueDirection({ x: Math.sign(dx), y: 0 });
                    } else {
                        queueDirection({ x: 0, y: Math.sign(dy) });
                    }
                    start = { x: t.clientX, y: t.clientY };
                }, { passive: true });

                lcdBox.addEventListener('touchend', () => { start = null; }, { passive: true });
                lcdBox.addEventListener('touchcancel', () => { start = null; }, { passive: true });
            })();

            function isWall(x, y) {
                return MAZES[mazeIndex].walls.some(w => w.x === x && w.y === y) ||
                       extraWalls.some(w => w.x === x && w.y === y);
            }

            function hasWallNear(x, y) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const cx = (x + dx + COLS) % COLS;
                        const cy = (y + dy + ROWS) % ROWS;
                        if (isWall(cx, cy)) return true;
                    }
                }
                return false;
            }

            function addPhaseWalls(want) {
                const head = snake[0];
                let placed = 0;
                let attempts = 0;
                while (placed < want && attempts < 600) {
                    attempts++;
                    const rx = Math.floor(Math.random() * COLS);
                    const ry = Math.floor(Math.random() * ROWS);
                    if (isOccupied(rx, ry)) continue;
                    if (food.x === rx && food.y === ry) continue;
                    if (ry === 6 && rx <= 12) continue;
                    const dx = Math.abs(rx - head.x);
                    const dy = Math.abs(ry - head.y);
                    if (Math.min(dx, COLS - dx) + Math.min(dy, ROWS - dy) < 5) continue;
                    if (hasWallNear(rx, ry)) continue;
                    extraWalls.push({ x: rx, y: ry });
                    placed++;
                }
            }

            function isOccupied(x, y) {
                if (snake.some(seg => seg.x === x && seg.y === y)) return true;
                if (isWall(x, y)) return true;
                if (bonus && bonus.x === x && bonus.y === y) return true;
                return false;
            }

            function spawnFood() {
                let attempts = 0;
                while (attempts < 400) {
                    const rx = Math.floor(Math.random() * COLS);
                    const ry = Math.floor(Math.random() * ROWS);
                    if (!isOccupied(rx, ry)) {
                        food = { x: rx, y: ry };
                        return;
                    }
                    attempts++;
                }
            }

            function pickBonus() {
                const total = BONUS_ITEMS.reduce((a, b) => a + b.weight, 0);
                let r = Math.random() * total;
                for (const it of BONUS_ITEMS) {
                    r -= it.weight;
                    if (r < 0) return it;
                }
                return BONUS_ITEMS[0];
            }

            function spawnBonus(forced) {
                let attempts = 0;
                while (attempts < 400) {
                    const rx = Math.floor(Math.random() * COLS);
                    const ry = Math.floor(Math.random() * ROWS);
                    if (!isOccupied(rx, ry) && !(food.x === rx && food.y === ry)) {
                        const chosen = forced || pickBonus();
                        bonus = {
                            x: rx,
                            y: ry,
                            icon: chosen.icon,
                            type: chosen.type,
                            perm: !!forced,
                            ticks: forced ? Infinity : Math.max(BONUS_TICKS_MIN, BONUS_TICKS_BASE - phase * BONUS_TICKS_PER_PHASE)
                        };
                        updateHUD();
                        return true;
                    }
                    attempts++;
                }
                return false;
            }

            function startGame() {
                gameOverToken++;
                stopMoveLoop();

                snake = [
                    { x: 6, y: 6, full: false },
                    { x: 5, y: 6, full: false },
                    { x: 4, y: 6, full: false },
                    { x: 3, y: 6, full: false }
                ];
                dir = { x: 1, y: 0 };
                inputQueue = [];
                score = 0;
                foodsEaten = 0;
                bonus = null;
                lives = 3;
                slowTicks = 0;
                suspended = false;
                currentMode = MODES[menuMode];
                stageList = currentMode.stages;
                phase = 1;
                phaseStartScore = 0;
                extraWalls = [];
                applyStage();
                spawnFood();
                updateHUD();

                screenMenu.classList.add('hidden');
                screenPause.classList.add('hidden');
                screenPhase.classList.add('hidden');
                screenGameover.classList.add('hidden');
                screenReady.classList.add('hidden');
                screenName.classList.add('hidden');
                nameEntryOpen = false;

                sfx.menu();
                draw();
                enterReady();
            }

            function showMenu(keep) {
                gameOverToken++;
                stopMoveLoop();
                gameState = 'MENU';
                if (!keep) {
                    suspended = false;
                    bonus = null;
                    lives = 3;
                    score = 0;
                    phase = 1;
                    phaseStartScore = 0;
                    extraWalls = [];
                    slowTicks = 0;
                    currentMode = MODES[menuMode];
                    stageList = currentMode.stages;
                }
                nameEntryOpen = false;
                menuIndex = 0;
                updateHUD();
                updateMenuUI();
                screenMenu.classList.remove('hidden');
                screenPause.classList.add('hidden');
                screenPhase.classList.add('hidden');
                screenReady.classList.add('hidden');
                screenName.classList.add('hidden');
                screenGameover.classList.add('hidden');
                draw();
            }

            function togglePause() {
                if (gameState === 'PLAYING') {
                    stopMoveLoop();
                    gameState = 'PAUSED';
                    pauseIndex = 0;
                    updatePauseUI();
                    screenPause.classList.remove('hidden');
                    sfx.menu();
                } else if (gameState === 'PAUSED') {
                    screenPause.classList.add('hidden');
                    sfx.menu();
                    enterReady();
                }
            }

            function updatePauseUI() {
                pauseInfo.innerHTML = stageLabel() + '<br>' + formatScore(score);
                pauseOptions.forEach((opt, idx) => {
                    opt.classList.toggle('selected', idx === pauseIndex);
                });
            }

            function pauseAction(i) {
                if (i === 0) togglePause();
                else if (i === 1) startGame();
                else suspendToMenu();
            }

            function phaseGoal() {
                return level * PHASE_GOAL_MULT * (PHASE_GOAL_BASE + PHASE_GOAL_STEP * phase);
            }

            function advancePhase() {
                stopMoveLoop();
                phase++;
                phaseStartScore = score;
                const st = stageList[phase - 1];
                resetSnake();
                const keepItem = (bonus && bonus.perm) ? BONUS_ITEMS.find(b => b.type === bonus.type) : null;
                bonus = null;
                slowTicks = 0;
                applyStage();
                spawnFood();
                if (keepItem) spawnBonus(keepItem);
                let msg;
                if (st.blocks > 0) msg = (st.final ? 'ULTIMA FASE<br>' : 'BLOCOS SOLTOS<br>') + st.blocks + ' NO CAMPO';
                else msg = 'NOVO LABIRINTO<br>' + st.name;
                gameState = 'PHASE';
                readyLockUntil = Date.now() + 450;
                phaseTitle.textContent = 'FASE ' + phase;
                phaseInfo.innerHTML = msg + '<br><span class="blink">APERTE QUALQUER TECLA</span>';
                screenPhase.classList.remove('hidden');
                sfx.phase();
                buzz([30, 30, 30, 30, 60]);
                updateHUD();
                draw();
            }

            let boardMode = 'local';
            let boardLoading = false;
            let pendingScore = 0;
            let pendingTag = '';
            let gameOverToken = 0;

            function useGlobalBoard() { return !!GLOBAL_BOARD_URL; }
            function boardEndpoint() { return GLOBAL_BOARD_URL.replace(/\/+$/, '') + '/' + GLOBAL_BOARD_PATH + '.json'; }

            function fetchTimeout(url, opts) {
                const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
                const timer = setTimeout(() => { if (ctl) ctl.abort(); }, BOARD_TIMEOUT_MS);
                const o = Object.assign({}, opts || {});
                if (ctl) o.signal = ctl.signal;
                return fetch(url, o).finally(() => clearTimeout(timer));
            }

            function validEntry(e) {
                return e && typeof e.s === 'number' && isFinite(e.s) && e.s >= 0 && typeof e.n === 'string';
            }
            function sortBoard(list) {
                return list.filter(validEntry)
                    .sort((a, b) => (b.s - a.s) || ((a.d || 0) - (b.d || 0)))
                    .slice(0, BOARD_SIZE);
            }

            function loadBoard() {
                try {
                    const b = JSON.parse(localStorage.getItem(BOARD_KEY) || '[]');
                    return Array.isArray(b) ? sortBoard(b) : [];
                } catch (e) { return []; }
            }

            function refreshBoard() {
                if (!useGlobalBoard()) {
                    board = loadBoard();
                    boardMode = 'local';
                    return Promise.resolve();
                }
                boardLoading = true;
                renderBoard();
                return fetchTimeout(boardEndpoint() + '?orderBy=%22s%22&limitToLast=' + BOARD_SIZE)
                    .then(res => {
                        if (!res.ok) throw new Error('http ' + res.status);
                        return res.json();
                    })
                    .then(data => {
                        const list = data ? Object.keys(data).map(k => Object.assign({ id: k }, data[k])) : [];
                        board = sortBoard(list);
                        boardMode = 'global';
                        if (board.length && board[0].s > highScore) {
                            highScore = board[0].s;
                            updateHUD();
                        }
                    })
                    .catch(() => {
                        board = loadBoard();
                        boardMode = 'local';
                    })
                    .then(() => {
                        boardLoading = false;
                        renderBoard();
                    });
            }

            function renderBoard() {
                if (boardLoading) sbSub.textContent = 'CARREGANDO PLACAR...';
                else sbSub.textContent = (boardMode === 'global') ? 'TOP 10 · TODOS OS JOGADORES' : 'TOP 10 · SO NESTE NAVEGADOR';
                boardList.textContent = '';
                if (!board.length) {
                    const li = document.createElement('li');
                    li.className = 'sb-empty';
                    li.style.display = 'block';
                    li.textContent = boardLoading ? 'CARREGANDO...' : 'SEM RECORDES AINDA. SEJA O PRIMEIRO!';
                    boardList.appendChild(li);
                    return;
                }
                board.forEach((e, i) => {
                    const li = document.createElement('li');
                    if (e === lastEntry) li.className = 'mine';
                    const r = document.createElement('span');
                    r.textContent = (i + 1) + '.';
                    const n = document.createElement('span');
                    n.className = 'sb-name';
                    n.textContent = e.n || '---';
                    const sc = document.createElement('span');
                    sc.textContent = formatScore(e.s);
                    const ph = document.createElement('span');
                    ph.className = 'sb-phase';
                    ph.textContent = e.t || ('F' + (e.p || 1));
                    li.appendChild(r); li.appendChild(n); li.appendChild(sc); li.appendChild(ph);
                    boardList.appendChild(li);
                });
            }

            function qualifiesForBoard(sc) {
                return sc > 0 && (board.length < BOARD_SIZE || sc > board[board.length - 1].s);
            }

            function submitEntry(entry) {
                const saveLocal = () => {
                    const list = loadBoard();
                    list.push(entry);
                    board = sortBoard(list);
                    try { localStorage.setItem(BOARD_KEY, JSON.stringify(board)); } catch (e) {}
                    boardMode = 'local';
                    boardLoading = false;
                    lastEntry = board.includes(entry) ? entry : null;
                    renderBoard();
                };
                if (!useGlobalBoard()) {
                    saveLocal();
                    return Promise.resolve();
                }
                return fetchTimeout(boardEndpoint(), { method: 'POST', body: JSON.stringify(entry) })
                    .then(res => {
                        if (!res.ok) throw new Error('http ' + res.status);
                        return res.json();
                    })
                    .then(out => refreshBoard().then(() => {
                        lastEntry = board.find(e => e.id === out.name) || null;
                        renderBoard();
                    }))
                    .catch(() => saveLocal());
            }

            function showNameEntry(isNew) {
                nameEntryOpen = true;
                nameTitle.textContent = isNew ? 'NOVO RECORDE!' : 'TOP 10!';
                nameInput.value = '';
                screenName.classList.remove('hidden');
                setTimeout(() => { try { nameInput.focus(); } catch (e) {} }, 60);
            }

            function saveName() {
                if (!nameEntryOpen) return;
                const raw = nameInput.value.trim().replace(/\s+/g, ' ').slice(0, 12).trim().toUpperCase();
                nameEntryOpen = false;
                screenName.classList.add('hidden');
                try { nameInput.blur(); } catch (e) {}
                screenGameover.classList.remove('hidden');
                submitEntry({ n: raw || 'ANONIMO', s: pendingScore, t: pendingTag, d: Date.now() });
            }

            function finishGame() {
                stopMoveLoop();
                gameState = 'GAMEOVER';
                sfx.die();

                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('dkb_snake_hi', highScore);
                }
                pendingScore = score;
                pendingTag = boardTag();
                lastEntry = null;
                const token = ++gameOverToken;
                const statsHTML = () =>
                    `PONTOS: ${formatScore(score)}<br>${stageLabel()}<br>RECORDE: ${formatScore(highScore)}`;
                updateHUD();
                gameoverStats.innerHTML = statsHTML();
                screenGameover.classList.remove('hidden');

                const decide = () => {
                    if (token !== gameOverToken || gameState !== 'GAMEOVER') return;
                    gameoverStats.innerHTML = statsHTML();
                    renderBoard();
                    if (qualifiesForBoard(pendingScore)) {
                        const isNew = !board.length || pendingScore > board[0].s;
                        screenGameover.classList.add('hidden');
                        showNameEntry(isNew);
                    }
                };
                if (useGlobalBoard()) refreshBoard().then(decide);
                else {
                    board = loadBoard();
                    decide();
                }
            }

            function triggerGameOver() {
                stopMoveLoop();
                lives--;
                if (lives <= 0) {
                    lives = 0;
                    finishGame();
                    return;
                }
                sfx.die();
                buzz([60, 40, 60]);
                snake = [
                    { x: 6, y: 6, full: false },
                    { x: 5, y: 6, full: false },
                    { x: 4, y: 6, full: false },
                    { x: 3, y: 6, full: false }
                ];
                dir = { x: 1, y: 0 };
                inputQueue = [];
                slowTicks = 0;
                gameState = 'DYING';
                updateHUD();

                draw();
                setTimeout(() => {
                    if (gameState === 'DYING' && isModalOpen) {
                        gameState = 'PLAYING';
                        startMoveLoop();
                    }
                }, 800);
            }

            function queueDirection(newDir) {
                if (gameState !== 'PLAYING') return;
                const lastDir = inputQueue.length > 0 ? inputQueue[inputQueue.length - 1] : dir;
                if (lastDir.x + newDir.x === 0 && lastDir.y + newDir.y === 0) return;
                if (lastDir.x === newDir.x && lastDir.y === newDir.y) return;
                if (inputQueue.length < 2) {
                    inputQueue.push(newDir);
                }
            }

            function gameStep() {
                if (gameState !== 'PLAYING' || !isModalOpen) return;

                if (inputQueue.length > 0) {
                    dir = inputQueue.shift();
                }

                const head = snake[0];
                let nx = head.x + dir.x;
                let ny = head.y + dir.y;

                if (nx < 0) nx = COLS - 1;
                if (nx >= COLS) nx = 0;
                if (ny < 0) ny = ROWS - 1;
                if (ny >= ROWS) ny = 0;

                if (isWall(nx, ny)) {
                    triggerGameOver();
                    return;
                }

                const ateFood = (nx === food.x && ny === food.y);
                const ateBonus = (bonus && nx === bonus.x && ny === bonus.y);

                const bodyCheckLimit = ateFood ? snake.length : snake.length - 1;
                for (let i = 0; i < bodyCheckLimit; i++) {
                    if (snake[i].x === nx && snake[i].y === ny) {
                        triggerGameOver();
                        return;
                    }
                }

                const newHead = { x: nx, y: ny, full: ateFood || ateBonus };
                snake.unshift(newHead);

                if (ateFood) {
                    score += level;
                    foodsEaten++;
                    sfx.eat();
                    buzz(10);
                    spawnFood();
                    if (foodsEaten % 5 === 0) startMoveLoop();
                    if (foodsEaten % 5 === 0 && !bonus) {
                        spawnBonus();
                    }
                } else {
                    snake.pop();
                    sfx.move();
                }

                if (ateBonus) {
                    const item = BONUS_ITEMS.find(b => b.type === bonus.type);
                    let pts = 0;
                    if (!bonus.perm || SECRET_ITEM_GIVES_POINTS) {
                        const t = isFinite(bonus.ticks) ? bonus.ticks : BONUS_TICKS_BASE;
                        pts = (Math.round(t / 2) * 4 + (level * 5)) * item.pointsMult;
                    }
                    if (item.effect) item.effect();
                    score += pts;
                    bonus = null;
                    sfx.bonus();
                    buzz(20);
                }

                if (bonus) {
                    bonus.ticks--;
                    if (bonus.ticks <= 0) {
                        bonus = null;
                    }
                }

                if (slowTicks > 0) {
                    slowTicks--;
                    if (slowTicks === 0) startMoveLoop();
                }

                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('dkb_snake_hi', highScore);
                }

                const leveledUp = !stageList[phase - 1].final && (score - phaseStartScore) >= phaseGoal();

                updateHUD();
                draw();
                if (leveledUp) advancePhase();
            }

            function draw() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                ctx.fillStyle = PIXEL_COLOR;
                for (const w of (gameState === 'MENU' ? MAZES[MODES[menuMode].stages[0].maze].walls : MAZES[mazeIndex].walls.concat(extraWalls))) {
                    const px = w.x * CELL;
                    const py = w.y * CELL;
                    ctx.fillRect(px, py, CELL, CELL);
                    ctx.fillStyle = BG_COLOR;
                    ctx.fillRect(px + 2, py + 2, 3, 3);
                    ctx.fillRect(px + 7, py + 7, 3, 3);
                    ctx.fillStyle = PIXEL_COLOR;
                }

                if (gameState !== 'MENU') {
                    drawFood(food.x, food.y);
                }

                if (bonus && gameState !== 'MENU') {
                    drawBonus(bonus.x, bonus.y, bonus.ticks);
                }

                if (gameState !== 'MENU') {
                    for (let i = snake.length - 1; i >= 0; i--) {
                        const seg = snake[i];
                        if (i === 0) {
                            drawSnakeHead(seg.x, seg.y);
                        } else if (i === snake.length - 1) {
                            drawSnakeTail(seg.x, seg.y, snake[i - 1]);
                        } else {
                            drawSnakeBody(seg.x, seg.y, seg.full);
                        }
                    }
                }
            }

            function drawFood(gx, gy) {
                const px = gx * CELL;
                const py = gy * CELL;
                ctx.fillStyle = PIXEL_COLOR;
                ctx.fillRect(px + 4, py + 1, 4, 3);
                ctx.fillRect(px + 1, py + 4, 3, 4);
                ctx.fillRect(px + 8, py + 4, 3, 4);
                ctx.fillRect(px + 4, py + 8, 4, 3);
            }

            function drawBonus(gx, gy, ticks) {
                if (ticks <= 6 && ticks % 2 === 0) return;
                const px = gx * CELL;
                const py = gy * CELL;
                ctx.fillStyle = PIXEL_COLOR;
                ctx.fillRect(px + 2, py + 2, 8, 8);
                ctx.fillRect(px, py + 3, 2, 2);
                ctx.fillRect(px, py + 7, 2, 2);
                ctx.fillRect(px + 10, py + 3, 2, 2);
                ctx.fillRect(px + 10, py + 7, 2, 2);
                ctx.fillStyle = BG_COLOR;
                ctx.fillRect(px + 5, py + 2, 2, 8);
            }

            function drawSnakeBody(gx, gy, isFull) {
                const px = gx * CELL;
                const py = gy * CELL;
                ctx.fillStyle = PIXEL_COLOR;
                if (isFull) {
                    ctx.fillRect(px, py, CELL, CELL);
                    ctx.fillStyle = BG_COLOR;
                    ctx.fillRect(px + 4, py + 4, 4, 4);
                } else {
                    ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
                    ctx.fillStyle = BG_COLOR;
                    ctx.fillRect(px + 3, py + 3, 2, 2);
                    ctx.fillRect(px + 7, py + 7, 2, 2);
                }
            }

            function drawSnakeTail(gx, gy, prevSeg) {
                const px = gx * CELL;
                const py = gy * CELL;
                ctx.fillStyle = PIXEL_COLOR;

                let dx = prevSeg.x - gx;
                let dy = prevSeg.y - gy;
                if (dx > 1) dx = -1;
                if (dx < -1) dx = 1;
                if (dy > 1) dy = -1;
                if (dy < -1) dy = 1;

                if (dx === 1) {
                    ctx.fillRect(px + 6, py + 2, 6, 8);
                    ctx.fillRect(px + 2, py + 4, 4, 4);
                } else if (dx === -1) {
                    ctx.fillRect(px, py + 2, 6, 8);
                    ctx.fillRect(px + 6, py + 4, 4, 4);
                } else if (dy === 1) {
                    ctx.fillRect(px + 2, py + 6, 8, 6);
                    ctx.fillRect(px + 4, py + 2, 4, 4);
                } else {
                    ctx.fillRect(px + 2, py, 8, 6);
                    ctx.fillRect(px + 4, py + 6, 4, 4);
                }
            }

            function drawSnakeHead(gx, gy) {
                const px = gx * CELL;
                const py = gy * CELL;
                ctx.fillStyle = PIXEL_COLOR;

                const distFood = Math.abs(gx - food.x) + Math.abs(gy - food.y);
                const distBonus = bonus ? (Math.abs(gx - bonus.x) + Math.abs(gy - bonus.y)) : 99;
                const mouthOpen = (distFood <= 2 || distBonus <= 2);

                ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);

                ctx.fillStyle = BG_COLOR;
                if (dir.x === 1) {
                    ctx.fillRect(px + 4, py + 2, 2, 2);
                    ctx.fillRect(px + 4, py + 8, 2, 2);
                    if (mouthOpen) ctx.fillRect(px + 7, py + 4, 5, 4);
                } else if (dir.x === -1) {
                    ctx.fillRect(px + 6, py + 2, 2, 2);
                    ctx.fillRect(px + 6, py + 8, 2, 2);
                    if (mouthOpen) ctx.fillRect(px, py + 4, 5, 4);
                } else if (dir.y === -1) {
                    ctx.fillRect(px + 2, py + 6, 2, 2);
                    ctx.fillRect(px + 8, py + 6, 2, 2);
                    if (mouthOpen) ctx.fillRect(px + 4, py, 4, 5);
                } else {
                    ctx.fillRect(px + 2, py + 4, 2, 2);
                    ctx.fillRect(px + 8, py + 4, 2, 2);
                    if (mouthOpen) ctx.fillRect(px + 4, py + 7, 4, 5);
                }
            }

            window.addEventListener('keydown', (e) => {
                if (!isModalOpen) return;

                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSnakeModal();
                    return;
                }

                if (introActive) {
                    e.preventDefault();
                    skipIntro();
                    return;
                }
                if (e.target === nameInput) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        saveName();
                    }
                    return;
                }

                const key = e.key.toLowerCase();
                if (gameState === 'PLAYING' || gameState === 'READY' || gameState === 'PHASE') trackSecretCode(key);

                if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
                    e.preventDefault();
                }

                if (gameState === 'READY' || gameState === 'PHASE') {
                    const isDirKey = DIR_KEYS.includes(key);
                    const started = beginPlay();
                    if (!started || !isDirKey) return;
                }

                if (gameState === 'MENU') {
                    if (key === 'arrowup' || key === 'w' || key === 'z') {
                        menuMove(-1);
                    } else if (key === 'arrowdown' || key === 's') {
                        menuMove(1);
                    } else if (key === 'arrowright' || key === 'd') {
                        menuAdjust(menuAction(), 1);
                    } else if (key === 'arrowleft' || key === 'a' || key === 'q') {
                        menuAdjust(menuAction(), -1);
                    } else if (key === 'enter' || key === ' ') {
                        menuActivate(menuAction());
                    }
                    return;
                }

                if (gameState === 'GAMEOVER') {
                    if (nameEntryOpen) {
                        if (key === 'enter') saveName();
                        return;
                    }
                    if (key === 'enter' || key === ' ') {
                        startGame();
                    }
                    return;
                }

                if (gameState === 'PAUSED') {
                    if (key === 'p') {
                        togglePause();
                    } else if (key === 'arrowup' || key === 'w' || key === 'z') {
                        pauseIndex = (pauseIndex + 2) % 3;
                        sfx.menu();
                        updatePauseUI();
                    } else if (key === 'arrowdown' || key === 's') {
                        pauseIndex = (pauseIndex + 1) % 3;
                        sfx.menu();
                        updatePauseUI();
                    } else if (key === 'enter' || key === ' ') {
                        pauseAction(pauseIndex);
                    }
                    return;
                }

                if (key === 'p' || key === ' ') {
                    togglePause();
                    return;
                }

                if (key === 'arrowup' || key === 'w' || key === 'z') {
                    queueDirection({ x: 0, y: -1 });
                    flashKey('key-up');
                } else if (key === 'arrowdown' || key === 's') {
                    queueDirection({ x: 0, y: 1 });
                    flashKey('key-down');
                } else if (key === 'arrowleft' || key === 'a' || key === 'q') {
                    queueDirection({ x: -1, y: 0 });
                    flashKey('key-left');
                } else if (key === 'arrowright' || key === 'd') {
                    queueDirection({ x: 1, y: 0 });
                    flashKey('key-right');
                }
            });

            function flashKey(id) {
                const el = document.getElementById(id);
                if (!el) return;
                el.classList.add('pressed');
                setTimeout(() => el.classList.remove('pressed'), 120);
            }

            function handleDirInput(dirName) {
                if (introActive) { skipIntro(); return; }
                if (gameState === 'READY' || gameState === 'PHASE') beginPlay();
                if (gameState === 'MENU') {
                    if (dirName === 'UP') menuMove(-1);
                    else if (dirName === 'DOWN') menuMove(1);
                    else if (dirName === 'RIGHT') menuAdjust(menuAction(), 1);
                    else if (dirName === 'LEFT') menuAdjust(menuAction(), -1);
                    return;
                }

                if (gameState === 'PAUSED') {
                    if (dirName === 'UP') {
                        pauseIndex = (pauseIndex + 2) % 3;
                        sfx.menu();
                        updatePauseUI();
                    } else if (dirName === 'DOWN') {
                        pauseIndex = (pauseIndex + 1) % 3;
                        sfx.menu();
                        updatePauseUI();
                    }
                    return;
                }

                if (gameState === 'PLAYING') {
                    if (dirName === 'UP') queueDirection({ x: 0, y: -1 });
                    if (dirName === 'DOWN') queueDirection({ x: 0, y: 1 });
                    if (dirName === 'LEFT') queueDirection({ x: -1, y: 0 });
                    if (dirName === 'RIGHT') queueDirection({ x: 1, y: 0 });
                }
            }

            document.querySelectorAll('.key-btn[data-dir]').forEach(btn => {
                const triggerDir = (e) => {
                    e.preventDefault();
                    handleDirInput(btn.dataset.dir);
                };
                btn.addEventListener('touchstart', triggerDir, { passive: false });
                btn.addEventListener('click', triggerDir);
            });

            menuOptions.forEach((opt) => {
                opt.addEventListener('click', () => {
                    if (gameState !== 'MENU') return;
                    const idx = menuItems().indexOf(opt);
                    if (idx >= 0) menuIndex = idx;
                    updateMenuUI();
                    menuActivate(opt.dataset.action);
                });
            });

            pauseOptions.forEach((opt, idx) => {
                opt.addEventListener('click', () => {
                    if (gameState !== 'PAUSED') return;
                    pauseIndex = idx;
                    pauseAction(idx);
                });
            });

            document.getElementById('btn-direct-play').addEventListener('click', startGame);
            document.getElementById('btn-restart').addEventListener('click', startGame);

            document.getElementById('btn-action').addEventListener('click', () => {
                if (introActive) { skipIntro(); return; }
                if (gameState === 'READY' || gameState === 'PHASE') beginPlay();
                else if (gameState === 'MENU') menuActivate(menuAction());
                else if (gameState === 'PAUSED') pauseAction(pauseIndex);
                else if (gameState === 'PLAYING') togglePause();
                else if (gameState === 'GAMEOVER') {
                    if (nameEntryOpen) saveName();
                    else startGame();
                }
            });

            document.getElementById('btn-pause').addEventListener('click', () => {
                if (introActive) { skipIntro(); return; }
                if (gameState === 'READY' || gameState === 'PHASE') beginPlay();
                else if (gameState === 'PLAYING' || gameState === 'PAUSED') togglePause();
                else if (gameState === 'GAMEOVER' && !nameEntryOpen) showMenu();
            });

            document.getElementById('btn-name-save').addEventListener('click', saveName);

            document.querySelector('.lcd-container').addEventListener('click', () => {
                if (gameState === 'READY' || gameState === 'PHASE') beginPlay();
            });

            const btnSound = document.getElementById('btn-sound');
            btnSound.addEventListener('click', () => {
                soundEnabled = !soundEnabled;
                btnSound.textContent = soundEnabled ? 'SOM: ON' : 'SOM: OFF';
                if (soundEnabled) sfx.menu();
            });

            board = loadBoard();
            renderBoard();
            updateHUD();
            updateMenuUI();
        })();
