(() => {
  const key = 'avsar-portfolio-access-v1';
  const digest = '8ae260bbf753bb85b8d24307f1aa8dd9d6090e25258d4c7eaecddbaf6ff27c02';
  try { if (sessionStorage.getItem(key) === digest) return; } catch (_) {}
  const style = document.createElement('style');
  style.textContent = `
    html.portfolio-locked body > :not(.portfolio-access) { display:none!important; }
    html.portfolio-locked body { min-height:100svh; margin:0; background:#101923; color:#f4f6f8; }
    .portfolio-access { min-height:100svh; display:grid; place-items:center; padding:32px 24px; box-sizing:border-box; font-family:'Instrument Sans',Arial,sans-serif; }
    .portfolio-access form { width:100%; max-width:360px; }
    .portfolio-access h1 { margin:0 0 12px; font-size:30px; line-height:1.2; letter-spacing:-.03em; }
    .portfolio-access p { margin:0 0 28px; color:#bac5ce; font-size:16px; line-height:1.5; }
    .portfolio-access label { display:block; margin-bottom:8px; font-size:14px; }
    .portfolio-access input { box-sizing:border-box; width:100%; min-height:48px; padding:12px; border:1px solid #708294; border-radius:6px; background:#192634; color:#fff; font:inherit; font-size:16px; }
    .portfolio-access button { width:100%; min-height:48px; margin-top:14px; border:0; border-radius:6px; background:#f3f6f9; color:#142230; font:inherit; font-size:15px; font-weight:600; cursor:pointer; }
    .portfolio-access :focus-visible { outline:2px solid #85caed; outline-offset:4px; }
    .portfolio-access .access-message { min-height:24px; margin:12px 0 0; color:#ffbfbe; font-size:14px; }
  `;
  document.head.append(style);
  document.documentElement.classList.add('portfolio-locked');
  const show = () => {
    const gate = document.createElement('section');
    gate.className = 'portfolio-access';
    gate.setAttribute('aria-label', 'Portfolio access');
    gate.innerHTML = '<form><h1>Avsar Modi.</h1><p>Enter the password to view my portfolio.</p><label for="portfolio-password">Password</label><input id="portfolio-password" type="password" autocomplete="current-password" required><button type="submit">View portfolio</button><p class="access-message" role="status" aria-live="polite"></p></form>';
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
