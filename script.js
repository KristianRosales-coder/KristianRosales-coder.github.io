// ===== Theme toggle =====
const root = document.documentElement;
const isDark = () =>
  root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
document.getElementById('themeToggle').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// ===== Mobile menu =====
const navLinks = document.getElementById('navLinks');
document.getElementById('menuBtn').addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ===== Nav border on scroll + active link =====
const nav = document.getElementById('nav');
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...navLinks.querySelectorAll('a[href^="#"]')];
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 10);
  let current = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 120) current = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Reveal on scroll =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => {
  const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  const i = siblings.indexOf(el);
  if (siblings.length > 1) el.style.transitionDelay = (i * 90) + 'ms';
  io.observe(el);
});

// ===== Process line draws when steps come into view =====
const steps = document.querySelector('.steps');
if (steps) new IntersectionObserver(([e], o) => {
  if (e.isIntersecting) { steps.classList.add('drawn'); o.disconnect(); }
}, { threshold: 0.15 }).observe(steps);

// ===== Project filters =====
document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project').forEach(p => {
      p.classList.toggle('hide', f !== 'all' && p.dataset.cat !== f);
    });
  });
});


// ===== Hero intro =====
// 1) Greeting types in  2) it slides up as the headline opens  3) the word keeps rotating upward
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.getElementById('hero');
const greet = document.getElementById('greetText');
const rotator = document.getElementById('rotator');
const WORDS = ['AI agents', 'LLM apps', 'automations', 'chatbots', 'smart prompts'];
const wait = ms => new Promise(r => setTimeout(r, ms));

function fitRotator(el) { rotator.style.width = Math.ceil(el.getBoundingClientRect().width) + 'px'; }

function startRotator() {
  let i = 0;
  fitRotator(rotator.querySelector('.is-current'));
  setInterval(() => {
    const current = rotator.querySelector('.is-current');
    i = (i + 1) % WORDS.length;
    const next = document.createElement('span');
    next.className = 'rot-word';
    next.textContent = WORDS[i];
    rotator.appendChild(next);
    next.getBoundingClientRect();           // let the browser place it below first
    current.classList.replace('is-current', 'is-leaving');
    next.classList.add('is-current');
    fitRotator(next);
    setTimeout(() => current.remove(), 800);
  }, 2600);
  addEventListener('resize', () => fitRotator(rotator.querySelector('.is-current')));
}

async function playIntro() {
  const text = greet.textContent;
  if (reduce) { hero.classList.add('greeted', 'opened'); startRotator(); return; }
  greet.textContent = '';
  greet.classList.add('typing');
  await wait(400);
  for (const ch of text) { greet.textContent += ch; await wait(ch === ' ' ? 70 : 45 + Math.random() * 40); }
  greet.classList.remove('typing');
  hero.classList.add('greeted');           // sparkle pops in
  await wait(900);
  hero.classList.add('opened');            // greeting moves up, headline rises in
  await wait(1600);
  startRotator();
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(playIntro);

// ===== Typing terminal =====
const lines = [
  '<span class="c"># an AI agent with a job</span>',
  '<span class="k">from</span> agents <span class="k">import</span> Agent, tools',
  '',
  'agent = <span class="f">Agent</span>(',
  '    role=<span class="s">"Operations assistant"</span>,',
  '    tools=[tools.email, tools.sheets, tools.crm],',
  '    guardrails=<span class="s">"human approves sends"</span>,',
  ')',
  '',
  'agent.<span class="f">run</span>(<span class="s">"Triage today\'s inbox"</span>)',
  '<span class="ok">✓ 42 emails sorted</span>',
  '<span class="ok">✓ 7 leads logged to CRM</span>',
  '<span class="ok">✓ 12 replies drafted for review</span>',
  '<span class="c"># ~2 hours saved today</span>',
];
const typed = document.getElementById('typed');
if (reduce) {
  typed.innerHTML = lines.join('\n');
} else {
  let li = 0, ci = 0, out = '';
  // Type characters of the visible text while keeping HTML tags intact
  const tick = () => {
    if (li >= lines.length) return;
    const line = lines[li];
    if (ci >= line.length) {
      out += '\n'; li++; ci = 0;
      typed.innerHTML = out;
      return setTimeout(tick, 160);
    }
    if (line[ci] === '<') {
      const end = line.indexOf('>', ci);
      out += line.slice(ci, end + 1); ci = end + 1;
    } else if (line[ci] === '&') {
      const end = line.indexOf(';', ci);
      out += line.slice(ci, end + 1); ci = end + 1;
    } else {
      out += line[ci++];
    }
    typed.innerHTML = out;
    setTimeout(tick, 18 + Math.random() * 30);
  };
  // Start typing only when the terminal scrolls into view
  const termObs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { termObs.disconnect(); setTimeout(tick, 300); }
  }, { threshold: 0.4 });
  termObs.observe(typed);
}

// ===== Copy email =====
const toast = document.getElementById('toast');
document.getElementById('copyEmail').addEventListener('click', async () => {
  const email = document.getElementById('emailLink').getAttribute('href').replace('mailto:', '');
  try { await navigator.clipboard.writeText(email); toast.textContent = 'Email copied'; }
  catch (e) { toast.textContent = email; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
});

document.getElementById('year').textContent = new Date().getFullYear();

// ===== Neural-network background (hero) =====
// Dots drift slowly; nearby dots link up; dots near the mouse glow and connect to it.
(() => {
  const canvas = document.getElementById('net');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, nodes = [], running = true, mouse = { x: -999, y: -999 };
  const css = n => getComputedStyle(root).getPropertyValue(n).trim();

  function resize() {
    dpr = 1;  // full resolution isn't needed for faint lines; keeps it light
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(55, (w * h) / 20000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
    }));
  }

  let last = 0, a = css('--accent'), b = css('--accent-2');
  new MutationObserver(() => { a = css('--accent'); b = css('--accent-2'); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { a = css('--accent'); b = css('--accent-2'); });

  function frame(now = 0) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (now - last < 33) return;   // ~30 fps is plenty for slow drifting dots
    last = now;
    ctx.clearRect(0, 0, w, h);
    const link = 130;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y, d = Math.hypot(dx, dy);
        if (d < link) {
          ctx.globalAlpha = (1 - d / link) * .35;
          ctx.strokeStyle = a;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      }
      const md = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
      if (md < 180) {
        ctx.globalAlpha = (1 - md / 180) * .7;
        ctx.strokeStyle = b;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.globalAlpha = md < 180 ? .95 : .55;
      ctx.fillStyle = md < 180 ? b : a;
      ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, md < 180 ? 2.4 : 1.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const heroEl = document.getElementById('hero');
  heroEl.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  heroEl.addEventListener('mouseleave', () => { mouse = { x: -999, y: -999 }; });
  // Pause when the hero is off screen to save battery
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(frame);
  }).observe(heroEl);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(resize, 150); });
  resize(); requestAnimationFrame(frame);
})();
