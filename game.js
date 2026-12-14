(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const menuOverlay = document.getElementById('menuOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const winnerTitle = document.getElementById('winnerTitle');
  const finalScoreText = document.getElementById('finalScoreText');

  const tab1P = document.getElementById('tab1P');
  const tab2P = document.getElementById('tab2P');
  const cardLula = document.getElementById('cardLula');
  const cardBolso = document.getElementById('cardBolso');
  const tagLula = document.getElementById('tagLula');
  const tagBolso = document.getElementById('tagBolso');
  const btnStartFight = document.getElementById('btnStartFight');

  const btnRematch = document.getElementById('btnRematch');
  const btnBackMenu = document.getElementById('btnBackMenu');
  const btnSound = document.getElementById('btnSound');
  const btnPause = document.getElementById('btnPause');
  const btnReset = document.getElementById('btnReset');

  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = 468;
  const GRAVITY = 0.78;
  const ROUND_TIME = 99;

  // Selection state
  let selectedMode = '1p'; // '1p' | '2p'
  let selectedP1Char = 'lula'; // 'lula' | 'bolsonaro'

  function refreshSelectUI() {
    tab1P.classList.toggle('active', selectedMode === '1p');
    tab2P.classList.toggle('active', selectedMode === '2p');

    const p2Label = selectedMode === '1p' ? 'CPU' : 'P2';
    const lulaIsP1 = selectedP1Char === 'lula';

    cardLula.classList.toggle('selected', lulaIsP1);
    cardBolso.classList.toggle('selected', !lulaIsP1);

    tagLula.textContent = lulaIsP1 ? 'P1' : p2Label;
    tagLula.classList.toggle('cpu-tag', !lulaIsP1);

    tagBolso.textContent = !lulaIsP1 ? 'P1' : p2Label;
    tagBolso.classList.toggle('cpu-tag', lulaIsP1);
  }

  tab1P.addEventListener('click', () => {
    selectedMode = '1p';
    refreshSelectUI();
  });

  tab2P.addEventListener('click', () => {
    selectedMode = '2p';
    refreshSelectUI();
  });

  cardLula.addEventListener('click', () => {
    selectedP1Char = 'lula';
    refreshSelectUI();
  });

  cardBolso.addEventListener('click', () => {
    selectedP1Char = 'bolsonaro';
    refreshSelectUI();
  });

  refreshSelectUI();

  // Audio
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
    punch: () => playTone(210, 0.08, 'square', 0.14, 70),
    kick: () => playTone(160, 0.11, 'sawtooth', 0.15, 55),
    block: () => playTone(520, 0.06, 'triangle', 0.12, 300),
    meatThrow: () => {
      playTone(340, 0.12, 'triangle', 0.16, 560);
      setTimeout(() => playTone(480, 0.14, 'square', 0.1, 220), 65);
    },
    jacareRoar: () => {
      playTone(130, 0.28, 'sawtooth', 0.2, 65);
      setTimeout(() => playTone(190, 0.22, 'square', 0.15, 75), 90);
    },
    ko: () => {
      playTone(180, 0.45, 'sawtooth', 0.2, 42);
      setTimeout(() => playTone(120, 0.5, 'square', 0.15, 35), 140);
    },
    round: () => {
      playTone(440, 0.12, 'square', 0.12);
      setTimeout(() => playTone(660, 0.2, 'square', 0.14), 140);
    },
  };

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

  // Touch buttons
  document.querySelectorAll('#touchControls button').forEach((btn) => {
    const code = btn.dataset.key;
    const press = (e) => {
      e.preventDefault();
      if (!keys[code]) justPressed[code] = true;
      keys[code] = true;
    };
    const release = (e) => {
      e.preventDefault();
      keys[code] = false;
    };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
  });

  const CHARACTERS = {
    lula: {
      id: 'lula',
      name: 'LULA',
      primary: '#d90429',
      secondary: '#ffffff',
      accent: '#ffd700',
      suit: '#1d2433',
      tie: '#ef233c',
      skin: '#f1c29b',
      hair: '#d9dde5',
      hasBeard: true,
      specialName: 'PICANHA VOADORA!',
      superName: 'CHURRASCÃO SUPREMO!',
    },
    bolsonaro: {
      id: 'bolsonaro',
      name: 'BOLSONARO',
      primary: '#009c3b',
      secondary: '#ffdf00',
      accent: '#002776',
      suit: '#182438',
      tie: '#009c3b',
      skin: '#f4c7a1',
      hair: '#8d7b68',
      hasBeard: false,
      specialName: 'MODO JACARÉ!',
      superName: 'JACARÉ SUPREMO!',
    },
  };

  class Fighter {
    constructor(config, x, facing, isCPU = false, slot = 1) {
      this.cfg = config;
      this.slot = slot;
      this.isCPU = isCPU;
      this.reset(x, facing);
      this.wins = 0;
    }

    reset(x, facing) {
      this.x = x;
      this.y = GROUND_Y;
      this.vx = 0;
      this.vy = 0;
      this.w = 64;
      this.h = 132;
      this.facing = facing;
      this.hp = 100;
      this.displayHp = 100;
      this.energy = 40; // Starts with 1 special ready to test right away!
      this.state = 'idle'; // idle, walk, jump, crouch, punch, kick, special, jacare, hurt, ko, win
      this.stateTimer = 0;
      this.attackHitApplied = false;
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
        this.state === 'jacare'
      );
    }

    getHurtbox() {
      if (this.state === 'jacare') {
        const scale = this.isSuperSpecial ? 1.25 : 1;
        return {
          x: this.x - 52 * scale,
          y: this.y - 54 * scale,
          w: 104 * scale,
          h: 54 * scale,
        };
      }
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
          y: this.y - 104,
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
          x: this.facing === 1 ? this.x + 22 : this.x - 88,
          y: this.y - 68,
          w: 66,
          h: 32,
          damage: 12,
          knockback: 11,
          energyGain: 13,
          type: 'kick',
        };
      }
      if (this.state === 'jacare' && this.stateTimer >= 8) {
        const scale = this.isSuperSpecial ? 1.25 : 1;
        return {
          x: this.facing === 1 ? this.x + 8 : this.x - 82 * scale,
          y: this.y - 58 * scale,
          w: 76 * scale,
          h: 50 * scale,
          damage: this.isSuperSpecial ? 25 : 16,
          knockback: this.isSuperSpecial ? 17 : 12,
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
        this.stateTimer = 18;
        this.cooldown = 20;
        this.attackHitApplied = false;
        SFX.punch();
      } else if (type === 'kick') {
        this.state = 'kick';
        this.stateTimer = 24;
        this.cooldown = 26;
        this.attackHitApplied = false;
        SFX.kick();
      } else if (type === 'special' && this.energy >= 40) {
        const isSuper = this.energy >= 100;
        this.energy = isSuper ? 0 : this.energy - 40;
        this.isSuperSpecial = isSuper;
        this.attackHitApplied = false;

        if (this.cfg.id === 'lula') {
          // LULA: Joga carne (picanha giratória)
          this.state = 'special';
          this.stateTimer = 24;
          this.cooldown = 30;
          SFX.meatThrow();

          const spawnMeat = (vyOffset = 0, speedBoost = 0, sizeMult = 1, dmg = 15) => {
            projectiles.push({
              owner: this,
              kind: 'meat',
              x: this.x + this.facing * 42,
              y: this.y - 86,
              vx: this.facing * (9.2 + speedBoost),
              vy: vyOffset,
              radius: Math.round(22 * sizeMult),
              damage: dmg,
              knockback: isSuper ? 14 : 10,
              rotation: 0,
              spin: this.facing * 0.24,
              isSuper,
              life: 115,
            });
          };

          if (isSuper) {
            // Churrascão Supremo: 1 picanha gigante + 2 bifes
            spawnMeat(0, 2.2, 1.45, 16);
            spawnMeat(-2.2, 0.8, 0.9, 8);
            spawnMeat(1.6, 1.0, 0.9, 8);
          } else {
            spawnMeat(0, 0, 1.05, 15);
          }

          spawnParticles(this.x + this.facing * 35, this.y - 85, '#f97316', 12);
          spawnBannerText(
            isSuper ? this.cfg.superName : this.cfg.specialName,
            this.x,
            this.y - 150,
            isSuper ? '#ffd700' : '#ff4d4d'
          );
        } else {
          // BOLSONARO: Vira Jacaré e dá investida com mordida
          this.state = 'jacare';
          this.stateTimer = isSuper ? 44 : 34;
          this.cooldown = isSuper ? 48 : 38;
          this.vx = this.facing * (isSuper ? 11.5 : 8.8);
          SFX.jacareRoar();

          spawnParticles(this.x, this.y - 50, '#22c55e', 20);
          spawnParticles(this.x, this.y - 50, '#ffd700', 10);
          spawnBannerText(
            isSuper ? this.cfg.superName : this.cfg.specialName,
            this.x,
            this.y - 145,
            isSuper ? '#ffd700' : '#4ade80'
          );
        }
      }
    }

    takeHit(damage, knockback, fromDir, hitType) {
      if (this.state === 'ko') return;
      const isBlocking = this.blocking && this.facing !== fromDir && this.isGrounded;
      const finalDamage = isBlocking ? Math.max(2, Math.round(damage * 0.25)) : damage;
      this.hp = Math.max(0, this.hp - finalDamage);
      this.energy = Math.min(100, this.energy + 8);

      if (isBlocking) {
        SFX.block();
        this.vx = fromDir * (knockback * 0.4);
        spawnParticles(this.x + this.facing * 20, this.y - 80, '#60a5fa', 8);
        spawnBannerText('DEFESA!', this.x, this.y - 140, '#93c5fd');
      } else {
        hitstopFrames = hitType === 'special' ? 7 : 4;
        screenShake = hitType === 'special' ? 11 : 6;
        // Jacaré super has brief super armor unless KO'd
        if (!(this.state === 'jacare' && this.isSuperSpecial && this.hp > 0)) {
          this.state = 'hurt';
          this.stateTimer = 16;
          this.vx = fromDir * knockback;
          if (!this.isGrounded) this.vy = -5;
        }
        spawnParticles(this.x, this.y - 85, '#ffdf00', 14);
        spawnBannerText(`-${finalDamage}`, this.x, this.y - 138, '#ff4d4d');
      }

      if (this.hp <= 0) {
        this.state = 'ko';
        this.vx = fromDir * 10;
        this.vy = -8;
        SFX.ko();
      }
    }

    update(opponent, allowControl) {
      this.animTick++;
      this.displayHp += (this.hp - this.displayHp) * 0.15;
      if (this.cooldown > 0) this.cooldown--;
      if (this.comboTimer > 0) {
        this.comboTimer--;
        if (this.comboTimer === 0) this.comboCount = 0;
      }

      // Face opponent when not attacking or hurt
      if (this.state !== 'hurt' && this.state !== 'ko' && !this.isAttacking) {
        this.facing = opponent.x >= this.x ? 1 : -1;
      }

      this.blocking = false;

      if (this.stateTimer > 0) {
        this.stateTimer--;

        // Maintain jacaré dash velocity and trail particles
        if (this.state === 'jacare') {
          if (this.stateTimer > 10) {
            this.vx = this.facing * (this.isSuperSpecial ? 10.5 : 8.2);
            if (this.animTick % 3 === 0) {
              spawnParticles(
                this.x - this.facing * 40,
                this.y - 18,
                this.isSuperSpecial ? '#ffd700' : '#22c55e',
                2
              );
            }
          } else {
            this.vx *= 0.8;
          }
        }

        if (this.stateTimer === 0 && this.state !== 'ko' && this.state !== 'win') {
          if (this.state === 'jacare') {
            spawnParticles(this.x, this.y - 50, '#4ade80', 14);
          }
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

      // Physics
      this.x += this.vx;
      this.y += this.vy;

      if (!this.isGrounded) {
        this.vy += GRAVITY;
      } else {
        this.y = GROUND_Y;
        this.vy = 0;
        if (this.state === 'jump') this.state = 'idle';
      }

      // Friction when not actively walking or jacaré dashing
      if (this.state !== 'walk' && this.state !== 'jacare') {
        this.vx *= 0.8;
        if (Math.abs(this.vx) < 0.2) this.vx = 0;
      }

      // Arena bounds
      const margin = this.state === 'jacare' ? 70 : 54;
      this.x = Math.max(margin, Math.min(W - margin, this.x));

      // Push apart if overlapping
      const minSep = 54;
      const dx = opponent.x - this.x;
      if (Math.abs(dx) < minSep && Math.abs(this.y - opponent.y) < 90) {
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
        if (this.state !== 'jacare') this.vx *= 0.7;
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
        this.vy = -16.5;
        this.y -= 1;
        this.state = 'jump';
      }

      const speed = 5.4;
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
        if (this.state !== 'jacare') this.vx *= 0.7;
        return;
      }

      const dist = Math.abs(opponent.x - this.x);
      const dir = opponent.x >= this.x ? 1 : -1;

      // Jump over incoming meat projectile
      const incomingProj = projectiles.find(
        (p) => p.owner !== this && Math.abs(p.x - this.x) < 155 && Math.sign(p.vx) === -dir
      );
      if (incomingProj && this.isGrounded && Math.random() < 0.18) {
        this.vy = -16.5;
        this.y -= 1;
        this.state = 'jump';
        return;
      }

      // Block if opponent attacks nearby
      if (opponent.isAttacking && dist < 125 && this.isGrounded && Math.random() < 0.32) {
        this.state = 'crouch';
        this.blocking = true;
        this.vx = 0;
        return;
      }

      this.aiThinkTimer--;
      if (this.aiThinkTimer <= 0) {
        this.aiThinkTimer = 10 + Math.floor(Math.random() * 14);

        // Bolsonaro CPU uses jacaré dash at medium range; Lula CPU throws meat at mid/long range
        if (this.cfg.id === 'bolsonaro' && dist > 110 && dist < 320 && this.energy >= 40 && Math.random() < 0.4) {
          this.startAttack('special');
          return;
        }
        if (this.cfg.id === 'lula' && dist > 200 && this.energy >= 40 && Math.random() < 0.42) {
          this.startAttack('special');
          return;
        }

        if (dist < 95) {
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

      if (dist > 90) {
        this.vx = dir * 4.3;
        if (this.isGrounded) this.state = 'walk';
      } else if (dist < 62) {
        this.vx = -dir * 2.5;
        if (this.isGrounded) this.state = 'walk';
      } else {
        this.vx = 0;
        if (this.isGrounded) this.state = 'idle';
      }
    }

    drawJacare() {
      const scale = this.isSuperSpecial ? 1.25 : 1;
      const chomp = Math.abs(Math.sin(this.animTick * 0.45)) * 12;
      const tailWag = Math.sin(this.animTick * 0.5) * 6;

      ctx.save();
      ctx.scale(scale, scale);

      // Super aura
      if (this.isSuperSpecial) {
        ctx.fillStyle = 'rgba(255, 215, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, -28, 78, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tail
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(-40, -28);
      ctx.lineTo(-82, -20 + tailWag);
      ctx.lineTo(-42, -10);
      ctx.closePath();
      ctx.fill();

      // Main scaly body
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-44, -40, 82, 28);

      // Yellow/light belly
      ctx.fillStyle = '#bef264';
      ctx.fillRect(-38, -16, 70, 8);

      // Dorsal spikes / ridges
      ctx.fillStyle = '#14532d';
      for (let sx = -38; sx <= 22; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx, -40);
        ctx.lineTo(sx + 6, -50);
        ctx.lineTo(sx + 12, -40);
        ctx.closePath();
        ctx.fill();
      }

      // Legs
      const legMove = Math.sin(this.animTick * 0.6) * 8;
      ctx.fillStyle = '#15803d';
      ctx.fillRect(-32 + legMove, -14, 14, 14);
      ctx.fillRect(14 - legMove, -14, 14, 14);

      // Head / Upper Jaw (snapping!)
      ctx.save();
      ctx.translate(34, -30);
      ctx.rotate(-chomp * 0.025);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, -14, 44, 16);
      // Nostril
      ctx.fillStyle = '#052e16';
      ctx.fillRect(36, -12, 4, 4);
      // Eye ridge + fierce yellow eye
      ctx.fillStyle = '#15803d';
      ctx.fillRect(4, -20, 14, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(8, -18, 7, 6);
      ctx.fillStyle = '#000';
      ctx.fillRect(12, -17, 3, 4);
      // Upper teeth
      ctx.fillStyle = '#ffffff';
      for (let tx = 8; tx <= 36; tx += 8) {
        ctx.fillRect(tx, 2, 4, 5);
      }
      ctx.restore();

      // Lower Jaw
      ctx.save();
      ctx.translate(34, -20);
      ctx.rotate(chomp * 0.02);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 40, 10);
      // Lower teeth
      ctx.fillStyle = '#ffffff';
      for (let tx = 10; tx <= 34; tx += 8) {
        ctx.fillRect(tx, -4, 4, 4);
      }
      ctx.restore();

      ctx.restore();
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 4, this.state === 'jacare' ? 56 : 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(this.facing, 1);

      // Bolsonaro Jacaré Transformation!
      if (this.state === 'jacare') {
        this.drawJacare();
        ctx.restore();
        return;
      }

      const crouchOffset = this.state === 'crouch' ? 28 : 0;
      const bob =
        this.state === 'idle'
          ? Math.sin(this.animTick * 0.15) * 2.5
          : this.state === 'walk'
            ? Math.sin(this.animTick * 0.35) * 4
            : 0;

      if (this.state === 'ko') {
        ctx.translate(0, -18);
        ctx.rotate(-Math.PI / 2);
      } else if (this.state === 'hurt') {
        ctx.rotate(-0.14);
      }

      const bodyY = -98 + crouchOffset + bob;

      // Legs
      const legSwing = this.state === 'walk' ? Math.sin(this.animTick * 0.35) * 12 : 0;
      ctx.fillStyle = '#111827';
      ctx.fillRect(-16 - legSwing * 0.4, -42 + crouchOffset * 0.5, 14, 42 - crouchOffset * 0.5);

      if (this.state === 'kick') {
        ctx.save();
        ctx.translate(8, -46 + crouchOffset * 0.5);
        ctx.rotate(-0.15);
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, -8, 52, 16);
        ctx.fillStyle = '#05070c';
        ctx.fillRect(46, -10, 14, 18);
        ctx.restore();
      } else {
        ctx.fillRect(2 + legSwing * 0.4, -42 + crouchOffset * 0.5, 14, 42 - crouchOffset * 0.5);
        ctx.fillStyle = '#05070c';
        ctx.fillRect(-18 - legSwing * 0.4, -8, 18, 8);
        ctx.fillRect(2 + legSwing * 0.4, -8, 18, 8);
      }

      // Torso (Suit)
      ctx.fillStyle = this.cfg.suit;
      ctx.fillRect(-22, bodyY, 44, 58 - crouchOffset * 0.4);

      // White shirt V
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-7, bodyY);
      ctx.lineTo(7, bodyY);
      ctx.lineTo(0, bodyY + 22);
      ctx.closePath();
      ctx.fill();

      // Tie
      ctx.fillStyle = this.cfg.tie;
      ctx.fillRect(-3, bodyY + 4, 6, 30);

      // Accent stripe
      ctx.fillStyle = this.cfg.accent;
      ctx.fillRect(-22, bodyY + 2, 44, 4);

      // Head
      const headY = bodyY - 34;
      ctx.fillStyle = this.cfg.skin;
      ctx.fillRect(-16, headY, 32, 32);

      // Hair & Beard
      ctx.fillStyle = this.cfg.hair;
      if (this.cfg.id === 'lula') {
        ctx.fillRect(-17, headY - 4, 34, 10);
        ctx.fillRect(-17, headY, 5, 14);
        ctx.fillRect(-15, headY + 19, 30, 14);
        ctx.fillStyle = '#bfc6d4';
        ctx.fillRect(-11, headY + 24, 22, 9);
      } else {
        ctx.fillRect(-17, headY - 5, 34, 11);
        ctx.fillRect(-17, headY + 2, 7, 10);
        ctx.fillStyle = '#a3917e';
        ctx.fillRect(-6, headY - 5, 18, 6);
      }

      // Eyes & brow
      ctx.fillStyle = '#111';
      ctx.fillRect(4, headY + 12, 4, 4);
      ctx.fillRect(-4, headY + 12, 4, 4);
      ctx.fillStyle = '#333';
      ctx.fillRect(-6, headY + 9, 16, 2);

      // Arms
      ctx.fillStyle = this.cfg.suit;
      if (this.state === 'punch') {
        ctx.fillRect(6, bodyY + 8, 48, 14);
        ctx.fillStyle = this.cfg.skin;
        ctx.fillRect(50, bodyY + 7, 15, 16);
      } else if (this.state === 'special') {
        // Throwing meat pose
        ctx.fillRect(8, bodyY + 6, 36, 15);
        ctx.fillStyle = this.cfg.skin;
        ctx.fillRect(42, bodyY + 5, 14, 16);
      } else if (this.blocking) {
        ctx.fillRect(6, bodyY + 4, 16, 28);
        ctx.fillStyle = this.cfg.skin;
        ctx.fillRect(10, bodyY - 2, 12, 12);
      } else {
        ctx.fillRect(10, bodyY + 12, 16, 24);
        ctx.fillStyle = this.cfg.skin;
        ctx.fillRect(18, bodyY + 10, 12, 12);
      }

      if (this.state === 'win') {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.strokeRect(-28, headY - 10, 56, 146);
      }

      ctx.restore();
    }
  }

  // Game state
  let p1 = null;
  let p2 = null;
  let roundNumber = 1;
  let roundTimer = ROUND_TIME;
  let timerAcc = 0;
  let phase = 'menu'; // menu, intro, fight, roundOver, matchOver
  let phaseTimer = 0;
  let announcement = '';
  let subAnnouncement = '';
  let paused = false;
  let hitstopFrames = 0;
  let screenShake = 0;

  let projectiles = [];
  let particles = [];
  let floatingTexts = [];

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 9 - 2,
        life: 16 + Math.random() * 14,
        size: 3 + Math.random() * 5,
        color,
      });
    }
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
    const p1Cfg = CHARACTERS[selectedP1Char];
    const p2Cfg = CHARACTERS[selectedP1Char === 'lula' ? 'bolsonaro' : 'lula'];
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
    floatingTexts = [];
    roundTimer = ROUND_TIME;
    timerAcc = 0;
    phase = 'intro';
    phaseTimer = 105;
    announcement = roundNumber === 3 ? 'FINAL ROUND!' : `ROUND ${roundNumber}`;
    subAnnouncement = 'PREPARE-SE!';
    SFX.round();
  }

  function finishRound(winner) {
    phase = 'roundOver';
    phaseTimer = 135;
    if (winner === p1) {
      p1.wins++;
      p1.state = 'win';
      announcement = `${p1.cfg.name} VENCEU O ROUND!`;
      subAnnouncement = p2.hp === 0 ? 'K.O.!' : 'TEMPO ESGOTADO!';
    } else if (winner === p2) {
      p2.wins++;
      p2.state = 'win';
      announcement = `${p2.cfg.name} VENCEU O ROUND!`;
      subAnnouncement = p1.hp === 0 ? 'K.O.!' : 'TEMPO ESGOTADO!';
    } else {
      announcement = 'EMPATE NO ROUND!';
      subAnnouncement = 'DOUBLE K.O.!';
    }
  }

  function checkCollisions() {
    // Melee & Jacaré Dash hits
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
          attacker.comboTimer = 55;
          defender.takeHit(hb.damage, hb.knockback, attacker.facing, hb.type);
        }
      }
    });

    // Meat Projectiles (Lula)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx;
      pr.y += pr.vy || 0;
      pr.rotation += pr.spin || 0;
      pr.life--;

      // Barbecue smoke trail
      if (pr.life % 4 === 0) {
        particles.push({
          x: pr.x - Math.sign(pr.vx) * 10,
          y: pr.y + (Math.random() - 0.5) * 10,
          vx: -Math.sign(pr.vx) * 0.8,
          vy: -1.2 - Math.random(),
          life: 16,
          size: 5,
          color: pr.isSuper ? 'rgba(255, 215, 0, 0.7)' : 'rgba(226, 232, 240, 0.65)',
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
        target.takeHit(pr.damage, pr.knockback, Math.sign(pr.vx), 'special');
        spawnParticles(pr.x, pr.y, '#ef4444', 12);
        spawnParticles(pr.x, pr.y, '#fef08a', 8);
        projectiles.splice(i, 1);
        continue;
      }

      if (pr.life <= 0 || pr.x < -50 || pr.x > W + 50 || pr.y > GROUND_Y + 20) {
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
            p1.wins === p2.wins ? 'EMPATE HISTÓRICO!' : `${champ.cfg.name} VENCEU A LUTA!`;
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
      pt.vy += 0.25;
      pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.life--;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    for (const k in justPressed) justPressed[k] = false;
  }

  // Stage Rendering — Praça dos Três Poderes / Congresso Nacional
  let bgTick = 0;
  function drawStage() {
    bgTick++;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#1e3a5f');
    sky.addColorStop(0.85, '#c2410c');
    sky.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND_Y);

    ctx.fillStyle = 'rgba(255, 220, 100, 0.85)';
    ctx.beginPath();
    ctx.arc(W / 2, 235, 62, 0, Math.PI * 2);
    ctx.fill();

    // Congresso Nacional
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(W / 2 - 44, 150, 34, 190);
    ctx.fillRect(W / 2 + 10, 150, 34, 190);
    ctx.fillRect(W / 2 - 10, 225, 20, 14);
    ctx.fillStyle = '#64748b';
    for (let y = 160; y < 320; y += 14) {
      ctx.fillRect(W / 2 - 40, y, 26, 5);
      ctx.fillRect(W / 2 + 14, y, 26, 5);
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(W / 2 - 220, 325, 440, 35);

    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(W / 2 - 125, 325, 48, Math.PI, 0);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(W / 2 + 125, 285, 52, 0, Math.PI);
    ctx.fill();

    // Bandeira do Brasil
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(110, 165, 5, 210);
    const wave = Math.sin(bgTick * 0.1) * 4;
    ctx.fillStyle = '#009c3b';
    ctx.fillRect(115, 170 + wave * 0.3, 68, 44);
    ctx.fillStyle = '#ffdf00';
    ctx.beginPath();
    ctx.moveTo(149, 176 + wave * 0.3);
    ctx.lineTo(176, 192 + wave * 0.3);
    ctx.lineTo(149, 208 + wave * 0.3);
    ctx.lineTo(122, 192 + wave * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#002776';
    ctx.beginPath();
    ctx.arc(149, 192 + wave * 0.3, 10, 0, Math.PI * 2);
    ctx.fill();

    // Plateia
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 360, W, 38);
    for (let x = 20; x < W; x += 28) {
      const jump = Math.abs(Math.sin(bgTick * 0.12 + x)) * 6;
      ctx.beginPath();
      ctx.arc(x, 366 - jump, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 7, 372 - jump, 14, 24);
    }

    // Chão
    const floorGrad = ctx.createLinearGradient(0, 396, 0, H);
    floorGrad.addColorStop(0, '#475569');
    floorGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 396, W, H - 396);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.lineTo(W, 396);
    ctx.moveTo(0, GROUND_Y + 8);
    ctx.lineTo(W, GROUND_Y + 8);
    ctx.stroke();

    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 95, 396);
      ctx.lineTo(W / 2 + i * 165, H);
      ctx.stroke();
    }
  }

  function drawHUD() {
    if (!p1 || !p2) return;

    const barW = 360;
    const barH = 24;
    const topY = 24;

    // Timer
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 36, 16, 72, 46);
    ctx.strokeRect(W / 2 - 36, 16, 72, 46);

    ctx.fillStyle = roundTimer <= 15 ? '#ef4444' : '#ffd700';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(roundTimer).padStart(2, '0'), W / 2, 47);

    // P1 Health
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(46, topY, barW, barH);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(46, topY, (barW * p1.displayHp) / 100, barH);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(46, topY, (barW * p1.hp) / 100, barH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(46, topY, barW, barH);

    // P2 Health
    const p2X = W - 46 - barW;
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(p2X, topY, barW, barH);
    const p2DispW = (barW * p2.displayHp) / 100;
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(p2X + (barW - p2DispW), topY, p2DispW, barH);
    const p2HpW = (barW * p2.hp) / 100;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(p2X + (barW - p2HpW), topY, p2HpW, barH);
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(p2X, topY, barW, barH);

    // Names & Wins
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(p1.cfg.name, 46, topY + 46);
    drawWinDots(46 + 150, topY + 40, p1.wins);

    ctx.textAlign = 'right';
    ctx.fillText(p2.cfg.name, W - 46, topY + 46);
    drawWinDots(W - 46 - 190, topY + 40, p2.wins);

    // Energy Bars
    const p1Label = p1.cfg.id === 'lula' ? 'CARNE' : 'JACARÉ';
    const p2Label = p2.cfg.id === 'lula' ? 'CARNE' : 'JACARÉ';
    drawEnergyBar(46, H - 30, 220, p1.energy, p1.cfg.primary, p1Label);
    drawEnergyBar(W - 266, H - 30, 220, p2.energy, p2.cfg.primary, p2Label);

    ctx.textAlign = 'center';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`ROUND ${roundNumber}/3`, W / 2, 78);

    if (announcement) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '30px "Press Start 2P", monospace';
      ctx.fillStyle = '#000';
      ctx.fillText(announcement, W / 2 + 4, H / 2 - 26);
      ctx.fillStyle = '#ffd700';
      ctx.fillText(announcement, W / 2, H / 2 - 30);

      if (subAnnouncement) {
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillStyle = '#fff';
        ctx.fillText(subAnnouncement, W / 2, H / 2 + 12);
      }
      ctx.restore();
    }

    if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd700';
      ctx.font = '28px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSADO', W / 2, H / 2);
    }
  }

  function drawWinDots(x, y, wins) {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 22, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = i < wins ? '#ffd700' : '#334155';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawEnergyBar(x, y, w, val, color, label) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = val >= 100 ? '#ffd700' : val >= 40 ? color : '#475569';
    ctx.fillRect(x, y, (w * val) / 100, 14);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 14);

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = val >= 40 ? '#ffd700' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(val >= 100 ? `SUPER ${label}!` : val >= 40 ? `${label} PRONTO!` : label, x, y - 5);
  }

  // Draw Lula's Spinning Steak / Picanha Projectile
  function drawMeatProjectile(pr) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.rotation);

    const r = pr.radius;

    // Super glow
    if (pr.isSuper) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fat cap / outer seared crust
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Seared brown border
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Juicy red/brown meat interior
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(-r * 0.08, r * 0.06, r * 0.92, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grill marks
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.3);
    ctx.lineTo(-r * 0.15, r * 0.35);
    ctx.moveTo(0, -r * 0.32);
    ctx.lineTo(r * 0.32, r * 0.32);
    ctx.stroke();

    // White bone piece
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.08, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.08, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawProjectiles() {
    projectiles.forEach((pr) => {
      drawMeatProjectile(pr);
    });
  }

  function drawEffects() {
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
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
    btnSound.textContent = soundEnabled ? '🔊 SOM: LIGADO' : '🔇 SOM: MUDO';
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

  loop();
})();
