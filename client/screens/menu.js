'use strict';

/* FATEBOUND — Main Menu screen */

import { cardArt } from '../js/cardArt.js';
import { allCards } from '../../server/game/cards.js';

const MENU = {
  isActive: false,
  bgCards: [],
  raf: null,
};

const CARD_POOL = allCards().filter(c => c.type === 'unit');

function createBlob() {
  const b = document.createElement('div');
  b.className = 'blob';
  const x = Math.random() * 100;
  const y = Math.random() * 100;
  const s = 40 + Math.random() * 60;
  b.style.left = x + '%';
  b.style.top = y + '%';
  b.style.width = s + 'px';
  b.style.height = s + 'px';
  b.style.background = `radial-gradient(circle at 30% 30%, ${pick(['#22d3ee','#f472b6','#c084fc','#ef4444'])}, transparent 70%)`;
  b.style.filter = 'blur(48px)';
  b.style.opacity = 0.35 + Math.random() * 0.35;
  b.style.animation = `float ${6 + Math.random() * 8}s ease-in-out infinite`;
  b.style.animationDelay = Math.random() * 5 + 's';
  b.style.pointerEvents = 'none';
  return b;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function buildFloatingCards() {
  const container = document.getElementById('menu-floating');
  if (!container) return;
  const sel = CARD_POOL.slice(0).sort(() => Math.random() - 0.5).slice(0, 6);
  sel.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'menu-card';
    el.innerHTML = cardArt(c);
    el.style.left = (12 + i * 17) + '%';
    el.style.top = (20 + i * 14) + '%';
    el.style.scale = 0.7 + Math.random() * 0.5;
    el.style.animation = `float ${5 + Math.random() * 6}s ease-in-out infinite alternate`;
    el.style.animationDelay = Math.random() * 4 + 's';
    container.appendChild(el);
    MENU.bgCards.push(el);
  });
}

MENU.onShow = function () {
  MENU.isActive = true;
  ensureBlobs();
  buildFloatingCards();
  document.getElementById('menu-music-indicator').textContent =
    window.AudioState.musicEnabled ? 'Music: ON' : 'Music: OFF';
};

MENU.onHide = function () {
  MENU.isActive = false;
};

function ensureBlobs() {
  const container = document.getElementById('menu-bg');
  if (!container || container.dataset.done) return;
  for (let i = 0; i < 6; i++) container.appendChild(createBlob());
  container.dataset.done = '1';
}

function btn(id, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', () => { window.AudioSFX.uiClick(); handler(); });
}

MENU.init = function () {
  btn('btn-create', () => { window.APP.show('lobby'); });
  btn('btn-join', () => { openJoinModal(); });
  btn('btn-howto', () => { window.APP.show('howtoplay'); });
  btn('btn-settings', () => { window.APP.show('settings'); });
  btn('btn-profile', () => { toast('Profile: your collection and win streak live here.'); });
};

function openJoinModal() {
  let modal = document.getElementById('join-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'join-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal">
        <section>
          <h2>Join Room</h2>
          <p class="section-sub">Enter the room code shared by the host.</p>
          <div style="display:flex;gap:10px;margin-bottom:8px">
            <input id="join-code" class="input" maxlength="4" placeholder="ABCD" style="flex:1;text-transform:uppercase"/>
            <button class="btn" id="join-go">Join</button>
          </div>
          <p style="color:#64748b;font-size:0.85rem">Ask the host for their room code, shown in the lobby.</p>
        </section>
        <div class="row">
          <button class="btn ghost" id="join-cancel">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('#join-cancel').onclick = () => { window.AudioSFX.uiClick(); modal.remove(); };
    modal.querySelector('#join-go').onclick = () => {
      const code = document.getElementById('join-code').value.trim().toUpperCase();
      if (!code) return toast('Enter a room code.', 'warn');
      window.AudioSFX.uiClick();
      modal.remove();
      window.APP.send('join', { code, name: window.APP.playerName });
    };
    modal.querySelector('#join-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') modal.querySelector('#join-go').click();
    });
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  } else {
    modal.style.display = 'flex';
  }
}

window.APP.register('menu', MENU);
