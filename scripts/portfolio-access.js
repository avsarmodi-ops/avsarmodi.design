(() => {
  const key = 'avsar-portfolio-access-v1';
  const digest = '8ae260bbf753bb85b8d24307f1aa8dd9d6090e25258d4c7eaecddbaf6ff27c02';
  try { if (sessionStorage.getItem(key) === digest) return; } catch (_) {}
  const style = document.createElement('style');
  style.textContent = `
    html.portfolio-locked body > :not(.portfolio-access) { display:none!important; }
    html.portfolio-locked body { min-height:100svh; margin:0; background:#101722; color:#f4f5f8; }
    .portfolio-access { position:relative; isolation:isolate; min-height:100svh; display:grid; grid-template-rows:auto 1fr auto; gap:48px; padding:clamp(24px,4vw,64px); box-sizing:border-box; overflow:hidden; font-family:'Instrument Sans',Arial,sans-serif; background:radial-gradient(ellipse at 15% 38%,#1c35494d,transparent 65%),radial-gradient(ellipse at 95% 92%,#51385255,transparent 60%); }
    .access-brand { font-size:24px; font-weight:600; letter-spacing:-.03em; }
    .access-layout { width:100%; max-width:1320px; margin:auto; display:grid; grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr); align-items:center; gap:clamp(48px,8vw,140px); padding-block:32px; }
    .portfolio-access .access-kicker { font-size:13px; letter-spacing:.08em; margin:0 0 24px; color:#b7c9d7; }
    .portfolio-access h1 { margin:0; font-size:clamp(36px,4.4vw,64px); font-weight:500; line-height:1.08; letter-spacing:-.045em; }
    .portfolio-access h1 span { display:block; }
    .portfolio-access h1 em { display:block; font-family:'Cormorant Garamond',Georgia,serif; font-weight:400; color:#b8d5e5; letter-spacing:-.035em; }
    .portfolio-access .experience-role { font-family:'IBM Plex Mono',monospace; font-size:.9em; font-weight:400; letter-spacing:-.035em; }
    .portfolio-access form { width:100%; max-width:360px; justify-self:end; border-top:1px solid #c5d5e033; padding-top:28px; }
    .portfolio-access h2 { margin:0 0 10px; font-size:25px; line-height:1.25; font-weight:500; letter-spacing:-.02em; }
    .portfolio-access p { margin:0 0 28px; color:#b6c1ce; font-size:16px; line-height:1.6; }
    .portfolio-access label { display:block; margin-bottom:8px; font-size:14px; }
    .portfolio-access .access-label { position:absolute; width:1px; height:1px; margin:-1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .portfolio-access input { box-sizing:border-box; width:100%; min-height:52px; padding:12px 14px; border:1px solid #66778a; border-radius:5px; background:#ffffff06; color:#fff; font:inherit; font-size:16px; }
    .portfolio-access input[aria-invalid=true] { border-color:#e7a5a5; }
    .portfolio-access button { width:100%; min-height:50px; margin-top:14px; border:0; border-radius:5px; background:#d7e6ef; color:#142230; font:inherit; font-size:15px; font-weight:600; cursor:pointer; }
    .portfolio-access button:hover { background:#edf6fb; }
    .portfolio-access button:disabled { cursor:wait; opacity:.65; }
    .portfolio-access :focus-visible { outline:2px solid #a0d4f0; outline-offset:4px; }
    .portfolio-access .access-message { min-height:24px; margin:12px 0 0; color:#ffbfbe; font-size:14px; }
    .access-footer { display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px 24px; border-top:1px solid #c5d5e020; padding-top:20px; color:#9caebf; font-size:13px; line-height:1.6; }
    @media(max-width:760px) { .portfolio-access { gap:32px; } .access-layout { grid-template-columns:1fr; gap:48px; padding-block:16px; } .portfolio-access form { justify-self:start; max-width:420px; } .portfolio-access h1 { font-size:clamp(34px,7vw,52px); } }
    @media(prefers-reduced-motion:no-preference) { .access-layout { animation:access-arrive 700ms cubic-bezier(.22,1,.36,1) both; } .portfolio-access button,.portfolio-access input { transition:background-color 180ms ease,border-color 180ms ease; } @keyframes access-arrive { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } } }
  `;
  document.head.append(style);
  document.documentElement.classList.add('portfolio-locked');
  const show = () => {
    const gate = document.createElement('section');
    gate.className = 'portfolio-access';
    gate.setAttribute('aria-label', 'Portfolio access');
    gate.innerHTML = '<div class="access-brand">Avsar Modi.</div><div class="access-layout"><div class="access-intro"><p class="access-kicker">SELECTED WORK / AVSAR MODI</p><h1>I’m a designer working across product design, <strong class="experience-role">experience design</strong>, and <em>graphic &amp; print design.</em></h1></div><form aria-labelledby="access-heading"><h2 id="access-heading">Log in to view my work.</h2><p>Enter the portfolio password to explore.</p><label class="access-label" for="portfolio-password">Password</label><input id="portfolio-password" type="password" placeholder="Password" autocomplete="current-password" aria-describedby="access-message" required><button type="submit">View portfolio</button><p class="access-message" id="access-message" role="status" aria-live="polite"></p></form></div><div class="access-footer"><span>Product · Experience · Graphic &amp; print</span><span>Based in Chicago</span></div>';

    document.body.prepend(gate);
    const input = gate.querySelector('input');
    const message = gate.querySelector('.access-message');
    const button = gate.querySelector('button');
    input.focus({ preventScroll:true });
    gate.querySelector('form').addEventListener('submit', async (event) => {
      event.preventDefault();
      button.disabled = true;
      try {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.value));
        const value = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
        if (value !== digest) {
          message.textContent = 'That password didn’t match. Please try again.';
          input.setAttribute('aria-invalid','true');
          input.select();
          return;
        }
        try { sessionStorage.setItem(key, digest); } catch (_) {}
        document.documentElement.classList.remove('portfolio-locked');
        gate.remove(); style.remove();
        document.querySelector('main')?.setAttribute('tabindex','-1');
        document.querySelector('main')?.focus({ preventScroll:true });
      } catch (_) {
        message.textContent = 'Please open the secure website and try again.';
      } finally { button.disabled = false; }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once:true });
  else show();
})();
