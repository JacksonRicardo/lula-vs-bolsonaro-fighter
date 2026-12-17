(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const arcadeWrapper = document.getElementById('arcadeWrapper');
  const menuOverlay = document.getElementById('menuOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const winnerTitle = document.getElementById('winnerTitle');
  const winnerQuote = document.getElementById('winnerQuote');
  const finalScoreText = document.getElementById('finalScoreText');

  const tab1P = document.getElementById('tab1P');
  const tab2P = document.getElementById('tab2P');
  const stageJapanBtn = document.getElementById('stageJapan');
  const stageUsaBtn = document.getElementById('stageUsa');
  const btnToggleSlot = document.getElementById('btnToggleSlot');
  const selectHint = document.getElementById('selectHint');
  const btnStartFight = document.getElementById('btnStartFight');
  const rosterCards = document.querySelectorAll('.char-card');

  const btnRematch = document.getElementById('btnRematch');
  const btnBackMenu = document.getElementById('btnBackMenu');
  const btnSound = document.getElementById('btnSound');
  const btnPause = document.getElementById('btnPause');
  const btnReset = document.getElementById('btnReset');
  const btnFullscreen = document.getElementById('btnFullscreen');

  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = 468;
  const GRAVITY = 0.78;
  const ROUND_TIME = 99;

  // Character definitions
  const CHARACTERS = {
    ryu: {
      id: 'ryu',
      name: 'RYU',
      speed: 5.3,
      jumpPower: 16.5,
      specialType: 'hadouken',
      specialName: 'HADOUKEN!',
      superName: 'SHINKU HADOUKEN!',
      quote: '"A resposta está no coração da batalha."',
      gi: '#f1f5f9',
      giShade: '#cbd5e1',
      belt: '#111827',
      headband: '#dc2626',
      skin: '#f1c29b',
      hair: '#1f1612',
      gloves: '#b91c1c',
      projOuter: '#2563eb',
      projInner: '#93c5fd',
      barColor: '#38bdf8',
    },
    ken: {
      id: 'ken',
      name: 'KEN',
      speed: 5.8,
      jumpPower: 16.8,
      specialType: 'shoryuken',
      specialName: 'SHORYUKEN!',
      superName: 'SHINRYUKEN!',
      quote: '"Me ataque com tudo o que você tem!"',
      gi: '#dc2626',
      giShade: '#991b1b',
      belt: '#111827',
      headband: null,
      skin: '#f4c7a1',
      hair: '#facc15',
      gloves: '#7f1d1d',
      projOuter: '#f97316',
      projInner: '#fef08a',
      barColor: '#f97316',
    },
    chunli: {
      id: 'chunli',
      name: 'CHUN-LI',
      speed: 6.4,
      jumpPower: 17.8,
      specialType: 'lightning',
      specialName: 'HYAKURETSUKYAKU!',
      superName: 'KIKOSHO!',
      quote: '"Eu sou a mulher mais forte do mundo!"',
      gi: '#1d4ed8',
      giShade: '#1e3a8a',
      trim: '#facc15',
      skin: '#f7cfb0',
      hair: '#1e1b18',
      boots: '#f8fafc',
      projOuter: '#06b6d4',
      projInner: '#cffafe',
      barColor: '#22d3ee',
    },
    guile: {
      id: 'guile',
      name: 'GUILE',
      speed: 5.1,
      jumpPower: 16.2,
      specialType: 'sonicboom',
      specialName: 'SONIC BOOM!',
      superName: 'SONIC HURRICANE!',
      quote: '"Vá para casa e seja um homem de família."',
      shirt: '#15803d',
      pants: '#3f6212',
      skin: '#f2c199',
      hair: '#fde047',
      boots: '#1c1917',
      projOuter: '#eab308',
      projInner: '#fef9c3',
      barColor: '#eab308',
    },
  };

  // Menu Selection State
  let selectedMode = '1p'; // '1p' | '2p'
  let selectedStage = 'japan'; // 'japan' | 'usa'
  let activeSelectSlot = 1; // 1 = choosing P1, 2 = choosing P2/CPU
  let selectedP1 = 'ryu';
  let selectedP2 = 'ken';

  function refreshSelectUI() {
    tab1P.classList.toggle('active', selectedMode === '1p');
    tab2P.classList.toggle('active', selectedMode === '2p');
    stageJapanBtn.classList.toggle('active', selectedStage === 'japan');
    stageUsaBtn.classList.toggle('active', selectedStage === 'usa');

    const p2Label = selectedMode === '1p' ? 'CPU' : 'P2';
    btnToggleSlot.textContent =
      activeSelectSlot === 1 ? 'SELECIONANDO: P1' : `SELECIONANDO: ${p2Label}`;
    selectHint.innerHTML =
      activeSelectSlot === 1
        ? `Escolhendo <strong>P1</strong> • Clique no lutador desejado`
        : `Escolhendo <strong>${p2Label}</strong> • Clique no oponente desejado`;

    rosterCards.forEach((card) => {
      const id = card.dataset.char;
      const isP1 = selectedP1 === id;
      const isP2 = selectedP2 === id;
      card.classList.toggle('p1-selected', isP1);
      card.classList.toggle('p2-selected', isP2);

      const badgeBox = document.getElementById(`badges-${id}`);
      badgeBox.innerHTML = '';
      if (isP1) {
        const b = document.createElement('span');
        b.className = 'badge-p1';
        b.textContent = 'P1';
        badgeBox.appendChild(b);
      }
      if (isP2) {
        const b = document.createElement('span');
        b.className = 'badge-p2';
        b.textContent = p2Label;
        badgeBox.appendChild(b);
      }
    });
  }

  tab1P.addEventListener('click', () => {
    selectedMode = '1p';
    refreshSelectUI();
  });
  tab2P.addEventListener('click', () => {
    selectedMode = '2p';
    refreshSelectUI();
  });
  stageJapanBtn.addEventListener('click', () => {
    selectedStage = 'japan';
    refreshSelectUI();
  });
  stageUsaBtn.addEventListener('click', () => {
    selectedStage = 'usa';
    refreshSelectUI();
  });
  btnToggleSlot.addEventListener('click', () => {
    activeSelectSlot = activeSelectSlot === 1 ? 2 : 1;
    refreshSelectUI();
  });

  rosterCards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.char;
      if (activeSelectSlot === 1) {
        selectedP1 = id;
        activeSelectSlot = 2;
      } else {
        selectedP2 = id;
        activeSelectSlot = 1;
      }
      SFX.select();
      refreshSelectUI();
    });
  });

  // Web Audio API Arcade SFX
  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, duration, type = 'square', volume = 0.12, slideTo = null) {
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  }

  const SFX = {
    select: () => playTone(620, 0.06, 'square', 0.08, 880),
    punch: () => playTone(220, 0.08, 'square', 0.14, 75),
    kick: () => playTone(165, 0.11, 'sawtooth', 0.15, 55),
    block: () => playTone(560, 0.06, 'triangle', 0.12, 310),
    hadouken: () => {
      playTone(260, 0.22, 'sawtooth', 0.16, 620);
      setTimeout(() => playTone(480, 0.18, 'square', 0.11, 220), 80);
    },
    shoryuken: () => {
      playTone(180, 0.3, 'sawtooth', 0.18, 820);
      setTimeout(() => playTone(440, 0.22, 'triangle', 0.14, 960), 70);
    },
    sonicboom: () => {
      playTone(720, 0.14, 'sawtooth', 0.14, 240);
      setTimeout(() => playTone(520, 0.14, 'square', 0.1, 180), 45);
    },
    lightning: () => {
      for (let i = 0; i < 4; i++) {
        setTimeout(() => playTone(260 + i * 70, 0.05, 'square', 0.11, 120), i * 55);
      }
    },
    ko: () => {
      playTone(190, 0.45, 'sawtooth', 0.2, 42);
      setTimeout(() => playTone(120, 0.55, 'square', 0.16, 35), 140);
    },
    round: () => {
      playTone(440, 0.12, 'square', 0.12);
      setTimeout(() => playTone(660, 0.2, 'square', 0.14), 140);
    },
  };

  refreshSelectUI();

  // Input state
  const keys = {};
  const justPressed = {};

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys[e.code]) justPressed[e.code] = true;
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
  });

  // Multi-touch arcade controls
  document.querySelectorAll('#touchControls button').forEach((btn) => {
    const code = btn.dataset.key;
    const press = (e) => {
      e.preventDefault();
      if (!keys[code]) justPressed[code] = true;
      keys[code] = true;
      btn.classList.add('pressed');
    };
    const release = (e) => {
      e.preventDefault();
      keys[code] = false;
      btn.classList.remove('pressed');
    };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
  });

  class Fighter {
    constructor(config, x, facing, isCPU = false, slot = 1) {
      this.cfg = config;
      this.slot = slot;
      this.isCPU = isCPU;
      this.wins = 0;
      this.reset(x, facing);
    }

    reset(x, facing) {
      this.x = x;
      this.y = GROUND_Y;
      this.vx = 0;
      this.vy = 0;
      this.w = 62;
      this.h = 134;
      this.facing = facing;
      this.hp = 100;
      this.displayHp = 100;
      this.energy = 40;
      this.state = 'idle'; // idle, walk, jump, crouch, punch, kick, special, shoryuken, lightning, hurt, ko, win
      this.stateTimer = 0;
      this.attackHitApplied = false;
      this.multiHitTicks = 0;
      this.isSuperSpecial = false;
      this.cooldown = 0;
      this.blocking = false;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.animTick = 0;
      this.aiThinkTimer = 0;
    }

    get isGrounded() {
      return this.y >= GROUND_Y;
    }

    get isAttacking() {
      return (
        this.state === 'punch' ||
        this.state === 'kick' ||
        this.state === 'special' ||
        this.state === 'shoryuken' ||
        this.state === 'lightning'
      );
    }

    getHurtbox() {
      const h = this.state === 'crouch' ? 92 : this.h;
      return {
        x: this.x - this.w / 2,
        y: this.y - h,
        w: this.w,
        h,
      };
    }

    getAttackHitbox() {
      if (!this.isAttacking) return null;

      if (this.state === 'punch' && this.stateTimer >= 6 && this.stateTimer <= 13) {
        return {
          x: this.facing === 1 ? this.x + 20 : this.x - 76,
          y: this.y - 106,
          w: 56,
          h: 28,
          damage: 8,
          knockback: 7,
          energyGain: 10,
          type: 'punch',
        };
      }

      if (this.state === 'kick' && this.stateTimer >= 8 && this.stateTimer <= 16) {
        return {
          x: this.facing === 1 ? this.x + 22 : this.x - 90,
          y: this.y - 74,
          w: 68,
          h: 34,
          damage: 11,
          knockback: 11,
          energyGain: 12,
          type: 'kick',
        };
      }

      if (this.state === 'shoryuken' && this.stateTimer >= 12) {
        return {
          x: this.facing === 1 ? this.x + 8 : this.x - 68,
          y: this.y - 152,
          w: 60,
          h: 126,
          damage: this.isSuperSpecial ? 9 : 16,
          knockback: this.isSuperSpecial ? 9 : 12,
          energyGain: 0,
          type: 'special',
          launch: true,
        };
      }

      if (this.state === 'lightning' && this.stateTimer >= 6) {
        return {
          x: this.facing === 1 ? this.x + 18 : this.x - 92,
          y: this.y - 95,
          w: 74,
          h: 62,
          damage: 5,
          knockback: 4,
          energyGain: 0,
          type: 'special',
        };
      }

      return null;
    }

    startAttack(type) {
      if (this.cooldown > 0 || this.state === 'hurt' || this.state === 'ko') return;

      if (type === 'punch') {
        this.state = 'punch';
        this.stateTimer = 17;
        this.cooldown = 19;
        this.attackHitApplied = false;
        SFX.punch();
      } else if (type === 'kick') {
        this.state = 'kick';
        this.stateTimer = 23;
        this.cooldown = 25;
        this.attackHitApplied = false;
        SFX.kick();
      } else if (type === 'special' && this.energy >= 40) {
        const isSuper = this.energy >= 100;
        this.energy = isSuper ? 0 : this.energy - 40;
        this.isSuperSpecial = isSuper;
        this.attackHitApplied = false;
        this.multiHitTicks = 0;

        const sp = this.cfg.specialType;

        if (sp === 'hadouken') {
          this.state = 'special';
          this.stateTimer = 24;
          this.cooldown = 28;
          SFX.hadouken();

          projectiles.push({
            owner: this,
            kind: 'hadouken',
            x: this.x + this.facing * 44,
            y: this.y - 84,
            vx: this.facing * (isSuper ? 12.5 : 9.2),
            radius: isSuper ? 34 : 21,
            damage: isSuper ? 26 : 15,
            knockback: isSuper ? 17 : 11,
            outer: this.cfg.projOuter,
            inner: this.cfg.projInner,
            isSuper,
            life: 115,
          });
          spawnParticles(this.x + this.facing * 40, this.y - 84, '#60a5fa', 14);
        } else if (sp === 'sonicboom') {
          this.state = 'special';
          this.stateTimer = 22;
          this.cooldown = 26;
          SFX.sonicboom();

          projectiles.push({
            owner: this,
            kind: 'sonicboom',
            x: this.x + this.facing * 42,
            y: this.y - 86,
            vx: this.facing * (isSuper ? 13.5 : 10.8),
            radius: isSuper ? 36 : 22,
            damage: isSuper ? 25 : 14,
            knockback: isSuper ? 16 : 10,
            outer: this.cfg.projOuter,
            inner: this.cfg.projInner,
            isSuper,
            life: 105,
          });
          spawnParticles(this.x + this.facing * 38, this.y - 86, '#fde047', 14);
        } else if (sp === 'shoryuken') {
          this.state = 'shoryuken';
          this.stateTimer = isSuper ? 38 : 30;
          this.cooldown = isSuper ? 42 : 34;
          this.vx = this.facing * (isSuper ? 7.5 : 6.2);
          this.vy = isSuper ? -18.5 : -15.5;
          this.y -= 2;
          SFX.shoryuken();
          spawnParticles(this.x, this.y - 50, '#f97316', 20);
          spawnParticles(this.x, this.y - 80, '#fde047', 12);
        } else if (sp === 'lightning') {
          if (isSuper) {
            // Chun-Li Super: KIKOSHO energy sphere!
            this.state = 'special';
            this.stateTimer = 30;
            this.cooldown = 34;
            SFX.hadouken();
            projectiles.push({
              owner: this,
              kind: 'kikosho',
              x: this.x + this.facing * 48,
              y: this.y - 84,
              vx: this.facing * 8.2,
              radius: 44,
              damage: 28,
              knockback: 18,
              outer: this.cfg.projOuter,
              inner: this.cfg.projInner,
              isSuper: true,
              life: 85,
            });
            spawnParticles(this.x + this.facing * 44, this.y - 84, '#22d3ee', 22);
          } else {
            // Chun-Li Special: Hyakuretsukyaku (Lightning Legs)
            this.state = 'lightning';
            this.stateTimer = 32;
            this.cooldown = 36;
            this.vx = this.facing * 2.2;
            SFX.lightning();
          }
        }

        spawnBannerText(
          isSuper ? this.cfg.superName : this.cfg.specialName,
          this.x,
          this.y - 152,
          isSuper ? '#fde047' : this.cfg.barColor
        );
      }
    }

    takeHit(damage, knockback, fromDir, hitType, launch = false) {
      if (this.state === 'ko') return;
      const isBlocking = this.blocking && this.facing !== fromDir && this.isGrounded;
      const finalDamage = isBlocking ? Math.max(2, Math.round(damage * 0.22)) : damage;
      this.hp = Math.max(0, this.hp - finalDamage);
      this.energy = Math.min(100, this.energy + 7);

      if (isBlocking) {
        SFX.block();
        this.vx = fromDir * (knockback * 0.38);
        spawnHitSpark(this.x + this.facing * 18, this.y - 82, '#38bdf8', true);
      } else {
        hitstopFrames = hitType === 'special' ? 6 : 4;
        screenShake = hitType === 'special' ? 10 : 5;
        this.state = 'hurt';
        this.stateTimer = 15;
        this.vx = fromDir * knockback;
        if (launch) {
          this.vy = -11.5;
          this.y -= 2;
        } else if (!this.isGrounded) {
          this.vy = -5;
        }
        spawnHitSpark(this.x, this.y - 86, '#fde047', false);
        spawnParticles(this.x, this.y - 86, '#fb923c', 10);
      }

      if (this.hp <= 0) {
        this.state = 'ko';
        this.vx = fromDir * 10;
        this.vy = -9;
        hitstopFrames = 14;
        screenShake = 14;
        SFX.ko();
      }
    }

    update(opponent, allowControl) {
      this.animTick++;
      this.displayHp += (this.hp - this.displayHp) * 0.14;
      if (this.cooldown > 0) this.cooldown--;
      if (this.comboTimer > 0) {
        this.comboTimer--;
        if (this.comboTimer === 0) this.comboCount = 0;
      }

      if (this.state !== 'hurt' && this.state !== 'ko' && !this.isAttacking) {
        this.facing = opponent.x >= this.x ? 1 : -1;
      }

      this.blocking = false;

      if (this.stateTimer > 0) {
        this.stateTimer--;

        if (this.state === 'shoryuken' && this.animTick % 2 === 0) {
          spawnParticles(
            this.x + this.facing * 14,
            this.y - 110,
            this.isSuperSpecial ? '#fde047' : '#f97316',
            3
          );
        }

        if (this.state === 'lightning' && this.animTick % 6 === 0) {
          // Allow multiple hits during Lightning Legs
          this.attackHitApplied = false;
        }

        if (this.state === 'shoryuken' && this.isSuperSpecial && this.animTick % 8 === 0) {
          this.attackHitApplied = false;
        }

        if (this.stateTimer === 0 && this.state !== 'ko' && this.state !== 'win') {
          this.isSuperSpecial = false;
          this.state = this.isGrounded ? 'idle' : 'jump';
        }
      }

      if (allowControl && this.state !== 'hurt' && this.state !== 'ko' && this.state !== 'win') {
        if (this.isCPU) {
          this.updateAI(opponent);
        } else {
          this.updateHuman(opponent);
        }
      } else if (this.state === 'ko' || this.state === 'win') {
        this.vx *= 0.9;
      }

      this.x += this.vx;
      this.y += this.vy;

      if (!this.isGrounded) {
        this.vy += GRAVITY;
      } else {
        this.y = GROUND_Y;
        this.vy = 0;
        if (this.state === 'jump') this.state = 'idle';
      }

      if (this.state !== 'walk' && this.state !== 'shoryuken') {
        this.vx *= 0.8;
        if (Math.abs(this.vx) < 0.2) this.vx = 0;
      }

      this.x = Math.max(54, Math.min(W - 54, this.x));

      const minSep = 54;
      const dx = opponent.x - this.x;
      if (Math.abs(dx) < minSep && Math.abs(this.y - opponent.y) < 92) {
        const push = (minSep - Math.abs(dx)) / 2;
        if (dx >= 0) {
          this.x -= push;
          opponent.x += push;
        } else {
          this.x += push;
          opponent.x -= push;
        }
      }
    }

    updateHuman() {
      if (this.isAttacking) {
        if (this.state !== 'shoryuken') this.vx *= 0.72;
        return;
      }

      const isSinglePlayerP1 = selectedMode === '1p' && this.slot === 1;

      const left =
        this.slot === 1
          ? keys['KeyA'] || (isSinglePlayerP1 && keys['ArrowLeft'])
          : keys['ArrowLeft'];
      const right =
        this.slot === 1
          ? keys['KeyD'] || (isSinglePlayerP1 && keys['ArrowRight'])
          : keys['ArrowRight'];
      const up =
        this.slot === 1
          ? justPressed['KeyW'] || (isSinglePlayerP1 && justPressed['ArrowUp'])
          : justPressed['ArrowUp'];
      const down =
        this.slot === 1
          ? keys['KeyS'] || (isSinglePlayerP1 && keys['ArrowDown'])
          : keys['ArrowDown'];

      const punch =
        this.slot === 1
          ? justPressed['KeyF'] || (isSinglePlayerP1 && justPressed['KeyZ'])
          : justPressed['KeyJ'];
      const kick =
        this.slot === 1
          ? justPressed['KeyG'] || (isSinglePlayerP1 && justPressed['KeyX'])
          : justPressed['KeyK'];
      const special =
        this.slot === 1
          ? justPressed['KeyH'] || (isSinglePlayerP1 && justPressed['KeyC'])
          : justPressed['KeyL'];

      if (special && this.energy >= 40) {
        this.startAttack('special');
        return;
      }
      if (punch) {
        this.startAttack('punch');
        return;
      }
      if (kick) {
        this.startAttack('kick');
        return;
      }

      if (down && this.isGrounded) {
        this.state = 'crouch';
        this.blocking = true;
        this.vx = 0;
        return;
      }

      if (up && this.isGrounded) {
        this.vy = -this.cfg.jumpPower;
        this.y -= 1;
        this.state = 'jump';
      }

      const speed = this.cfg.speed;
      if (left && !right) {
        this.vx = -speed;
        if (this.isGrounded) this.state = 'walk';
        if (this.facing === 1) this.blocking = true;
      } else if (right && !left) {
        this.vx = speed;
        if (this.isGrounded) this.state = 'walk';
        if (this.facing === -1) this.blocking = true;
      } else if (this.isGrounded) {
        this.vx = 0;
        this.state = 'idle';
      }
    }

    updateAI(opponent) {
      if (this.isAttacking) {
        if (this.state !== 'shoryuken') this.vx *= 0.72;
        return;
      }

      const dist = Math.abs(opponent.x - this.x);
      const dir = opponent.x >= this.x ? 1 : -1;

      const incomingProj = projectiles.find(
        (p) => p.owner !== this && Math.abs(p.x - this.x) < 160 && Math.sign(p.vx) === -dir
      );
      if (incomingProj && this.isGrounded && Math.random() < 0.2) {
        this.vy = -this.cfg.jumpPower;
        this.y -= 1;
        this.state = 'jump';
        return;
      }

      if (opponent.isAttacking && dist < 120 && this.isGrounded && Math.random() < 0.34) {
        this.state = 'crouch';
        this.blocking = true;
        this.vx = 0;
        return;
      }

      this.aiThinkTimer--;
      if (this.aiThinkTimer <= 0) {
        this.aiThinkTimer = 9 + Math.floor(Math.random() * 14);

        const isProjectileUser =
          this.cfg.specialType === 'hadouken' || this.cfg.specialType === 'sonicboom';

        if (isProjectileUser && dist > 190 && this.energy >= 40 && Math.random() < 0.42) {
          this.startAttack('special');
          return;
        }

        if (!isProjectileUser && dist < 120 && this.energy >= 40 && Math.random() < 0.36) {
          this.startAttack('special');
          return;
        }

        if (dist < 96) {
          const r = Math.random();
          if (r < 0.45) {
            this.startAttack('punch');
            return;
          } else if (r < 0.8) {
            this.startAttack('kick');
            return;
          } else if (this.energy >= 40) {
            this.startAttack('special');
            return;
          }
        }
      }

      const aiSpeed = this.cfg.speed * 0.82;
      if (dist > 92) {
        this.vx = dir * aiSpeed;
        if (this.isGrounded) this.state = 'walk';
      } else if (dist < 60) {
        this.vx = -dir * (aiSpeed * 0.6);
        if (this.isGrounded) this.state = 'walk';
      } else {
        this.vx = 0;
        if (this.isGrounded) this.state = 'idle';
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(this.facing, 1);

      const crouchOffset = this.state === 'crouch' ? 28 : 0;
      const bob =
        this.state === 'idle'
          ? Math.sin(this.animTick * 0.16) * 3
          : this.state === 'walk'
            ? Math.sin(this.animTick * 0.36) * 4
            : 0;

      if (this.state === 'ko') {
        ctx.translate(0, -18);
        ctx.rotate(-Math.PI / 2);
      } else if (this.state === 'hurt') {
        ctx.rotate(-0.15);
      }

      const bodyY = -100 + crouchOffset + bob;
      const legSwing = this.state === 'walk' ? Math.sin(this.animTick * 0.36) * 13 : 0;

      // Outfit colors by fighter
      const isKarate = this.cfg.id === 'ryu' || this.cfg.id === 'ken';
      const isChun = this.cfg.id === 'chunli';
      const isGuile = this.cfg.id === 'guile';

      // Shoryuken flame aura
      if (this.state === 'shoryuken') {
        ctx.fillStyle = this.isSuperSpecial ? 'rgba(253,224,71,0.45)' : 'rgba(249,115,22,0.45)';
        ctx.beginPath();
        ctx.ellipse(16, bodyY - 12, 34, 62, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Legs
      const pantsColor = isKarate ? this.cfg.gi : isChun ? '#b45309' : this.cfg.pants;
      ctx.fillStyle = pantsColor;
      ctx.fillRect(-17 - legSwing * 0.4, -44 + crouchOffset * 0.5, 15, 44 - crouchOffset * 0.5);

      if (this.state === 'kick') {
        ctx.save();
        ctx.translate(8, -50 + crouchOffset * 0.5);
        ctx.rotate(-0.22);
        ctx.fillStyle = pantsColor;
        ctx.fillRect(0, -8, 54, 16);
        ctx.fillStyle = isKarate ? this.cfg.skin : isChun ? this.cfg.boots : this.cfg.boots;
        ctx.fillRect(46, -10, 14, 18);
        ctx.restore();
      } else if (this.state === 'lightning') {
        // Rapid multi-kick blur for Chun-Li
        for (let k = 0; k < 3; k++) {
          const angle = -0.45 + k * 0.35 + Math.sin(this.animTick * 0.9 + k) * 0.15;
          ctx.save();
          ctx.translate(10, -54);
          ctx.rotate(angle);
          ctx.fillStyle = k === 1 ? '#22d3ee' : 'rgba(56, 189, 248, 0.55)';
          ctx.fillRect(0, -6, 62, 12);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(50, -8, 14, 16);
          ctx.restore();
        }
      } else {
        ctx.fillRect(2 + legSwing * 0.4, -44 + crouchOffset * 0.5, 15, 44 - crouchOffset * 0.5);
        // Feet / Boots
        ctx.fillStyle = isKarate ? this.cfg.skin : isChun ? this.cfg.boots : this.cfg.boots;
        ctx.fillRect(-19 - legSwing * 0.4, -10, 19, 10);
        ctx.fillRect(2 + legSwing * 0.4, -10, 19, 10);
      }

      // Torso
      if (isKarate) {
        ctx.fillStyle = this.cfg.gi;
        ctx.fillRect(-23, bodyY, 46, 58 - crouchOffset * 0.4);
        // Chest V opening
        ctx.fillStyle = this.cfg.skin;
        ctx.beginPath();
        ctx.moveTo(-8, bodyY);
        ctx.lineTo(8, bodyY);
        ctx.lineTo(0, bodyY + 24);
        ctx.closePath();
        ctx.fill();
        // Black belt
        ctx.fillStyle = this.cfg.belt;
        ctx.fillRect(-23, bodyY + 40 - crouchOffset * 0.25, 46, 8);
      } else if (isChun) {
        ctx.fillStyle = this.cfg.gi;
        ctx.fillRect(-20, bodyY, 40, 62 - crouchOffset * 0.4);
        // Gold trim
        ctx.fillStyle = this.cfg.trim;
        ctx.fillRect(-20, bodyY, 40, 4);
        ctx.fillRect(-4, bodyY + 4, 8, 38 - crouchOffset * 0.2);
        // White sash
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-20, bodyY + 38 - crouchOffset * 0.25, 40, 7);
      } else if (isGuile) {
        ctx.fillStyle = this.cfg.shirt;
        ctx.fillRect(-23, bodyY, 46, 56 - crouchOffset * 0.4);
        // Dog tags
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(2, bodyY + 8, 5, 8);
        // Belt
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-23, bodyY + 46 - crouchOffset * 0.25, 46, 7);
      }

      // Head
      const headY = bodyY - 34;
      ctx.fillStyle = this.cfg.skin;
      ctx.fillRect(-15, headY, 30, 32);

      // Hair / Headband
      if (this.cfg.id === 'ryu') {
        ctx.fillStyle = this.cfg.hair;
        ctx.fillRect(-17, headY - 6, 34, 12);
        // Flowing red headband
        ctx.fillStyle = this.cfg.headband;
        ctx.fillRect(-16, headY + 4, 32, 6);
        const tailWave = Math.sin(this.animTick * 0.25) * 4;
        ctx.fillRect(-34, headY + 4 + tailWave * 0.4, 18, 5);
        ctx.fillRect(-30, headY + 9 + tailWave * 0.6, 14, 4);
      } else if (this.cfg.id === 'ken') {
        ctx.fillStyle = this.cfg.hair;
        ctx.fillRect(-18, headY - 8, 36, 14);
        ctx.fillRect(-20, headY + 2, 9, 20);
      } else if (this.cfg.id === 'chunli') {
        ctx.fillStyle = this.cfg.hair;
        ctx.fillRect(-16, headY - 6, 32, 12);
        // Iconic white ox-horn hair buns + ribbons
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-18, headY + 4, 9, 0, Math.PI * 2);
        ctx.arc(16, headY + 4, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (this.cfg.id === 'guile') {
        // Iconic tall flattop blonde hair
        ctx.fillStyle = this.cfg.hair;
        ctx.beginPath();
        ctx.moveTo(-16, headY + 4);
        ctx.lineTo(-22, headY - 18);
        ctx.lineTo(24, headY - 18);
        ctx.lineTo(16, headY + 4);
        ctx.closePath();
        ctx.fill();
      }

      // Eyes & determined brow
      ctx.fillStyle = '#111';
      ctx.fillRect(4, headY + 13, 4, 4);
      ctx.fillRect(-4, headY + 13, 4, 4);
      ctx.fillStyle = '#222';
      ctx.fillRect(-6, headY + 10, 16, 2);

      // Arms
      const armColor = isKarate || isGuile ? this.cfg.skin : this.cfg.skin;
      const gloveColor = isKarate ? this.cfg.gloves : isChun ? '#94a3b8' : '#15803d';

      if (this.state === 'shoryuken') {
        // Rising Dragon Uppercut fist pointing up!
        ctx.fillStyle = armColor;
        ctx.fillRect(6, bodyY - 46, 15, 58);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(4, bodyY - 56, 19, 18);
      } else if (this.state === 'punch') {
        ctx.fillStyle = armColor;
        ctx.fillRect(6, bodyY + 8, 46, 14);
        ctx.fillStyle = gloveColor;
        ctx.fillRect(48, bodyY + 6, 16, 18);
      } else if (this.state === 'special') {
        // Hadouken / Sonic Boom / Kikosho thrust hands
        ctx.fillStyle = armColor;
        ctx.fillRect(8, bodyY + 8, 36, 16);
        ctx.fillStyle = this.cfg.projInner;
        ctx.beginPath();
        ctx.arc(52, bodyY + 16, 13, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.blocking) {
        ctx.fillStyle = armColor;
        ctx.fillRect(8, bodyY + 2, 15, 30);
        ctx.fillStyle = gloveColor;
        ctx.fillRect(10, bodyY - 4, 14, 12);
      } else {
        ctx.fillStyle = armColor;
        ctx.fillRect(10, bodyY + 12, 15, 22);
        ctx.fillStyle = gloveColor;
        ctx.fillRect(16, bodyY + 9, 13, 13);
      }

      if (this.state === 'win') {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.strokeRect(-28, headY - 16, 56, 154);
      }

      ctx.restore();
    }
  }

  // Match State
  let p1 = null;
  let p2 = null;
  let roundNumber = 1;
  let roundTimer = ROUND_TIME;
  let timerAcc = 0;
  let phase = 'menu';
  let phaseTimer = 0;
  let announcement = '';
  let subAnnouncement = '';
  let paused = false;
  let hitstopFrames = 0;
  let screenShake = 0;

  let projectiles = [];
  let particles = [];
  let hitSparks = [];
  let floatingTexts = [];

  // Cherry blossom petals for Japan stage
  const petals = Array.from({ length: 24 }, () => ({
    x: Math.random() * W,
    y: Math.random() * GROUND_Y,
    vx: -0.6 - Math.random() * 0.9,
    vy: 0.4 + Math.random() * 0.6,
    size: 3 + Math.random() * 3,
  }));

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 9 - 2,
        life: 14 + Math.random() * 14,
        size: 3 + Math.random() * 5,
        color,
      });
    }
  }

  function spawnHitSpark(x, y, color, isBlock) {
    hitSparks.push({ x, y, color, isBlock, life: 12, maxLife: 12 });
  }

  function spawnBannerText(text, x, y, color) {
    floatingTexts.push({
      text,
      x,
      y,
      vy: -1.1,
      life: 48,
      color,
    });
  }

  function startMatch() {
    const p1Cfg = CHARACTERS[selectedP1];
    const p2Cfg = CHARACTERS[selectedP2];
    const isP2CPU = selectedMode === '1p';

    p1 = new Fighter(p1Cfg, 250, 1, false, 1);
    p2 = new Fighter(p2Cfg, W - 250, -1, isP2CPU, 2);

    roundNumber = 1;
    paused = false;
    btnPause.textContent = '⏸ PAUSAR';
    menuOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    startRound();
  }

  function startRound() {
    p1.reset(250, 1);
    p2.reset(W - 250, -1);
    projectiles = [];
    particles = [];
    hitSparks = [];
    floatingTexts = [];
    roundTimer = ROUND_TIME;
    timerAcc = 0;
    phase = 'intro';
    phaseTimer = 105;
    announcement = roundNumber === 3 ? 'FINAL ROUND' : `ROUND ${roundNumber}`;
    subAnnouncement = 'READY...';
    SFX.round();
  }

  function finishRound(winner) {
    phase = 'roundOver';
    phaseTimer = 135;
    if (winner === p1) {
      p1.wins++;
      p1.state = 'win';
      announcement = `${p1.cfg.name} WINS!`;
      subAnnouncement = p2.hp === 0 ? (p1.hp === 100 ? 'PERFECT K.O.!' : 'K.O.!') : 'TIME OVER!';
    } else if (winner === p2) {
      p2.wins++;
      p2.state = 'win';
      announcement = `${p2.cfg.name} WINS!`;
      subAnnouncement = p1.hp === 0 ? (p2.hp === 100 ? 'PERFECT K.O.!' : 'K.O.!') : 'TIME OVER!';
    } else {
      announcement = 'DRAW GAME!';
      subAnnouncement = 'DOUBLE K.O.!';
    }
  }

  function checkCollisions() {
    [
      [p1, p2],
      [p2, p1],
    ].forEach(([attacker, defender]) => {
      const hb = attacker.getAttackHitbox();
      if (hb && !attacker.attackHitApplied) {
        const hurt = defender.getHurtbox();
        if (rectsOverlap(hb, hurt)) {
          attacker.attackHitApplied = true;
          attacker.energy = Math.min(100, attacker.energy + hb.energyGain);
          attacker.comboCount++;
          attacker.comboTimer = 60;
          defender.takeHit(hb.damage, hb.knockback, attacker.facing, hb.type, !!hb.launch);
        }
      }
    });

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx;
      pr.life--;

      if (pr.life % 3 === 0) {
        particles.push({
          x: pr.x - Math.sign(pr.vx) * 12,
          y: pr.y + (Math.random() - 0.5) * 12,
          vx: -Math.sign(pr.vx) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          life: 12,
          size: 4,
          color: pr.inner,
        });
      }

      const target = pr.owner === p1 ? p2 : p1;
      const hurt = target.getHurtbox();
      const projRect = {
        x: pr.x - pr.radius,
        y: pr.y - pr.radius,
        w: pr.radius * 2,
        h: pr.radius * 2,
      };

      if (rectsOverlap(projRect, hurt)) {
        pr.owner.comboCount++;
        pr.owner.comboTimer = 60;
        target.takeHit(pr.damage, pr.knockback, Math.sign(pr.vx), 'special');
        spawnParticles(pr.x, pr.y, pr.inner, 16);
        projectiles.splice(i, 1);
        continue;
      }

      if (pr.life <= 0 || pr.x < -60 || pr.x > W + 60) {
        projectiles.splice(i, 1);
      }
    }
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function updateGame() {
    if (paused || phase === 'menu' || phase === 'matchOver') return;

    if (hitstopFrames > 0) {
      hitstopFrames--;
      return;
    }

    if (screenShake > 0) screenShake *= 0.82;
    if (screenShake < 0.3) screenShake = 0;

    if (phase === 'intro') {
      phaseTimer--;
      if (phaseTimer === 40) {
        announcement = 'FIGHT!';
        subAnnouncement = '';
        SFX.round();
      }
      if (phaseTimer <= 0) {
        phase = 'fight';
        announcement = '';
      }
      p1.update(p2, false);
      p2.update(p1, false);
    } else if (phase === 'fight') {
      p1.update(p2, true);
      p2.update(p1, true);
      checkCollisions();

      timerAcc++;
      if (timerAcc >= 60) {
        timerAcc = 0;
        if (roundTimer > 0) roundTimer--;
      }

      if (p1.hp <= 0 && p2.hp <= 0) {
        finishRound(null);
      } else if (p1.hp <= 0) {
        finishRound(p2);
      } else if (p2.hp <= 0) {
        finishRound(p1);
      } else if (roundTimer <= 0) {
        if (p1.hp > p2.hp) finishRound(p1);
        else if (p2.hp > p1.hp) finishRound(p2);
        else finishRound(null);
      }
    } else if (phase === 'roundOver') {
      p1.update(p2, false);
      p2.update(p1, false);
      phaseTimer--;
      if (phaseTimer <= 0) {
        if (p1.wins >= 2 || p2.wins >= 2 || roundNumber >= 3) {
          phase = 'matchOver';
          const champ = p1.wins >= p2.wins ? p1 : p2;
          winnerTitle.textContent =
            p1.wins === p2.wins ? 'DRAW GAME!' : `${champ.cfg.name} WINS!`;
          winnerQuote.textContent = champ.cfg.quote;
          finalScoreText.textContent = `Placar Final: ${p1.cfg.name} ${p1.wins} x ${p2.wins} ${p2.cfg.name}`;
          gameOverOverlay.classList.remove('hidden');
        } else {
          roundNumber++;
          startRound();
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.22;
      pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = hitSparks.length - 1; i >= 0; i--) {
      hitSparks[i].life--;
      if (hitSparks[i].life <= 0) hitSparks.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.life--;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    for (const k in justPressed) justPressed[k] = false;
  }

  let bgTick = 0;

  function drawJapanStage() {
    // Suzaku Castle Twilight Sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.5, '#581c87');
    sky.addColorStop(0.85, '#be123c');
    sky.addColorStop(1, '#f97316');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND_Y);

    // Huge Full Moon
    ctx.fillStyle = 'rgba(254, 249, 195, 0.9)';
    ctx.beginPath();
    ctx.arc(W / 2, 160, 74, 0, Math.PI * 2);
    ctx.fill();

    // Distant Mountains
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.lineTo(180, 260);
    ctx.lineTo(360, 355);
    ctx.lineTo(580, 230);
    ctx.lineTo(790, 340);
    ctx.lineTo(W, 270);
    ctx.lineTo(W, 396);
    ctx.closePath();
    ctx.fill();

    // Pagoda Roof Silhouette in background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(W / 2 - 120, 240, 240, 156);
    // Pagoda curved roofs
    [245, 295].forEach((ry, idx) => {
      const rw = 160 + idx * 35;
      ctx.beginPath();
      ctx.moveTo(W / 2 - rw, ry);
      ctx.lineTo(W / 2 + rw, ry);
      ctx.lineTo(W / 2 + rw - 28, ry - 26);
      ctx.lineTo(W / 2 - rw + 28, ry - 26);
      ctx.closePath();
      ctx.fill();
    });

    // Glowing Shoji Windows
    ctx.fillStyle = '#fde047';
    for (let wx = W / 2 - 80; wx <= W / 2 + 56; wx += 44) {
      ctx.fillRect(wx, 310, 24, 38);
    }

    // Wooden sign ("Fuurinkazan" style banner)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(110, 260, 14, 140);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(92, 268, 50, 88);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.strokeRect(92, 268, 50, 88);
    ctx.fillStyle = '#111827';
    ctx.font = '14px serif';
    ctx.textAlign = 'center';
    ctx.fillText('風', 117, 290);
    ctx.fillText('林', 117, 310);
    ctx.fillText('火', 117, 330);
    ctx.fillText('山', 117, 350);

    // Floating Cherry Blossoms
    ctx.fillStyle = '#fbcfe8';
    petals.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.y > GROUND_Y) p.y = 0;
      ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
    });

    // Rooftop Wooden Floor
    const floorGrad = ctx.createLinearGradient(0, 396, 0, H);
    floorGrad.addColorStop(0, '#5c3a21');
    floorGrad.addColorStop(1, '#29170b');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 396, W, H - 396);

    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 412; y < H; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  function drawUsaStage() {
    // Air Force Base Daytime Sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(0.65, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND_Y);

    // Hangar Building
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 260, W, 136);
    ctx.fillStyle = '#334155';
    ctx.fillRect(60, 220, 360, 176);

    // Fighter Jet Silhouette (F-16 tribute)
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(220, 340);
    ctx.lineTo(680, 340);
    ctx.lineTo(760, 355);
    ctx.lineTo(660, 370);
    ctx.lineTo(240, 370);
    ctx.closePath();
    ctx.fill();
    // Tail fin
    ctx.beginPath();
    ctx.moveTo(250, 340);
    ctx.lineTo(210, 250);
    ctx.lineTo(285, 250);
    ctx.lineTo(315, 340);
    ctx.closePath();
    ctx.fill();
    // Cockpit canopy
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.ellipse(580, 336, 48, 14, 0, Math.PI, 0);
    ctx.fill();

    // Cheering Air Force Crew
    for (let i = 0; i < 6; i++) {
      const cx = 120 + i * 145;
      const bounce = Math.abs(Math.sin(bgTick * 0.14 + i)) * 8;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - 10, 366 - bounce, 20, 30);
      ctx.fillStyle = '#f1c29b';
      ctx.beginPath();
      ctx.arc(cx, 358 - bounce, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concrete Tarmac Floor
    const tarmac = ctx.createLinearGradient(0, 396, 0, H);
    tarmac.addColorStop(0, '#64748b');
    tarmac.addColorStop(1, '#334155');
    ctx.fillStyle = tarmac;
    ctx.fillRect(0, 396, W, H - 396);

    // Yellow runway stripes
    ctx.fillStyle = '#facc15';
    for (let sx = 40; sx < W; sx += 130) {
      ctx.fillRect(sx, 482, 70, 8);
    }
  }

  function drawStage() {
    bgTick++;
    if (selectedStage === 'japan') {
      drawJapanStage();
    } else {
      drawUsaStage();
    }
  }

  function drawHUD() {
    if (!p1 || !p2) return;

    const barW = 365;
    const barH = 22;
    const topY = 26;

    // Classic SF2 Center KO Emblem
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(W / 2 - 34, 18, 68, 36);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(W / 2 - 34, 18, 68, 36);
    ctx.fillStyle = '#fde047';
    ctx.font = '18px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KO', W / 2, 45);

    // Classic Timer below KO
    ctx.fillStyle = roundTimer <= 15 ? '#ef4444' : '#fde047';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.fillText(String(roundTimer).padStart(2, '0'), W / 2, 82);

    // P1 Health Bar (SF2 classic: drains from outside toward center!)
    const p1X = W / 2 - 38 - barW;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(p1X, topY, barW, barH);
    const p1DispW = (barW * p1.displayHp) / 100;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(p1X + (barW - p1DispW), topY, p1DispW, barH);
    const p1HpW = (barW * p1.hp) / 100;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(p1X + (barW - p1HpW), topY, p1HpW, barH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(p1X, topY, barW, barH);

    // P2 Health Bar (drains from outside toward center!)
    const p2X = W / 2 + 38;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(p2X, topY, barW, barH);
    const p2DispW = (barW * p2.displayHp) / 100;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(p2X, topY, p2DispW, barH);
    const p2HpW = (barW * p2.hp) / 100;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(p2X, topY, p2HpW, barH);
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(p2X, topY, barW, barH);

    // Names & Victory Medals
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(p1.cfg.name, p1X, topY + 44);
    drawWinMedals(p1X + 130, topY + 38, p1.wins);

    ctx.textAlign = 'right';
    ctx.fillText(p2.cfg.name, p2X + barW, topY + 44);
    drawWinMedals(p2X + barW - 175, topY + 38, p2.wins);

    // Combo Counters
    if (p1.comboCount >= 2) {
      ctx.textAlign = 'left';
      ctx.font = '16px "Press Start 2P", monospace';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`${p1.comboCount} HITS!`, 46, 130);
    }
    if (p2.comboCount >= 2) {
      ctx.textAlign = 'right';
      ctx.font = '16px "Press Start 2P", monospace';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`${p2.comboCount} HITS!`, W - 46, 130);
    }

    // Super Combo Gauges
    drawSuperGauge(46, H - 30, 240, p1.energy, p1.cfg.barColor);
    drawSuperGauge(W - 286, H - 30, 240, p2.energy, p2.cfg.barColor);

    // Center Announcements
    if (announcement) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '32px "Press Start 2P", monospace';
      ctx.fillStyle = '#000';
      ctx.fillText(announcement, W / 2 + 4, H / 2 - 26);
      ctx.fillStyle = '#fde047';
      ctx.fillText(announcement, W / 2, H / 2 - 30);

      if (subAnnouncement) {
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(subAnnouncement, W / 2, H / 2 + 12);
      }
      ctx.restore();
    }

    if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fde047';
      ctx.font = '28px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSADO', W / 2, H / 2);
    }
  }

  function drawWinMedals(x, y, wins) {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 24, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < wins ? '#facc15' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (i < wins) {
        ctx.fillStyle = '#991b1b';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('V', x + i * 24, y + 3);
      }
    }
  }

  function drawSuperGauge(x, y, w, val, color) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, 15);
    const isMax = val >= 100;
    ctx.fillStyle = isMax ? (bgTick % 12 < 6 ? '#fde047' : '#f97316') : val >= 40 ? color : '#475569';
    ctx.fillRect(x, y, (w * val) / 100, 15);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 15);

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = isMax ? '#fde047' : val >= 40 ? '#e2e8f0' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(isMax ? 'SUPER COMBO MAX!' : val >= 40 ? 'SPECIAL READY' : 'SUPER', x, y - 6);
  }

  function drawProjectiles() {
    projectiles.forEach((pr) => {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      const dir = Math.sign(pr.vx);
      ctx.scale(dir, 1);

      if (pr.kind === 'sonicboom') {
        // Spinning golden crescent blade
        ctx.fillStyle = pr.outer;
        ctx.beginPath();
        ctx.ellipse(0, 0, pr.radius * 1.35, pr.radius * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pr.inner;
        ctx.beginPath();
        ctx.ellipse(4, 0, pr.radius * 0.9, pr.radius * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Classic Hadouken / Kikosho energy wave with comet tail
        ctx.fillStyle = pr.outer;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();
        // Tail
        ctx.beginPath();
        ctx.moveTo(0, -pr.radius * 0.85);
        ctx.lineTo(-pr.radius * 1.9, 0);
        ctx.lineTo(0, pr.radius * 0.85);
        ctx.closePath();
        ctx.fill();
        // Bright white/cyan core
        ctx.fillStyle = pr.inner;
        ctx.beginPath();
        ctx.arc(4, 0, pr.radius * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawEffects() {
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });

    // Classic Street Fighter starburst hit sparks
    hitSparks.forEach((sp) => {
      const progress = 1 - sp.life / sp.maxLife;
      const rad = 14 + progress * 26;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = sp.isBlock ? 3 : 4;
      if (sp.isBlock) {
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        for (let a = 0; a < 8; a++) {
          const ang = (a * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 6, Math.sin(ang) * 6);
          ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.font = '13px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }

  function render() {
    ctx.save();
    if (screenShake > 0) {
      const sx = (Math.random() - 0.5) * screenShake;
      const sy = (Math.random() - 0.5) * screenShake;
      ctx.translate(sx, sy);
    }

    drawStage();
    if (p1 && p2) {
      p1.draw();
      p2.draw();
      drawProjectiles();
      drawEffects();
      drawHUD();
    }
    ctx.restore();
  }

  function loop() {
    updateGame();
    render();
    requestAnimationFrame(loop);
  }

  // UI Events
  btnStartFight.addEventListener('click', startMatch);
  btnRematch.addEventListener('click', startMatch);
  btnBackMenu.addEventListener('click', () => {
    phase = 'menu';
    gameOverOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊 SOM: ON' : '🔇 SOM: OFF';
  });

  btnPause.addEventListener('click', () => {
    if (phase === 'fight' || phase === 'intro') {
      paused = !paused;
      btnPause.textContent = paused ? '▶ CONTINUAR' : '⏸ PAUSAR';
    }
  });

  btnReset.addEventListener('click', () => {
    phase = 'menu';
    paused = false;
    btnPause.textContent = '⏸ PAUSAR';
    gameOverOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  btnFullscreen.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await arcadeWrapper.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback silencioso
    }
  });

  document.addEventListener('fullscreenchange', () => {
    btnFullscreen.textContent = document.fullscreenElement ? '✕ SAIR CHEIA' : '⛶ TELA CHEIA';
  });

  loop();
})();
