/**
 * ADABALA PUSHKARAN — JAVASCRIPT MOTION & 3D WEBGL ENGINE
 * Powered by Three.js, GSAP, and Lenis Smooth Scrolling
 * Awwwards-Tier Animations, Interactive Particle Physics, and Living Circuit Motion
 */

document.addEventListener('DOMContentLoaded', () => {
  initLenisSmoothScroll();
  initCursorDotAndStardustTrail();
  initThreeWebGLCenterpiece();
  initScrambleText();
  initLiveHudTelemetry();
  initLiquidButtonsAndMagnets();
  initModals();
  initSoundEngine();
  initPhotoUploader();
  initCopyToClipboard();
  initContactForm();
  initMobileMenu();
  initProjectFilters();
  initProjectScrollAnimations();
  initAboutAnimations();
  initScrollProgressAndNavSpy();
  initAchievementsAnimations();
  initSkillsAnimations();
  initTechnicalProficiencyGauges();
  initContactAnimations();
  initResumeModal();
  initHorizontalShowcaseEngine();
});

/* ==========================================================================
   1. LENIS BUTTERY SMOOTH SCROLL ENGINE
   ========================================================================== */
let globalLenis = null;

function initLenisSmoothScroll() {
  if (typeof Lenis === 'undefined') return;

  try {
    globalLenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.8,
      infinite: false
    });

    // Synchronize Lenis with GSAP ScrollTrigger if available
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      globalLenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        globalLenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        globalLenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Anchor link smooth scroll hijacking
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId && targetId !== '#') {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            globalLenis.scrollTo(targetEl, { offset: -70, duration: 1.2 });
          }
        }
      });
    });
  } catch (err) {
    console.warn('Lenis scroll init fallback to native scroll', err);
  }
}

/* ==========================================================================
   2. CUSTOM CURSOR DOT & STARDUST PARTICLE TRAIL ENGINE
   ========================================================================== */
function initCursorDotAndStardustTrail() {
  const dot = document.getElementById('cursorDot');
  const canvas = document.getElementById('cursorTrailCanvas');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!isFinePointer) {
    if (dot) dot.style.display = 'none';
    if (canvas) canvas.style.display = 'none';
    return;
  }

  // 1. Follower Dot
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let dotX = mouseX;
  let dotY = mouseY;
  let isMoving = false;
  let moveTimeout = null;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMoving = true;
    if (dot) dot.style.opacity = '1';
    clearTimeout(moveTimeout);
    moveTimeout = setTimeout(() => { isMoving = false; }, 80);

    // Spawn trail embers
    if (Math.random() < 0.6) {
      spawnTrailParticle(mouseX, mouseY);
    }
  });

  document.addEventListener('mouseleave', () => {
    if (dot) dot.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    if (dot) dot.style.opacity = '1';
  });

  function renderCursor() {
    dotX += (mouseX - dotX) * 0.28;
    dotY += (mouseY - dotY) * 0.28;

    if (dot) {
      dot.style.left = `${dotX}px`;
      dot.style.top = `${dotY}px`;
    }

    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);

  // Hover scale on interactive elements
  const interactives = document.querySelectorAll(
    'a, button, input, textarea, .liquid-btn, .project-row-item, .circuit-card, .achieve-card, .skill-pill, .spec-cell, .logo-mark'
  );
  interactives.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (dot) {
        dot.style.width = '14px';
        dot.style.height = '14px';
        dot.style.backgroundColor = 'var(--accent-cyan)';
        dot.style.boxShadow = '0 0 16px rgba(0, 242, 254, 0.9), 0 0 30px rgba(0, 242, 254, 0.4)';
      }
    });
    el.addEventListener('mouseleave', () => {
      if (dot) {
        dot.style.width = '6px';
        dot.style.height = '6px';
        dot.style.backgroundColor = '#ffffff';
        dot.style.boxShadow = '0 0 10px rgba(255, 255, 255, 0.8)';
      }
    });
  });

  // 2. Stardust Canvas Embers & Click Burst
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const palette = ['#00f2fe', '#38bdf8', '#a855f7', '#ffffff'];

  function spawnTrailParticle(x, y) {
    if (particles.length > 70) return;
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8 - 0.3,
      size: Math.random() * 2.2 + 0.8,
      alpha: 0.8,
      decay: Math.random() * 0.025 + 0.02,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }

  function spawnClickBurst(x, y) {
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      const speed = Math.random() * 3.5 + 1.5;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2.8 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.025,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  window.addEventListener('click', (e) => {
    spawnClickBurst(e.clientX, e.clientY);
  });

  function renderTrail() {
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(renderTrail);
  }
  requestAnimationFrame(renderTrail);
}

/* ==========================================================================
   3. ADVANCED 3D CELESTIAL WEBGL STAGE (Three.js)
   ========================================================================== */
function initThreeWebGLCenterpiece() {
  const canvas = document.getElementById('webglCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 7.5;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Holographic Master Pivot
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Geometry Mode Groups
  const celestialGroup = new THREE.Group();
  const quantumGroup = new THREE.Group();
  const matrixGroup = new THREE.Group();
  rootGroup.add(celestialGroup);
  rootGroup.add(quantumGroup);
  rootGroup.add(matrixGroup);

  // 1. CELESTIAL MODE: Outer Wireframe + Faceted Core + Node Points + Dual Orbiting Rings
  const outerGeo = new THREE.IcosahedronGeometry(2.35, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.38
  });
  const wireMesh = new THREE.Mesh(outerGeo, wireMat);
  celestialGroup.add(wireMesh);

  const nodeMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.08,
    transparent: true,
    opacity: 0.95
  });
  const nodePoints = new THREE.Points(outerGeo, nodeMat);
  celestialGroup.add(nodePoints);

  const ringGeo1 = new THREE.TorusGeometry(3.05, 0.02, 16, 100);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    transparent: true,
    opacity: 0.55
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.x = Math.PI / 3;
  celestialGroup.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(3.4, 0.02, 16, 100);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.45
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.y = Math.PI / 4;
  celestialGroup.add(ring2);

  const coreGeo = new THREE.IcosahedronGeometry(1.85, 1);
  const coreMat = new THREE.MeshPhongMaterial({
    color: 0x050811,
    emissive: 0x011224,
    specular: 0x00f2fe,
    shininess: 95,
    flatShading: true,
    transparent: true,
    opacity: 0.88
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  celestialGroup.add(coreMesh);

  // 2. QUANTUM MODE: Interlocking Torus Knot + Neon Halo Orbit
  const knotGeo = new THREE.TorusKnotGeometry(1.8, 0.4, 120, 24);
  const knotMat = new THREE.MeshPhongMaterial({
    color: 0x050b18,
    emissive: 0x07152b,
    specular: 0x00f2fe,
    shininess: 90,
    flatShading: true,
    transparent: true,
    opacity: 0.92
  });
  const knotMesh = new THREE.Mesh(knotGeo, knotMat);
  quantumGroup.add(knotMesh);

  const knotWireMat = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.4
  });
  const knotWireMesh = new THREE.Mesh(knotGeo, knotWireMat);
  quantumGroup.add(knotWireMesh);

  const knotRingGeo = new THREE.TorusGeometry(3.2, 0.025, 16, 100);
  const knotRingMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.6
  });
  const knotRing = new THREE.Mesh(knotRingGeo, knotRingMat);
  knotRing.rotation.x = Math.PI / 2;
  quantumGroup.add(knotRing);

  // 3. MATRIX MODE: High-Density Geodesic Sphere + Pulsating Vertex Points
  const matrixGeo = new THREE.IcosahedronGeometry(2.35, 3);
  const matrixMat = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.42
  });
  const matrixMesh = new THREE.Mesh(matrixGeo, matrixMat);
  matrixGroup.add(matrixMesh);

  const matrixPointsMat = new THREE.PointsMaterial({
    color: 0xa855f7,
    size: 0.05,
    transparent: true,
    opacity: 0.85
  });
  const matrixPoints = new THREE.Points(matrixGeo, matrixPointsMat);
  matrixGroup.add(matrixPoints);

  // Default visibilities
  celestialGroup.visible = true;
  quantumGroup.visible = false;
  matrixGroup.visible = false;

  // Mode Switcher Buttons Interaction
  const modeBtns = document.querySelectorAll('.webgl-mode-switcher .mode-btn');
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const geom = btn.getAttribute('data-geom');

      celestialGroup.visible = geom === 'celestial';
      quantumGroup.visible = geom === 'quantum';
      matrixGroup.visible = geom === 'matrix';

      clickShockwave = 0.35;
      playChirpSound(620, 0.06);
      showToast(`3D Geometry: ${geom.toUpperCase()}`);
    });
  });

  // 4. Surrounding Starfield Nebula Particles
  const particlesGeo = new THREE.BufferGeometry();
  const particleCount = 220;
  const posArray = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    posArray[i] = (Math.random() - 0.5) * 16;
    posArray[i + 1] = (Math.random() - 0.5) * 16;
    posArray[i + 2] = (Math.random() - 0.5) * 16;
  }
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.045,
    color: 0x00f2fe,
    transparent: true,
    opacity: 0.5
  });
  const starfield = new THREE.Points(particlesGeo, particleMat);
  scene.add(starfield);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x00f2fe, 3.5, 60);
  cyanLight.position.set(6, 6, 6);
  scene.add(cyanLight);

  const purpleLight = new THREE.PointLight(0xa855f7, 2.5, 60);
  purpleLight.position.set(-6, -6, -2);
  scene.add(purpleLight);

  // Mouse Interaction Physics & Spring Lerp
  let mouseX = 0;
  let mouseY = 0;
  let targetRotX = 0;
  let targetRotY = 0;
  let clickShockwave = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    targetRotY = mouseX * 0.65;
    targetRotX = -mouseY * 0.65;
  });

  // Click shockwave expansion
  window.addEventListener('click', () => {
    clickShockwave = 0.28;
  });

  // Render Loop
  const clock = new THREE.Clock();
  function animate() {
    const elapsed = clock.getElapsedTime();

    // Damped rotational physics
    rootGroup.rotation.y += (targetRotY + elapsed * 0.12 - rootGroup.rotation.y) * 0.05;
    rootGroup.rotation.x += (targetRotX + elapsed * 0.06 - rootGroup.rotation.x) * 0.05;

    // Celestial orbital rings
    if (celestialGroup.visible) {
      ring1.rotation.z = elapsed * 0.28;
      ring2.rotation.x = elapsed * -0.22;
    }
    // Quantum knot rotation
    if (quantumGroup.visible) {
      knotMesh.rotation.y = elapsed * 0.35;
      knotWireMesh.rotation.y = knotMesh.rotation.y;
      knotRing.rotation.z = elapsed * -0.25;
    }
    // Matrix sphere rotation
    if (matrixGroup.visible) {
      matrixMesh.rotation.y = elapsed * 0.18;
      matrixPoints.rotation.y = matrixMesh.rotation.y;
    }

    // Click shockwave decay
    if (clickShockwave > 0.001) {
      const scale = 1 + clickShockwave;
      ring1.scale.set(scale, scale, scale);
      ring2.scale.set(scale, scale, scale);
      knotRing.scale.set(scale, scale, scale);
      clickShockwave *= 0.92;
    } else {
      ring1.scale.set(1, 1, 1);
      ring2.scale.set(1, 1, 1);
      knotRing.scale.set(1, 1, 1);
    }

    // Starfield gentle idle drift
    starfield.rotation.y = elapsed * 0.025;
    starfield.rotation.x = elapsed * 0.015;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // Resize Handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ==========================================================================
   4. SCRAMBLE TEXT ENGINE (Arif Hasan Signature Decode Effect)
   ========================================================================== */
function initScrambleText() {
  const glyphs = '01#@$%&*<>~/[]+=XYZ';
  const scrambleElements = document.querySelectorAll('[data-scramble]');

  scrambleElements.forEach((el) => {
    const originalText = el.getAttribute('data-scramble') || el.textContent.trim();
    const targetSpan = el.querySelector('.scramble-inner') || el;
    let isRunning = false;

    function scramble() {
      if (isRunning) return;
      isRunning = true;

      const len = originalText.length;
      let frame = 0;
      const totalFrames = Math.max(12, len * 1.5);

      function step() {
        let output = '';
        const progress = frame / totalFrames;
        const lockIndex = Math.floor(progress * len);

        for (let i = 0; i < len; i++) {
          if (originalText[i] === ' ') {
            output += ' ';
          } else if (i < lockIndex) {
            output += originalText[i];
          } else {
            output += glyphs[Math.floor(Math.random() * glyphs.length)];
          }
        }

        targetSpan.textContent = output;
        frame++;

        if (frame <= totalFrames) {
          requestAnimationFrame(step);
        } else {
          targetSpan.textContent = originalText;
          isRunning = false;
        }
      }

      requestAnimationFrame(step);
    }

    // Trigger on entrance
    scramble();

    // Trigger on pointer hover
    el.addEventListener('mouseenter', () => {
      scramble();
    });
  });
}

/* ==========================================================================
   5. LIVE HUD TELEMETRY & CLOCK
   ========================================================================== */
function initLiveHudTelemetry() {
  const timeEl = document.getElementById('hudTime');
  const statusEl = document.getElementById('hudStatus');

  const statusList = [
    '/ BUILDING',
    '/ ARCHITECTING CLOUD',
    '/ PATENT-FILED',
    '/ 2X HACKATHON WINNER',
    '/ OPEN FOR ROLES'
  ];

  let currentIdx = 0;

  function updateTime() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    if (timeEl) timeEl.textContent = formatter.format(now);
  }

  setInterval(updateTime, 1000);
  updateTime();

  // Status phrase rotation
  if (statusEl) {
    setInterval(() => {
      statusEl.style.opacity = '0';
      setTimeout(() => {
        currentIdx = (currentIdx + 1) % statusList.length;
        statusEl.textContent = statusList[currentIdx];
        statusEl.style.opacity = '1';
      }, 350);
    }, 3800);
  }
}

/* ==========================================================================
   6. MAGNETIC PHYSICS ON BUTTONS & LIQUID CTAS
   ========================================================================== */
function initLiquidButtonsAndMagnets() {
  const magnets = document.querySelectorAll(
    '.liquid-btn, .nav-item, .nav-social-btn, .portrait-social-btn, .project-launch-btn, .change-photo-btn'
  );

  magnets.forEach((el) => {
    let bound = null;

    el.addEventListener('mouseenter', () => {
      bound = el.getBoundingClientRect();
      playChirpSound(540, 0.04);
    });

    el.addEventListener('mousemove', (e) => {
      if (!bound) bound = el.getBoundingClientRect();
      const x = e.clientX - (bound.left + bound.width / 2);
      const y = e.clientY - (bound.top + bound.height / 2);
      // Gentle spring magnetic suction towards cursor
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      bound = null;
    });
  });
}

/* ==========================================================================
   7. DEEP DIVE MODALS
   ========================================================================== */
function initModals() {
  const deepDiveBtns = document.querySelectorAll('.project-deep-btn');
  const modalBackdrops = document.querySelectorAll('.modal-backdrop');
  const closeBtns = document.querySelectorAll('.modal-close-btn');

  deepDiveBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetModal = document.getElementById(targetId);
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        playSonarChime();
      }
    });
  });

  function closeModal() {
    modalBackdrops.forEach((modal) => modal.classList.remove('active'));
    document.body.style.overflow = '';
  }

  closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));

  modalBackdrops.forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ==========================================================================
   8. AUDIO FX MICRO-SYNTHESIZER (Web Audio API)
   ========================================================================== */
let audioCtx = null;
let soundEnabled = true;

function initSoundEngine() {
  const toggleBtn = document.getElementById('soundToggle');

  // Load user preference
  const savedSound = localStorage.getItem('sound_enabled');
  if (savedSound !== null) {
    soundEnabled = savedSound === 'true';
    if (toggleBtn) toggleBtn.classList.toggle('muted', !soundEnabled);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem('sound_enabled', soundEnabled);
      toggleBtn.classList.toggle('muted', !soundEnabled);
      showToast(soundEnabled ? 'Audio cues enabled' : 'Audio cues muted');
      if (soundEnabled) playChirpSound(600, 0.08);
    });
  }

  // Bind click sounds to interactive items
  document.querySelectorAll('.sound-click, .nav-item, .project-launch-btn, .modal-primary-btn').forEach((el) => {
    el.addEventListener('click', () => {
      if (!soundEnabled) return;
      playChirpSound(460, 0.05);
    });
  });
}

function playChirpSound(freq = 440, duration = 0.05) {
  if (!soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AudioContext) audioCtx = new AudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.6, audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Audio context may be restricted
  }
}

function playSonarChime() {
  if (!soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AudioContext) audioCtx = new AudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.06);

      gain.gain.setValueAtTime(0.04, audioCtx.currentTime + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + idx * 0.06 + 0.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(audioCtx.currentTime + idx * 0.06);
      osc.stop(audioCtx.currentTime + idx * 0.06 + 0.35);
    });
  } catch (e) {}
}

/* ==========================================================================
   9. PHOTO UPLOADER / CHANGER
   ========================================================================== */
function initPhotoUploader() {
  const uploadBtn = document.getElementById('uploadPhotoBtn');
  const fileInput = document.getElementById('photoFileInput');
  const avatarImgs = document.querySelectorAll('.avatar-img');

  if (uploadBtn && fileInput) {
    uploadBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const newSrc = event.target.result;
          avatarImgs.forEach((img) => { img.src = newSrc; });
          showToast('Portrait photo updated successfully');
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

/* ==========================================================================
   10. COPY TO CLIPBOARD
   ========================================================================== */
function initCopyToClipboard() {
  const copyElements = document.querySelectorAll('[data-copy]');
  copyElements.forEach((el) => {
    el.addEventListener('click', () => {
      const text = el.getAttribute('data-copy');
      if (text) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`Copied to clipboard: ${text}`);
          playChirpSound(680, 0.07);
        }).catch(() => {
          showToast('Direct contact link opened');
        });
      }
    });
  });
}

/* ==========================================================================
   11. CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('formName').value;
    const email = document.getElementById('formEmail').value;

    showToast(`Transmission received from ${name}! Response will be sent to ${email}.`);
    playSonarChime();
    form.reset();
  });
}

/* ==========================================================================
   12. MOBILE MENU TOGGLE
   ========================================================================== */
function initMobileMenu() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
      });
    });
  }
}

/* ==========================================================================
   13. TOAST NOTIFICATION UTILITY
   ========================================================================== */
let toastTimeout = null;
function showToast(msg) {
  const toast = document.getElementById('toastNotification');
  const text = document.getElementById('toastMessage');
  if (!toast || !text) return;

  text.textContent = msg;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

/* ==========================================================================
   14. PROJECT CATEGORY FILTERS
   ========================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.project-filter-btn');
  const projectItems = document.querySelectorAll('.project-row-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectItems.forEach((item) => {
        const category = item.getAttribute('data-category') || '';
        if (filter === 'all' || category.includes(filter)) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   15. PROJECT CARD INTERACTIVE SPOTLIGHT & NUMBER GLITCH
   ========================================================================== */
function initProjectScrollAnimations() {
  const projectCards = document.querySelectorAll('.project-row-item');
  if (!projectCards.length) return;

  projectCards.forEach((card) => {
    // Dynamic Spotlight following cursor
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });

    // Number glitch on row enter
    card.addEventListener('mouseenter', () => {
      const numEl = card.querySelector('.project-num-col');
      if (numEl) glitchProjectNumber(numEl);
    });
  });
}

function glitchProjectNumber(numEl) {
  const targetText = numEl.textContent.trim();
  const digits = '0123456789#%*&';
  let frame = 0;
  const maxFrames = 10;

  function step() {
    if (frame < maxFrames) {
      let scrambled = '';
      for (let i = 0; i < targetText.length; i++) {
        scrambled += digits[Math.floor(Math.random() * digits.length)];
      }
      numEl.textContent = scrambled;
      frame++;
      requestAnimationFrame(step);
    } else {
      numEl.textContent = targetText;
    }
  }

  requestAnimationFrame(step);
}

/* ==========================================================================
   16. ABOUT SECTION ANIMATIONS & 3D SPOTLIGHT ENGINE
   ========================================================================== */
function initAboutAnimations() {
  const aboutGrid = document.querySelector('.about-hero-grid');
  const portraitCard = document.querySelector('.about-portrait-card');
  const specCells = document.querySelectorAll('.spec-cell');
  const cgpaEl = document.getElementById('aboutCgpaValue');
  if (!aboutGrid) return;

  // 1. Scroll-triggered Staggered Entrance
  let hasAnimated = false;
  const aboutObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        aboutGrid.classList.add('in-view');

        // Animate CGPA counter
        if (cgpaEl) {
          animateCgpaCounter(cgpaEl, 7.25, 10.0, 1400);
        }

        // Animate Scramble on Specs
        document.querySelectorAll('[data-scramble-on-view]').forEach((el, idx) => {
          setTimeout(() => {
            scrambleElementText(el, el.getAttribute('data-scramble-on-view'));
          }, 300 + idx * 150);
        });
      }
    });
  }, { threshold: 0.18 });

  aboutObserver.observe(aboutGrid);

  // 2. Interactive 3D Perspective Tilt on Portrait Card
  if (portraitCard) {
    portraitCard.addEventListener('mousemove', (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      portraitCard.style.setProperty('--mouse-x', `${x}px`);
      portraitCard.style.setProperty('--mouse-y', `${y}px`);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      portraitCard.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) scale(1.01)`;
    });

    portraitCard.addEventListener('mouseleave', () => {
      portraitCard.style.transform = '';
    });
  }

  // 3. Interactive Spotlight on Spec Cells
  specCells.forEach((cell) => {
    cell.addEventListener('mousemove', (e) => {
      const rect = cell.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cell.style.setProperty('--mouse-x', `${x}px`);
      cell.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

function animateCgpaCounter(el, target, max, duration) {
  const startTime = performance.now();
  const initial = 0;

  function updateCount(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = (initial + (target - initial) * ease).toFixed(2);
    el.textContent = `${current} / ${max.toFixed(1)}`;

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      el.textContent = `${target.toFixed(2)} / ${max.toFixed(1)}`;
    }
  }

  requestAnimationFrame(updateCount);
}

function scrambleElementText(el, finalText) {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+-/';
  let iteration = 0;
  const maxIterations = finalText.length * 2;

  const interval = setInterval(() => {
    el.textContent = finalText
      .split('')
      .map((char, index) => {
        if (char === ' ') return ' ';
        if (index < iteration / 2) {
          return finalText[index];
        }
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join('');

    if (iteration >= maxIterations) {
      clearInterval(interval);
      el.textContent = finalText;
    }
    iteration++;
  }, 28);
}

/* ==========================================================================
   17. SCROLL PROGRESS BAR & NAV SCROLL-SPY
   ========================================================================== */
function initScrollProgressAndNavSpy() {
  const progressBar = document.getElementById('pageProgressBar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-item');

  function onScroll() {
    // 1. Progress Bar Update
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    // 2. Scroll Spy Nav Highlighting
    let currentSectionId = '';
    const scrollPos = window.scrollY + 220;

    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href && href === `#${currentSectionId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   18. ACHIEVEMENTS & PATENTS 3D TILT & SPOTLIGHT
   ========================================================================== */
function initAchievementsAnimations() {
  const grid = document.querySelector('.achievements-grid');
  const cards = document.querySelectorAll('.achieve-card');
  if (!grid || !cards.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        grid.classList.add('in-view');
      }
    });
  }, { threshold: 0.15 });

  observer.observe(grid);

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px) scale(1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   19. SKILLS MATRIX WAVE ENTRANCE & MAGNETIC HOVER
   ========================================================================== */
function initSkillsAnimations() {
  const wrap = document.querySelector('.skills-flex-wrap');
  const pills = document.querySelectorAll('.skill-pill');
  if (!wrap || !pills.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        wrap.classList.add('in-view');
      }
    });
  }, { threshold: 0.15 });

  observer.observe(wrap);

  // Magnetic hover effect
  pills.forEach((pill) => {
    pill.addEventListener('mousemove', (e) => {
      const rect = pill.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      pill.style.transform = `translate(${x * 0.15}px, ${y * 0.15 - 4}px) scale(1.05)`;
    });

    pill.addEventListener('mouseleave', () => {
      pill.style.transform = '';
    });
  });
}

/* ==========================================================================
   20. CONTACT SECTION SPOTLIGHT & REVEAL
   ========================================================================== */
function initContactAnimations() {
  const contactSection = document.querySelector('.contact-section');
  const contactGrid = document.querySelector('.contact-grid-box');
  if (!contactSection || !contactGrid) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        contactSection.classList.add('in-view');
      }
    });
  }, { threshold: 0.15 });

  observer.observe(contactSection);

  contactGrid.addEventListener('mousemove', (e) => {
    const rect = contactGrid.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    contactGrid.style.setProperty('--mouse-x', `${x}px`);
    contactGrid.style.setProperty('--mouse-y', `${y}px`);
  });
}

/* ==========================================================================
   21. HORIZONTAL 3D SHOWCASE ENGINE (Career & Projects)
   ========================================================================== */
function initHorizontalShowcaseEngine() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function el(cls) { const d = document.createElement('div'); d.className = cls; return d; }

  function setupSection(listSelector, itemSelector) {
    const list = document.querySelector(listSelector);
    if (!list) return null;
    const rows = Array.from(list.querySelectorAll(itemSelector));
    if (!rows.length) return null;

    if (reduce) {
      rows.forEach((r) => r.classList.add('revealed'));
      return null;
    }

    const outer = el('hs-outer');
    const sticky = el('hs-sticky');
    const bg = el('hs-bg');
    const hud = el('hs-hud');
    hud.innerHTML = '<span class="hs-count"></span><span class="hs-line"><i></i></span>';

    list.parentNode.insertBefore(outer, list);
    outer.appendChild(sticky);
    sticky.appendChild(bg);
    sticky.appendChild(list);
    sticky.appendChild(hud);
    list.classList.add('hs-track');

    const count = hud.querySelector('.hs-count');
    const fill = hud.querySelector('.hs-line i');
    let vis = rows;
    let travel = 0;

    function layout() {
      vis = rows.filter((r) => r.offsetParent !== null && r.style.display !== 'none');
      travel = Math.max(0, list.scrollWidth - window.innerWidth);
      outer.style.height = `${window.innerHeight + travel + 100}px`;
    }

    function update() {
      if (!vis.length) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = outer.getBoundingClientRect();
      const span = outer.offsetHeight - vh;
      const p = span > 0 ? clamp(-rect.top / span) : 0;
      const x = -p * travel;
      list.style.transform = `translate3d(${x}px, 0, 0)`;

      let best = 0;
      let bestD = Infinity;
      vis.forEach((r, i) => {
        const rRect = r.getBoundingClientRect();
        const cardCenter = rRect.left + rRect.width / 2;
        const d = (cardCenter - vw / 2) / (vw / 2);
        const a = Math.min(Math.abs(d), 1);
        r.style.setProperty('--ry', `${(-d * 28).toFixed(2)}deg`);
        r.style.setProperty('--s', (1 - a * 0.18).toFixed(3));
        r.style.setProperty('--o', (1 - a * 0.55).toFixed(3));
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
      });

      vis.forEach((r, i) => {
        const isActive = i === best;
        r.classList.toggle('is-active', isActive);
        if (isActive) {
          const numEl = r.querySelector('.project-num-col');
          if (numEl && !numEl.getAttribute('data-animated')) {
            numEl.setAttribute('data-animated', 'true');
            glitchProjectNumber(numEl);
          }
        } else {
          const numEl = r.querySelector('.project-num-col');
          if (numEl) {
            numEl.removeAttribute('data-animated');
          }
        }
      });

      bg.textContent = pad(best + 1);
      count.textContent = `${pad(best + 1)} / ${pad(vis.length)}`;
      fill.style.width = `${(p * 100).toFixed(1)}%`;

      // Live HUD top tracker sync
      const trackerEl = document.getElementById('projectScrollTracker');
      if (trackerEl && list.classList.contains('projects-list-wrapper') && vis[best]) {
        const pName = vis[best].querySelector('.project-name');
        if (pName) {
          trackerEl.textContent = `ACTIVE [${pad(best + 1)}/${pad(vis.length)}] — ${pName.textContent.split('—')[0].trim().toUpperCase()}`;
        }
      }
    }

    function relayout() {
      layout();
      update();
    }

    return { layout, update, relayout };
  }

  const s1 = setupSection('.circuit-wrapper', '.circuit-item');
  const s2 = setupSection('.projects-list-wrapper', '.project-row-item');

  const sections = [s1, s2].filter(Boolean);
  if (!sections.length) return;

  let ticking = false;
  function schedule() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        sections.forEach((s) => s.update());
      });
    }
  }

  function relayoutAll() {
    sections.forEach((s) => s.relayout());
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', relayoutAll);
  window.addEventListener('load', relayoutAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(relayoutAll);
  }

  // Sync category filter clicks
  document.querySelectorAll('.project-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTimeout(relayoutAll, 30);
      setTimeout(relayoutAll, 150);
      setTimeout(relayoutAll, 350);
    });
  });

  // Multiple initial layout passes to guarantee pixel accuracy
  relayoutAll();
  setTimeout(relayoutAll, 50);
  setTimeout(relayoutAll, 200);
  setTimeout(relayoutAll, 500);
  setTimeout(relayoutAll, 1000);
}

/* ==========================================================================
   22. INTERACTIVE RESUME / CURRICULUM VITAE MODAL ENGINE
   ========================================================================== */
function initResumeModal() {
  const resumeModal = document.getElementById('modal-resume');
  const openBtns = [
    document.getElementById('resumeNavBtn'),
    document.getElementById('heroResumeBtn'),
    document.getElementById('mobileResumeBtn')
  ].filter(Boolean);

  openBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (resumeModal) {
        resumeModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        playSonarChime();
      }
    });
  });

  const printBtns = [
    document.getElementById('printResumeBtn'),
    document.getElementById('printResumeBtnFooter')
  ].filter(Boolean);

  printBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.print();
    });
  });

  const copyTextBtn = document.getElementById('copyResumeTextBtn');
  if (copyTextBtn) {
    copyTextBtn.addEventListener('click', () => {
      const sheet = document.getElementById('printableResumeArea');
      if (sheet) {
        const text = sheet.innerText || sheet.textContent;
        navigator.clipboard.writeText(text).then(() => {
          showToast('Resume plain text copied to clipboard!');
          playChirpSound(650, 0.06);
        }).catch(() => {
          showToast('Resume ready for review');
        });
      }
    });
  }

  const closeActionBtns = resumeModal ? resumeModal.querySelectorAll('.modal-close-action') : [];
  closeActionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (resumeModal) {
        resumeModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });
}

/* ==========================================================================
   23. ANIMATED TECHNICAL PROFICIENCY GAUGES
   ========================================================================== */
function initTechnicalProficiencyGauges() {
  const gaugesBox = document.querySelector('.proficiency-gauges-box');
  const fills = document.querySelectorAll('.gauge-bar-fill');
  if (!gaugesBox || !fills.length) return;

  let animated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        fills.forEach((fill, i) => {
          const target = fill.getAttribute('data-progress') || '85%';
          setTimeout(() => {
            fill.style.width = target;
          }, i * 140);
        });
      }
    });
  }, { threshold: 0.2 });

  observer.observe(gaugesBox);
}

