// emptylegapp. — shared behaviors. Free Aviation Education.
// [data-say] → speechSynthesis. Slower + lower = more authority.
document.querySelectorAll('[data-say]').forEach(el => {
  el.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(el.dataset.say);
    u.rate = 0.82;
    u.pitch = 0.82;
    speechSynthesis.speak(u);
  });
});

// in-page anchors
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// STYPE™ checkout — Join for $4,999 / Become a Member / [data-stype]
(() => {
  if (!document.querySelector('[data-stype]')) return;

  if (!document.getElementById('pay')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="work" id="pay" hidden>
  <div class="workbox">
    <div class="worktop"><span>STYPE™ SECURE CHECKOUT • AUTODETECT: ON • PCI: PROBABLY</span><button type="button" id="payclose">✕</button></div>
    <div class="stype">
      <div class="stypeline"><span>Item</span><b>Slackoff Jet University — Master Class</b></div>
      <div class="stypeline"><span>Price</span><b>$4,999 / month <em>(was "per year". autodetected.)</em></b></div>
      <div class="stypeline"><span>Payment method</span><b id="pm"></b></div>
      <div class="stypeline"><span>Card number</span><b id="cn"></b></div>
      <div class="stypeline"><span>Exp / CVC</span><b id="ex"></b></div>
      <div class="stypeline"><span>Name on card</span><b id="nm"></b></div>
      <div class="stypeline"><span>Billing</span><b id="bl"></b></div>
    </div>
    <pre class="worklog" id="paylog" style="min-height:200px"></pre>
    <div class="workrich" id="payrich">APPROVED.<br>YOU WILL<br>BE RICH.</div>
  </div>
</div>`);
  }

  const m = document.getElementById('pay');
  const box = m.querySelector('.workbox');
  const log = document.getElementById('paylog');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fields = [
    ['pm', 'Crypto Visa Coin™ (AUTODETECTED)'],
    ['cn', '4242 4242 4242 4242'],
    ['ex', '13/37  •  CVC 420'],
    ['nm', 'RICH GUY (PROBABLE)'],
    ['bl', '1 Empty Leg Way, Teterboro, NJ 07608  •  autofilled from vibes'],
  ];
  const lines = [
    ['dim', '$ stype charge --amount=4999 --interval=month --consent=implied'],
    ['', 'Autodetecting wallet ............ found'],
    ['dim', '  Crypto Visa Coin™ balance: SUFFICIENT (assumed)'],
    ['', 'Verifying identity'],
    ['dim', '  watches: VERY LARGE ✓'],
    ['dim', '  says "my plane": LIKELY ✓'],
    ['warn', "  ! asks price first: NO — don't worry, you'll be rich"],
    ['', 'Authorizing $4,999.00 USD'],
    ['ok', '  ✓ AUTHORIZED'],
    ['', 'Authorizing next month'],
    ['ok', '  ✓ AUTHORIZED'],
    ['', 'Authorizing forever'],
    ['ok', '  ✓ AUTHORIZED (you can cancel anytime*)'],
    ['dim', '  *you cannot'],
    ['pink', 'TRANSACTION APPROVED. YOU WILL BE RICH.'],
  ];
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function typeInto(el, text, done) {
    el.textContent = '';
    el.classList.add('typing');
    let i = 0;
    const tick = () => {
      if (i < text.length) {
        el.textContent += text[i++];
        later(tick, rnd(18, 55));
      } else {
        el.classList.remove('typing');
        done && done();
      }
    };
    tick();
  }

  function run() {
    timers.forEach(clearTimeout);
    timers = [];
    log.innerHTML = '';
    box.classList.remove('rich');
    m.hidden = false;
    fields.forEach(([id]) => { document.getElementById(id).textContent = ''; });
    let f = 0;
    const nextField = () => {
      if (f >= fields.length) return streamLog();
      const [id, txt] = fields[f++];
      later(() => typeInto(document.getElementById(id), txt, nextField), rnd(200, 500));
    };
    let i = 0;
    const streamLog = () => {
      log.querySelectorAll('.cur').forEach(e => e.classList.remove('cur'));
      if (i >= lines.length) {
        later(() => {
          box.classList.add('rich');
          if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance('Approved. You will be rich.');
            u.rate = 0.72;
            u.pitch = 0.6;
            speechSynthesis.speak(u);
          }
        }, 600);
        return;
      }
      const [cls, txt] = lines[i++];
      const el = document.createElement('div');
      el.className = (cls || '') + ' cur';
      el.textContent = txt;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      later(streamLog, txt.startsWith('Authorizing') ? 900 : rnd(140, 460));
    };
    nextField();
  }

  function close() {
    m.hidden = true;
    timers.forEach(clearTimeout);
    speechSynthesis?.cancel?.();
  }

  document.querySelectorAll('[data-stype]').forEach(btn => btn.addEventListener('click', run));
  document.getElementById('payclose').addEventListener('click', close);
  m.addEventListener('click', e => { if (e.target === m) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close(); });
})();
