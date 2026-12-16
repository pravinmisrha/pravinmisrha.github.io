    // ─── ANIMATED CANVAS ───
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const COLORS = ['rgba(0,212,255,', 'rgba(139,92,246,', 'rgba(255,107,53,', 'rgba(16,185,129,'];

    // mouse interaction state
    const mouse = { x: -9999, y: -9999 };
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.r = Math.random() * 1.5 + 0.3;
        this.a = Math.random() * 0.4 + 0.05;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.col = COLORS[Math.floor(Math.random() * COLORS.length)];
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.col + this.a + ')';
        ctx.fill();
      }
      update() {
        // gentle repulsion from cursor
        const dx = this.x - mouse.x, dy = this.y - mouse.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 140 && dist > 0.1) {
          const force = (140 - dist) / 140 * 0.6;
          this.x += (dx / dist) * force;
          this.y += (dy / dist) * force;
        }
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
    }

    for (let i = 0; i < 120; i++) particles.push(new Particle());

    // grid lines
    function drawGrid() {
      ctx.strokeStyle = 'rgba(30,40,60,0.4)';
      ctx.lineWidth = 1;
      const step = 80;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      particles.forEach(p => { p.update(); p.draw(); });
      // connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx*dx + dy*dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(0,212,255,' + (0.08 * (1 - d/100)) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(loop);
    }
    loop();

    // ─── CURSOR GLOW ───
    const glow = document.getElementById('cursorGlow');
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });

    // ─── SCROLL PROGRESS ───
    const bar = document.getElementById('progressBar');
    window.addEventListener('scroll', () => {
      const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
      bar.style.width = pct + '%';
    });

    // ─── BACK TO TOP ───
    const bt = document.getElementById('backTop');
    window.addEventListener('scroll', () => {
      bt.classList.toggle('show', window.scrollY > 400);
    });

    // ─── ACTIVE NAV (multi-page) ───
    (function markActiveNav() {
      var page = location.pathname.split('/').pop() || 'index.html';
      document.querySelectorAll('.nav-links a').forEach(function(a) {
        a.classList.toggle('active', a.getAttribute('href') === page);
      });
    })();

    // ─── REVEAL ON SCROLL ───
    const reveals = document.querySelectorAll('.reveal');
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('visible'), i * 60);
          ro.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(r => ro.observe(r));
    // Immediately reveal anything already in viewport on load
    reveals.forEach(r => {
      const rect = r.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        r.classList.add('visible');
      }
    });

    // ─── TIMELINE ITEMS ───
    const tlItems = document.querySelectorAll('.tl-item');
    const tlo = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('visible'), i * 80);
          tlo.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });
    tlItems.forEach(t => tlo.observe(t));
    tlItems.forEach(t => {
      const rect = t.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        t.classList.add('visible');
      }
    });

    // ─── TOGGLE EXPERIENCE ───
    function toggleTl(id) {
      const card = document.getElementById(id);
      const body = document.getElementById(id.replace('c','b'));
      const arrow = document.getElementById(id.replace('c','a'));
      const isOpen = body.classList.contains('open');
      body.classList.toggle('open', !isOpen);
      arrow.classList.toggle('open', !isOpen);
      card.classList.toggle('open', !isOpen);
    }

    // ─── SKILLS TABS ───
    function showSkill(key, btn) {
      var wrap = document.getElementById('skillPanels');
      var label = document.getElementById('skillsCurrent');
      document.querySelectorAll('.skill-tab').forEach(function(t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      var tabs = document.querySelector('.skills-tabs');
      if (tabs) tabs.classList.remove('hint');
      if (key === 'all') {
        if (wrap) wrap.classList.add('show-all');
        document.querySelectorAll('.skill-panel').forEach(function(p) { p.classList.add('active'); });
        var total = document.querySelectorAll('.skill-panel .stag').length;
        if (label) label.textContent = 'All skills (' + total + ')';
        return;
      }
      if (wrap) wrap.classList.remove('show-all');
      document.querySelectorAll('.skill-panel').forEach(function(p) { p.classList.remove('active'); });
      var panel = document.getElementById('sk-' + key);
      panel.classList.add('active');
      if (label) {
        var n = panel.querySelectorAll('.stag').length;
        label.textContent = 'Skills in ' + (panel.getAttribute('data-title') || '').replace(/&amp;/g, '&') + ' (' + n + ')';
      }
      if (window.innerWidth < 900 && label) label.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // add skill counts to each tab and a short pulse hint
    (function initSkillTabs() {
      var tabs = document.querySelectorAll('.skill-tab');
      if (!tabs.length) return;
      tabs.forEach(function(t) {
        t.setAttribute('role', 'tab');
        var m = (t.getAttribute('onclick') || '').match(/showSkill\('(\w+)'/);
        if (!m) return;
        var n = m[1] === 'all'
          ? document.querySelectorAll('.skill-panel .stag').length
          : document.querySelectorAll('#sk-' + m[1] + ' .stag').length;
        var c = document.createElement('span');
        c.className = 'tab-count';
        c.textContent = n;
        t.appendChild(c);
      });
      var active = document.querySelector('.skill-tab.active');
      if (active) showSkill(active.getAttribute('onclick').match(/showSkill\('(\w+)'/)[1], active);
      var row = document.querySelector('.skills-tabs');
      if (row) setTimeout(function() { row.classList.add('hint'); }, 900);
    })();

    // ─── TYPEWRITER (hero tag) ───
    (function typewriter() {
      var el = document.getElementById('twText');
      if (!el) return;
      var txt = el.getAttribute('data-text') || '';
      var i = 0;
      (function tick() {
        if (i <= txt.length) {
          el.textContent = txt.slice(0, i);
          i++;
          setTimeout(tick, i < 4 ? 200 : 28);
        }
      })();
    })();

    // ─── BADGE STAGGER ───
    document.querySelectorAll('.hero-badges .badge').forEach(function(b, i) {
      b.style.animationDelay = (0.55 + i * 0.05) + 's';
    });

    // ─── 3D TILT CARDS ───
    function attachTilt(el, max) {
      max = max || 7;
      el.classList.add('tilt');
      el.addEventListener('mousemove', function(e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(800px) rotateX(' + (-py * max) + 'deg) rotateY(' + (px * max) + 'deg) translateY(-3px)';
      });
      el.addEventListener('mouseleave', function() { el.style.transform = ''; });
    }

    // ─── MAGNETIC BUTTONS ───
    function attachMagnetic(el, strength) {
      strength = strength || 0.3;
      el.classList.add('magnetic');
      el.addEventListener('mousemove', function(e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + (mx * strength) + 'px,' + (my * strength) + 'px)';
      });
      el.addEventListener('mouseleave', function() { el.style.transform = ''; });
    }
    document.querySelectorAll('.btn-primary, .btn-secondary, .nav-download').forEach(function(b) { attachMagnetic(b, 0.25); });

    // ─── HERO AVATAR PARALLAX ───
    (function heroParallax() {
      var img = document.querySelector('.profile-card-img');
      if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      window.addEventListener('mousemove', function(e) {
        var cx = (e.clientX / window.innerWidth - 0.5) * 8;
        var cy = (e.clientY / window.innerHeight - 0.5) * 8;
        img.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
        img.style.transition = 'transform 0.3s ease-out';
      });
    })();

    // ═══════════════════════════════════════════════════════
    // BLOG POSTS — Easy to edit! Add/remove objects here.
    // Fields: title, category, color, iconId, date, summary, url
    // Set url to '#' for "Coming Soon", or a real URL for published posts.
    // ═══════════════════════════════════════════════════════
    var BLOG_ICONS = {
      edit:   '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
      shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      code:   '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
      lock:   '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      check:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>',
      award:  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>'
    };

    var BLOG_POSTS = [
      {
        title:    "Agentic AI & MCP for Network Operations — From Intent to Autonomous Remediation",
        category: "AI Networking",
        color:    "var(--cyan)",
        iconId:   "edit",
        date:     "Jun 2026",
        summary:  "How Model Context Protocol (MCP) servers and agentic AI frameworks plug directly into Junos, IOS-XE, and NetBox — turning intent into validated config pushes with human-in-the-loop guardrails.",
        url: "agentic-ai-mcp-network-operations.html"
      },
      {
        title:    "AI-Ready Data Centers — RoCEv2, Lossless Ethernet & 400G GPU Fabrics",
        category: "Data Center",
        color:    "#a78bfa",
        iconId:   "code",
        date:     "May 2026",
        summary:  "Designing EVPN/VXLAN fabrics for AI training clusters: PFC/ECN tuning, NVMe-oF transport, rail-optimized topologies, and what 3× CCIE experience teaches about scaling east-west traffic.",
        url: "ai-ready-data-center-rocev2-400g.html"
      },
      {
        title:    "Zero Trust with Cisco ISE & Palo Alto NGFW — Real-World Design Patterns",
        category: "Security Architecture",
        color:    "#a78bfa",
        iconId:   "lock",
        date:     "Apr 2026",
        summary:  "Implementing Zero Trust Network Access using Cisco ISE combined with Palo Alto NGFW — segmentation strategy, posture enforcement, and lessons learned from enterprise rollouts.",
        url: "zero-trust-cisco-ise-palo-alto.html"
      },
      {
        title:    "NETCONF / RESTCONF & YANG — Beyond CLI Automation",
        category: "Automation",
        color:    "var(--green)",
        iconId:   "code",
        date:     "Mar 2026",
        summary:  "Why YANG-based programmability is the future of network automation, and how to bridge from Ansible playbooks to model-driven infrastructure with pyATS/Genie validation.",
        url: "netconf-restconf-yang-beyond-cli.html"
      },
      {
        title:    "Threat Modelling with STRIDE & PASTA for Network Engineers",
        category: "Cybersecurity",
        color:    "var(--orange)",
        iconId:   "shield",
        date:     "Feb 2026",
        summary:  "A practical guide to applying threat modelling methodologies in enterprise network architecture — identifying attack surfaces before adversaries do, aligned to NIST and ISO 27001.",
        url: "threat-modelling-stride-pasta-network.html"
      },
      {
        title:    "DevSecOps in Network Pipelines — SAST, DAST & Policy as Code",
        category: "DevSecOps",
        color:    "var(--green)",
        iconId:   "check",
        date:     "Jan 2026",
        summary:  "Embedding SAST, DAST, and OPA-based policy gates into CI/CD pipelines for infrastructure code — shifting security left in network automation workflows.",
        url: "devsecops-network-pipelines-policy-as-code.html"
      },
      {
        title:    "Splunk for Network Telemetry — Capacity Planning to Detection Engineering",
        category: "Observability",
        color:    "var(--orange)",
        iconId:   "check",
        date:     "Dec 2025",
        summary:  "Sizing indexers and search heads for high-volume NetFlow/syslog ingestion, building network-centric dashboards, and wiring alerts into NOC incident response.",
        url: "splunk-network-telemetry-capacity-detection.html"
      },
      {
        title:    "3× CCIE Journey — Lessons from Security, DC & Automation Tracks",
        category: "Career",
        color:    "#8b5cf6",
        iconId:   "award",
        date:     "Nov 2025",
        summary:  "The strategy, study approach, and lab methodology behind earning three CCIE certifications — Security, Data Center, and Automation — and what each track taught me.",
        url: "3x-ccie-journey-security-dc-automation.html"
      }
    ];

    // ── Render blog cards (no nested template literals) ──
    (function renderBlog() {
      var grid = document.getElementById('blog-grid');
      if (!grid) return;
      var cards = '';
      for (var i = 0; i < BLOG_POSTS.length; i++) {
        var p = BLOG_POSTS[i];
        var icon = (BLOG_ICONS[p.iconId] || BLOG_ICONS.edit).replace('currentColor', p.color);
        var isLive = p.url && p.url !== '#';
        var tag = isLive
          ? '<a href="' + p.url + '" target="_blank" class="blog-read-link">Read Post <span class="arr">&#8599;</span></a>'
          : '<span class="blog-coming">Coming Soon</span>';
        cards += '<div class="cert-card blog-card shine">'
          + '<div style="display:flex;align-items:center;gap:0.8rem;margin-bottom:0.8rem;width:100%;">'
          + '<div class="cert-logo-wrap" style="background:rgba(255,255,255,0.04);border-radius:10px;width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;">' + icon + '</div>'
          + '<span style="font-family:var(--mono);font-size:0.6rem;color:' + p.color + ';letter-spacing:0.1em;text-transform:uppercase;">' + p.category + '</span>'
          + (p.date ? '<span class="blog-date">' + p.date + '</span>' : '')
          + '</div>'
          + '<div class="cert-name" style="font-size:0.95rem;line-height:1.45;margin-bottom:0.65rem;">' + p.title + '</div>'
          + '<div class="cert-issuer" style="font-size:0.8rem;color:var(--muted2);line-height:1.65;margin-bottom:0.9rem;">' + p.summary + '</div>'
          + tag
          + '</div>';
      }
      grid.innerHTML = cards;
      grid.querySelectorAll('.blog-card').forEach(function(c, i) {
        attachTilt(c, 5);
        c.style.opacity = '0';
        c.style.transition = 'opacity 0.5s ' + (i * 0.07) + 's, transform 0.18s ease-out';
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.style.opacity = '1'; }); });
      });
    })();

    // ─── TILT ON SPEC + CERT CARDS ───
    document.querySelectorAll('.spec-card, .cert-card:not(.blog-card)').forEach(function(c) { attachTilt(c, 4); });

    // ─── COUNTER ANIMATION ───
    function runCounter(el) {
      var target = parseInt(el.dataset.target);
      var suffix = el.dataset.suffix || '';
      var current = 0;
      var step = Math.ceil(target / 30);
      var timer = setInterval(function() {
        current = Math.min(current + step, target);
        el.textContent = current + suffix;
        if (current >= target) {
          clearInterval(timer);
          el.textContent = target + suffix;
        }
      }, 40);
    }

    var counters = document.querySelectorAll('[data-target]');

    // Intersection observer — animate when scrolled into view
    var co = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          runCounter(e.target);
          co.unobserve(e.target);
        }
      });
    }, { threshold: 0.01 });
    counters.forEach(function(c) { co.observe(c); });

    // Immediately run counters already visible on load
    counters.forEach(function(c) {
      var r = c.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) runCounter(c);
    });

    // Fallback: force any still-zero counters after 800ms
    setTimeout(function() {
      counters.forEach(function(c) {
        if (c.textContent === '0' || c.textContent === '') runCounter(c);
      });
    }, 800);

    // Final safety: reveal all hidden elements after 2.5s
    setTimeout(function() {
      document.querySelectorAll('.reveal').forEach(function(el) { el.classList.add('visible'); });
      document.querySelectorAll('.tl-item').forEach(function(el) { el.classList.add('visible'); });
    }, 2500);

    // ═══════════════════════════════════════════════════════
    // BLOG ADMIN PANEL
    // ═══════════════════════════════════════════════════════
    var ICON_OPTIONS = ['edit','shield','code','lock','check','award'];
    var COLOR_OPTIONS = [
      { label: 'Cyan',   val: 'var(--cyan)'   },
      { label: 'Purple', val: '#a78bfa'        },
      { label: 'Green',  val: 'var(--green)'  },
      { label: 'Orange', val: 'var(--orange)' },
      { label: 'Purple2',val: '#8b5cf6'       }
    ];

    function openBlogAdmin() {
      document.getElementById('blog-admin-overlay').style.display = 'block';
      document.body.style.overflow = 'hidden';
      renderAdminPosts();
    }
    function closeBlogAdmin() {
      document.getElementById('blog-admin-overlay').style.display = 'none';
      document.body.style.overflow = '';
    }


    // ─── ADMIN PASSCODE LOCK ───
    // To change the passcode: run in browser console:
    //   crypto.subtle.digest('SHA-256', new TextEncoder().encode('YourNewPass')).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('')))
    // then paste the resulting hash below.
    var ADMIN_PASS_HASH = 'c14319135158f1d2ca3e5547addfe5299b68d1629464534e1a3773c5830474bf';
    var adminFails = 0, adminLockUntil = 0;

    function sha256Hex(str) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function(buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function(x) { return x.toString(16).padStart(2, '0'); }).join('');
      });
    }

    function requestAdminAccess() {
      if (sessionStorage.getItem('pkmAdminUnlocked') === '1') { openBlogAdmin(); return; }
      showAdminLock();
    }

    function showAdminLock() {
      var ov = document.getElementById('admin-lock-overlay');
      ov.style.display = 'flex';
      var inp = document.getElementById('admin-pass-input');
      inp.value = '';
      document.getElementById('admin-pass-error').textContent = '';
      setTimeout(function() { inp.focus(); }, 50);
    }

    function hideAdminLock() {
      document.getElementById('admin-lock-overlay').style.display = 'none';
    }

    function tryAdminUnlock() {
      var err = document.getElementById('admin-pass-error');
      var now = Date.now();
      if (now < adminLockUntil) {
        err.textContent = 'Too many attempts. Try again in ' + Math.ceil((adminLockUntil - now) / 1000) + 's.';
        return;
      }
      var val = document.getElementById('admin-pass-input').value;
      if (!val) { err.textContent = 'Enter passcode.'; return; }
      if (!(window.crypto && crypto.subtle)) { err.textContent = 'Secure context required (use HTTPS).'; return; }
      sha256Hex(val).then(function(h) {
        if (h === ADMIN_PASS_HASH) {
          sessionStorage.setItem('pkmAdminUnlocked', '1');
          adminFails = 0;
          hideAdminLock();
          openBlogAdmin();
        } else {
          adminFails++;
          var box = document.getElementById('admin-lock-box');
          box.style.animation = 'none';
          void box.offsetWidth;
          box.style.animation = 'lockShake 0.4s';
          if (adminFails >= 5) {
            adminLockUntil = Date.now() + 30000;
            adminFails = 0;
            err.textContent = 'Too many attempts. Locked for 30s.';
          } else {
            err.textContent = 'Incorrect passcode (' + adminFails + '/5).';
          }
          document.getElementById('admin-pass-input').value = '';
        }
      });
    }

    var adminTrigger = document.getElementById('blog-admin-trigger');
    if (adminTrigger) adminTrigger.addEventListener('click', requestAdminAccess);

    // Keyboard shortcut: Ctrl+Shift+B
    document.addEventListener('keydown', function(e) {
      if (e.ctrlKey && e.shiftKey && e.key === 'B') requestAdminAccess();
    });

    function renderAdminPosts() {
      var list = document.getElementById('admin-posts-list');
      list.innerHTML = '';
      BLOG_POSTS.forEach(function(p, i) {
        var card = document.createElement('div');
        card.style.cssText = 'background:#0d1017;border:1px solid #1a2030;border-radius:8px;padding:1.4rem;position:relative;';
        card.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">' +
            '<div style="font-family:\'JetBrains Mono\',monospace;font-size:0.65rem;color:#00d4ff;letter-spacing:0.1em;">POST #' + (i+1) + '</div>' +
            '<div style="display:flex;gap:0.5rem;">' +
              (i > 0 ? '<button onclick="moveBlogPost(' + i + ',-1)" style="' + adminBtnStyle('#222d40','#718096') + '">▲</button>' : '') +
              (i < BLOG_POSTS.length - 1 ? '<button onclick="moveBlogPost(' + i + ',1)" style="' + adminBtnStyle('#222d40','#718096') + '">▼</button>' : '') +
              '<button onclick="deleteBlogPost(' + i + ')" style="' + adminBtnStyle('rgba(255,107,53,0.1)','#ff6b35') + '">✕ DELETE</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1.4fr 1fr 0.8fr;gap:0.8rem;margin-bottom:0.8rem;">' +
            adminField('Title', 'post-title-'+i, p.title, 'text', true) +
            adminField('Category', 'post-cat-'+i, p.category, 'text', false) +
            adminField('Date (e.g. Jun 2026)', 'post-date-'+i, p.date || '', 'text', false) +
          '</div>' +
          '<div style="margin-bottom:0.8rem;">' +
            adminField('Summary', 'post-summary-'+i, p.summary, 'textarea', true) +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.8rem;">' +
            adminField('URL (use # for Coming Soon)', 'post-url-'+i, p.url, 'text', false) +
            adminSelectField('Icon', 'post-icon-'+i, ICON_OPTIONS, p.iconId) +
            adminColorField('Color', 'post-color-'+i, COLOR_OPTIONS, p.color) +
          '</div>';
        list.appendChild(card);
      });
    }

    function adminBtnStyle(bg, color) {
      return 'background:' + bg + ';border:1px solid ' + color + ';color:' + color + ';font-family:\'JetBrains Mono\',monospace;font-size:0.62rem;letter-spacing:0.08em;padding:0.3rem 0.65rem;border-radius:4px;cursor:pointer;';
    }

    function adminField(label, id, val, type, fullWidth) {
      var inputStyle = 'width:100%;background:#060810;border:1px solid #1a2030;border-radius:4px;color:#e8edf5;font-family:\'JetBrains Mono\',monospace;font-size:0.72rem;padding:0.5rem 0.7rem;outline:none;resize:vertical;';
      var input = type === 'textarea'
        ? '<textarea id="' + id + '" rows="3" style="' + inputStyle + '">' + escHtml(val) + '</textarea>'
        : '<input id="' + id + '" type="text" value="' + escHtml(val) + '" style="' + inputStyle + '"/>';
      return '<div' + (fullWidth ? '' : '') + '>' +
        '<div style="font-family:\'JetBrains Mono\',monospace;font-size:0.58rem;color:#4a5568;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.3rem;">' + label + '</div>' +
        input + '</div>';
    }

    function adminSelectField(label, id, options, current) {
      var opts = options.map(function(o) {
        return '<option value="' + o + '"' + (o === current ? ' selected' : '') + '>' + o + '</option>';
      }).join('');
      return '<div>' +
        '<div style="font-family:\'JetBrains Mono\',monospace;font-size:0.58rem;color:#4a5568;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.3rem;">' + label + '</div>' +
        '<select id="' + id + '" style="width:100%;background:#060810;border:1px solid #1a2030;border-radius:4px;color:#e8edf5;font-family:\'JetBrains Mono\',monospace;font-size:0.72rem;padding:0.5rem 0.7rem;outline:none;">' + opts + '</select>' +
      '</div>';
    }

    function adminColorField(label, id, options, current) {
      var opts = options.map(function(o) {
        return '<option value="' + o.val + '"' + (o.val === current ? ' selected' : '') + '>' + o.label + '</option>';
      }).join('');
      return '<div>' +
        '<div style="font-family:\'JetBrains Mono\',monospace;font-size:0.58rem;color:#4a5568;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.3rem;">' + label + '</div>' +
        '<select id="' + id + '" style="width:100%;background:#060810;border:1px solid #1a2030;border-radius:4px;color:#e8edf5;font-family:\'JetBrains Mono\',monospace;font-size:0.72rem;padding:0.5rem 0.7rem;outline:none;">' + opts + '</select>' +
      '</div>';
    }

    function escHtml(str) {
      return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function saveBlogAdmin() {
      for (var i = 0; i < BLOG_POSTS.length; i++) {
        var title   = document.getElementById('post-title-'+i);
        var cat     = document.getElementById('post-cat-'+i);
        var summary = document.getElementById('post-summary-'+i);
        var url     = document.getElementById('post-url-'+i);
        var icon    = document.getElementById('post-icon-'+i);
        var color   = document.getElementById('post-color-'+i);
        var date    = document.getElementById('post-date-'+i);
        if (title)   BLOG_POSTS[i].title    = title.value;
        if (date)    BLOG_POSTS[i].date     = date.value;
        if (cat)     BLOG_POSTS[i].category = cat.value;
        if (summary) BLOG_POSTS[i].summary  = summary.value;
        if (url)     BLOG_POSTS[i].url      = url.value;
        if (icon)    BLOG_POSTS[i].iconId   = icon.value;
        if (color)   BLOG_POSTS[i].color    = color.value;
      }
      // Re-render blog section
      (function renderBlogFromAdmin() {
        var grid = document.getElementById('blog-grid');
        if (!grid) return;
        var cards = '';
        for (var i = 0; i < BLOG_POSTS.length; i++) {
          var p = BLOG_POSTS[i];
          var icon = (BLOG_ICONS[p.iconId] || BLOG_ICONS.edit).replace('currentColor', p.color);
          var isLive = p.url && p.url !== '#';
          var tag = isLive
            ? '<a href="' + p.url + '" target="_blank" class="blog-read-link">Read Post <span class="arr">&#8599;</span></a>'
            : '<span class="blog-coming">Coming Soon</span>';
          cards += '<div class="cert-card blog-card shine">'
            + '<div style="display:flex;align-items:center;gap:0.8rem;margin-bottom:0.8rem;width:100%;">'
            + '<div class="cert-logo-wrap" style="background:rgba(255,255,255,0.04);border-radius:10px;width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;">' + icon + '</div>'
            + '<span style="font-family:var(--mono);font-size:0.6rem;color:' + p.color + ';letter-spacing:0.1em;text-transform:uppercase;">' + p.category + '</span>'
            + (p.date ? '<span class="blog-date">' + p.date + '</span>' : '')
            + '</div>'
            + '<div class="cert-name" style="font-size:0.95rem;line-height:1.45;margin-bottom:0.65rem;">' + p.title + '</div>'
            + '<div class="cert-issuer" style="font-size:0.8rem;color:var(--muted2);line-height:1.65;margin-bottom:0.9rem;">' + p.summary + '</div>'
            + tag
            + '</div>';
        }
        grid.innerHTML = cards;
        grid.querySelectorAll('.blog-card').forEach(function(c) { attachTilt(c, 5); });
      })();

      // Show saved status
      var status = document.getElementById('admin-status');
      status.textContent = '✓ Changes applied to blog section!';
      status.style.color = '#10b981';
      setTimeout(function() { status.textContent = ''; }, 3000);
    }

    function addBlogPost() {
      BLOG_POSTS.push({
        title:    "New Blog Post",
        category: "Category",
        color:    "var(--cyan)",
        iconId:   "edit",
        date:     "",
        summary:  "Write your post summary here.",
        url:      "#"
      });
      renderAdminPosts();
      // Scroll to bottom of list
      var list = document.getElementById('admin-posts-list');
      list.lastElementChild && list.lastElementChild.scrollIntoView({ behavior: 'smooth' });
    }

    function deleteBlogPost(index) {
      if (BLOG_POSTS.length <= 1) { alert('Must have at least one post.'); return; }
      BLOG_POSTS.splice(index, 1);
      renderAdminPosts();
    }

    function moveBlogPost(index, direction) {
      var newIndex = index + direction;
      if (newIndex < 0 || newIndex >= BLOG_POSTS.length) return;
      var tmp = BLOG_POSTS[index];
      BLOG_POSTS[index] = BLOG_POSTS[newIndex];
      BLOG_POSTS[newIndex] = tmp;
      renderAdminPosts();
    }

  
