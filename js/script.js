/* ============================================
   BigPlanetarium – script.js
   Accessible interactive behaviours:
     - Mobile navigation toggle
     - Quiz
     - Mars weight calculator
     - Planet tab explorer
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ========================================
     0. Animations
     ======================================== */

  // Starfield Canvas
  const starfieldCanvas = document.getElementById('starfield-canvas');
  if (starfieldCanvas) {
    const ctx = starfieldCanvas.getContext('2d');
    let width, height;
    let stars = [];
    let shootingStars = [];

    function initStars() {
      width = starfieldCanvas.width = window.innerWidth;
      height = starfieldCanvas.height = window.innerHeight;
      stars = [];
      for (let i = 0; i < 300; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.7 + 0.3,
          baseAlpha: Math.random() * 0.5 + 0.3,
          timeOffset: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.002 + 0.001
        });
      }
    }

    function spawnShootingStar() {
      shootingStars.push({
        x: Math.random() * width * 1.5,
        y: -50,
        length: Math.random() * 100 + 50,
        speed: Math.random() * 10 + 15,
        angle: Math.PI / 4 + Math.random() * 0.2,
        life: 1.0,
        decay: Math.random() * 0.01 + 0.01
      });
      setTimeout(spawnShootingStar, 4000);
    }
    
    setTimeout(spawnShootingStar, 2000);

    function drawStars(time) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        
        let alpha = s.baseAlpha + Math.sin(time * s.speed + s.timeOffset) * 0.4;
        alpha = Math.max(0.2, Math.min(1.0, alpha));
        
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x -= Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life -= ss.decay;

        if (ss.life <= 0 || ss.x < -100 || ss.y > height + 100) {
          shootingStars.splice(i, 1);
          continue;
        }

        const gradient = ctx.createLinearGradient(ss.x, ss.y, ss.x + Math.cos(ss.angle) * ss.length, ss.y - Math.sin(ss.angle) * ss.length);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${ss.life})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x + Math.cos(ss.angle) * ss.length, ss.y - Math.sin(ss.angle) * ss.length);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      requestAnimationFrame(drawStars);
    }

    initStars();
    requestAnimationFrame(drawStars);
    window.addEventListener('resize', initStars);
  }

  // Galaxy Canvas
  const galaxyCanvas = document.getElementById('galaxy-canvas');
  if (galaxyCanvas) {
    const gctx = galaxyCanvas.getContext('2d');
    const gw = galaxyCanvas.width = 320;
    const gh = galaxyCanvas.height = 320;

    function drawGalaxy(time) {
      gctx.clearRect(0, 0, gw, gh);
      gctx.save();
      gctx.translate(gw / 2, gh / 2);
      
      const rotation = time * 0.0001; // Full rotation roughly every 60s
      gctx.rotate(rotation);

      const arms = 4;
      const pointsPerArm = 200;
      const a = 5;
      const b = 0.2;

      for (let arm = 0; arm < arms; arm++) {
        const armAngle = (Math.PI * 2 / arms) * arm;
        for (let i = 0; i < pointsPerArm; i++) {
          const theta = i * 0.1;
          const r = a * Math.exp(b * theta);
          
          if (r > 150) continue; // bound

          const x = r * Math.cos(theta + armAngle);
          const y = r * Math.sin(theta + armAngle);

          // Color calculation: white at center -> faint blue/purple at edges
          const distRatio = r / 150;
          const red = Math.floor(255 - distRatio * 150);
          const green = Math.floor(255 - distRatio * 200);
          const blue = Math.floor(255 - distRatio * 50);
          const alpha = 1 - distRatio;

          gctx.beginPath();
          gctx.arc(x, y, 1.5, 0, Math.PI * 2);
          gctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
          gctx.fill();
        }
      }

      gctx.restore();
      requestAnimationFrame(drawGalaxy);
    }
    requestAnimationFrame(drawGalaxy);
  }

  // Orbit Canvas
  const orbitCanvas = document.getElementById('orbit-canvas');
  if (orbitCanvas) {
    const octx = orbitCanvas.getContext('2d');
    
    function resizeOrbit() {
      orbitCanvas.width = orbitCanvas.clientWidth;
      orbitCanvas.height = orbitCanvas.clientHeight;
    }
    window.addEventListener('resize', resizeOrbit);
    resizeOrbit();

    const planets = [
      { name: "Mercury", r: 30, speed: 0.04, size: 3, color: "grey" },
      { name: "Venus", r: 45, speed: 0.025, size: 5, color: "yellow" },
      { name: "Earth", r: 65, speed: 0.02, size: 6, color: "blue" },
      { name: "Mars", r: 85, speed: 0.015, size: 4, color: "red" },
      { name: "Jupiter", r: 120, speed: 0.008, size: 12, color: "orange" },
      { name: "Saturn", r: 160, speed: 0.006, size: 10, color: "palegoldenrod" },
      { name: "Uranus", r: 200, speed: 0.004, size: 8, color: "cyan" },
      { name: "Neptune", r: 240, speed: 0.003, size: 8, color: "darkblue" }
    ];

    function drawOrbitSystem(time) {
      octx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);
      const cx = orbitCanvas.width / 2;
      const cy = orbitCanvas.height / 2;

      // Draw Sun
      octx.beginPath();
      octx.arc(cx, cy, 15, 0, Math.PI * 2);
      const sunGradient = octx.createRadialGradient(cx, cy, 5, cx, cy, 25);
      sunGradient.addColorStop(0, 'white');
      sunGradient.addColorStop(0.5, 'yellow');
      sunGradient.addColorStop(1, 'rgba(255, 165, 0, 0)');
      octx.fillStyle = sunGradient;
      octx.shadowBlur = 15 + Math.sin(time * 0.005) * 5;
      octx.shadowColor = 'yellow';
      octx.fill();
      octx.shadowBlur = 0; // reset

      // Draw Planets
      planets.forEach(p => {
        // Orbit ring
        octx.beginPath();
        octx.arc(cx, cy, p.r, 0, Math.PI * 2);
        octx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        octx.setLineDash([2, 4]);
        octx.stroke();
        octx.setLineDash([]);

        // Planet position
        const angle = time * p.speed;
        const px = cx + Math.cos(angle) * p.r;
        const py = cy + Math.sin(angle) * p.r;

        // Draw Planet
        octx.beginPath();
        octx.arc(px, py, p.size, 0, Math.PI * 2);
        octx.fillStyle = p.color;
        octx.shadowBlur = 5;
        octx.shadowColor = p.color;
        octx.fill();
        octx.shadowBlur = 0;

        // Draw Saturn ring
        if (p.name === "Saturn") {
          octx.save();
          octx.translate(px, py);
          octx.scale(1, 0.3);
          octx.beginPath();
          octx.arc(0, 0, p.size * 2, 0, Math.PI * 2);
          octx.strokeStyle = "rgba(238, 232, 170, 0.8)"; // pale gold ring
          octx.lineWidth = 2;
          octx.stroke();
          octx.restore();
        }

        // Label
        octx.fillStyle = "rgba(255, 255, 255, 0.7)";
        octx.font = "10px sans-serif";
        octx.fillText(p.name, px + p.size + 4, py + 3);
      });

      requestAnimationFrame(drawOrbitSystem);
    }
    requestAnimationFrame(drawOrbitSystem);
  }

  // Mars Planet Canvas
  const marsCanvas = document.getElementById('mars-planet-canvas');
  if (marsCanvas) {
    const mctx = marsCanvas.getContext('2d');
    const mw = marsCanvas.width;
    const mh = marsCanvas.height;
    const cx = mw / 2;
    const cy = mh / 2;
    const r = 90;

    function drawMars(time) {
      mctx.clearRect(0, 0, mw, mh);

      // Atmospheric glow
      const glowGrad = mctx.createRadialGradient(cx, cy, r, cx, cy, r + 15);
      glowGrad.addColorStop(0, 'rgba(255, 100, 50, 0.5)');
      glowGrad.addColorStop(1, 'rgba(255, 100, 50, 0)');
      mctx.fillStyle = glowGrad;
      mctx.beginPath();
      mctx.arc(cx, cy, r + 15, 0, Math.PI * 2);
      mctx.fill();

      // Draw Mars Sphere
      mctx.save();
      mctx.beginPath();
      mctx.arc(cx, cy, r, 0, Math.PI * 2);
      mctx.clip();

      const rot = (time * 0.05) % (mw * 2); // slow rotation
      const grad = mctx.createLinearGradient(-mw + rot, 0, mw + rot, 0);
      grad.addColorStop(0, '#8B0000'); // dark rust
      grad.addColorStop(0.5, '#FF4500'); // bright orange
      grad.addColorStop(1, '#8B0000'); // dark rust
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, mw, mh);

      // Draw craters
      mctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      const craters = [
        { x: -30, y: -20, rx: 20, ry: 10 },
        { x: 40, y: 10, rx: 25, ry: 15 },
        { x: -10, y: 40, rx: 15, ry: 8 },
        { x: 20, y: -50, rx: 10, ry: 5 }
      ];
      
      craters.forEach(c => {
        let xpos = cx + c.x + (rot % (r * 3)) - r * 1.5;
        if (xpos > cx + r * 1.5) xpos -= r * 3;
        mctx.beginPath();
        mctx.ellipse(xpos, cy + c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        mctx.fill();
      });

      mctx.restore();

      // Overlay shadow for depth
      const shadowGrad = mctx.createRadialGradient(cx - r/3, cy - r/3, r/4, cx, cy, r);
      shadowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
      mctx.fillStyle = shadowGrad;
      mctx.beginPath();
      mctx.arc(cx, cy, r, 0, Math.PI * 2);
      mctx.fill();

      requestAnimationFrame(drawMars);
    }
    requestAnimationFrame(drawMars);
  }

  // Asteroid Canvas
  const asteroidCanvas = document.getElementById('asteroid-canvas');
  if (asteroidCanvas) {
    const actx = asteroidCanvas.getContext('2d');
    let aw, ah;
    let asteroids = [];

    function initAsteroids() {
      aw = asteroidCanvas.width = asteroidCanvas.clientWidth;
      ah = asteroidCanvas.height = asteroidCanvas.clientHeight;
      asteroids = [];
      for (let i = 0; i < 15; i++) {
        asteroids.push({
          x: Math.random() * aw,
          y: Math.random() * ah,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2 + 1
        });
      }
    }

    function drawAsteroids() {
      actx.clearRect(0, 0, aw, ah);
      actx.fillStyle = 'grey';
      
      asteroids.forEach(a => {
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < -10) a.x = aw + 10;
        if (a.x > aw + 10) a.x = -10;
        if (a.y < -10) a.y = ah + 10;
        if (a.y > ah + 10) a.y = -10;

        actx.beginPath();
        actx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        actx.fill();
      });

      requestAnimationFrame(drawAsteroids);
    }

    initAsteroids();
    requestAnimationFrame(drawAsteroids);
    window.addEventListener('resize', initAsteroids);
  }

  // Intersection Observer for scroll animations
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.section, .timeline-item').forEach(el => {
    observer.observe(el);
  });

  /* ========================================
     1. Mobile Navigation Toggle
     ======================================== */
  var navToggle = document.querySelector('.nav-toggle');
  var navMenu   = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close menu when a link is activated
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }


  /* ========================================
     2. Quiz (index.html)
     ======================================== */
  var quizContainer = document.getElementById('quiz');
  if (quizContainer) {
    var questions = [
      {
        text: 'How wide is the Milky Way galaxy?',
        options: ['10,000 light-years', '100,000 light-years', '1 million light-years', '1 billion light-years'],
        correct: 1
      },
      {
        text: 'What is the name of the supermassive black hole at the centre of the Milky Way?',
        options: ['Cygnus X-1', 'TON 618', 'Sagittarius A*', 'Andromeda Core'],
        correct: 2
      },
      {
        text: 'How long does it take our Solar System to orbit the centre of the Milky Way?',
        options: ['1 million years', '23 million years', '230 million years', '2.3 billion years'],
        correct: 2
      }
    ];

    var currentQuestion = 0;
    var score = 0;

    var questionText = document.getElementById('quiz-question-text');
    var quizPrompt   = document.getElementById('quiz-prompt');
    var quizOptions  = document.getElementById('quiz-options');
    var quizFeedback = document.getElementById('quiz-feedback');
    var quizNext     = document.getElementById('quiz-next');
    var quizResult   = document.getElementById('quiz-result');

    function loadQuestion() {
      var q = questions[currentQuestion];
      questionText.textContent = 'Question ' + (currentQuestion + 1) + ' of ' + questions.length;
      quizPrompt.textContent   = q.text;
      quizFeedback.textContent = '';
      quizFeedback.className   = 'quiz-feedback';
      quizNext.hidden          = true;
      quizResult.textContent   = '';

      quizOptions.innerHTML = '';
      q.options.forEach(function (optionText, idx) {
        var btn = document.createElement('button');
        btn.type      = 'button';
        btn.className = 'quiz-option';
        btn.textContent = optionText;
        btn.setAttribute('aria-label', 'Option ' + (idx + 1) + ': ' + optionText);
        btn.addEventListener('click', function () { selectAnswer(idx); });
        quizOptions.appendChild(btn);
      });

      // Focus first option for keyboard users
      var firstBtn = quizOptions.querySelector('.quiz-option');
      if (firstBtn) { firstBtn.focus(); }
    }

    function selectAnswer(selectedIdx) {
      var q        = questions[currentQuestion];
      var buttons  = quizOptions.querySelectorAll('.quiz-option');
      var isCorrect = selectedIdx === q.correct;

      // Disable all buttons
      buttons.forEach(function (btn) { btn.disabled = true; });

      // Mark correct / incorrect
      buttons[q.correct].classList.add('correct');
      if (!isCorrect) {
        buttons[selectedIdx].classList.add('incorrect');
      }

      if (isCorrect) {
        score++;
        quizFeedback.textContent = '✓ Correct!';
        quizFeedback.className   = 'quiz-feedback correct';
      } else {
        quizFeedback.textContent = '✗ Incorrect. The correct answer was: ' + q.options[q.correct];
        quizFeedback.className   = 'quiz-feedback incorrect';
      }

      if (currentQuestion < questions.length - 1) {
        quizNext.hidden = false;
        quizNext.focus();
      } else {
        showResult();
      }
    }

    function showResult() {
      var pct = Math.round((score / questions.length) * 100);
      var message;
      if (pct === 100) {
        message = 'Perfect score! You are a true Milky Way expert! 🌟';
      } else if (pct >= 66) {
        message = 'Great job! You scored ' + score + ' out of ' + questions.length + '.';
      } else {
        message = 'You scored ' + score + ' out of ' + questions.length + '. Keep exploring to learn more!';
      }
      quizResult.textContent = message;
      quizResult.focus();
    }

    quizNext.addEventListener('click', function () {
      currentQuestion++;
      loadQuestion();
    });

    loadQuestion();
  }


  /* ========================================
     3. Mars Weight Calculator (mars.html)
     ======================================== */
  var weightCalcForm = document.getElementById('weight-calc');
  if (weightCalcForm) {
    var earthWeightInput = document.getElementById('earth-weight');
    var weightUnitSelect = document.getElementById('weight-unit');
    var weightError      = document.getElementById('weight-error');
    var calcResult       = document.getElementById('calc-result');
    var marsWeightValue  = document.getElementById('mars-weight-value');
    var marsWeightUnit   = document.getElementById('mars-weight-unit');

    weightCalcForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var rawValue = parseFloat(earthWeightInput.value);
      var unit     = weightUnitSelect.value;

      // Reset error state
      weightError.hidden = true;
      weightError.textContent = '';
      earthWeightInput.removeAttribute('aria-invalid');

      if (isNaN(rawValue) || rawValue <= 0 || rawValue > 500) {
        weightError.textContent = 'Please enter a valid weight between 1 and 500.';
        weightError.hidden = false;
        earthWeightInput.setAttribute('aria-invalid', 'true');
        earthWeightInput.focus();
        return;
      }

      var marsWeight = (rawValue * 0.376).toFixed(1);
      marsWeightValue.textContent = marsWeight;
      marsWeightUnit.textContent  = ' ' + unit;
      calcResult.hidden = false;
      calcResult.focus();
    });
  }


  /* ========================================
     4. Planet Tab Explorer (solar-system.html)
     ======================================== */
  var tabList = document.querySelector('[role="tablist"]');
  if (tabList) {
    var tabs   = Array.from(tabList.querySelectorAll('[role="tab"]'));
    var panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    function activateTab(tab) {
      // Deactivate all
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', 'false');
        t.classList.remove('active');
        t.removeAttribute('tabindex');
      });
      panels.forEach(function (p) {
        p.hidden = true;
        p.classList.remove('active');
      });

      // Activate selected
      tab.setAttribute('aria-selected', 'true');
      tab.classList.add('active');
      var panelId  = tab.getAttribute('aria-controls');
      var panel    = document.getElementById(panelId);
      if (panel) {
        panel.hidden = false;
        panel.classList.add('active');
      }
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activateTab(tab); });

      // Keyboard navigation (arrow keys)
      tab.addEventListener('keydown', function (e) {
        var newIdx;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          newIdx = (idx + 1) % tabs.length;
          tabs[newIdx].focus();
          activateTab(tabs[newIdx]);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          newIdx = (idx - 1 + tabs.length) % tabs.length;
          tabs[newIdx].focus();
          activateTab(tabs[newIdx]);
        } else if (e.key === 'Home') {
          e.preventDefault();
          tabs[0].focus();
          activateTab(tabs[0]);
        } else if (e.key === 'End') {
          e.preventDefault();
          tabs[tabs.length - 1].focus();
          activateTab(tabs[tabs.length - 1]);
        }
      });
    });
  }

});
