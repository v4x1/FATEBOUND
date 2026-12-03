'use strict';

/* FATEBOUND — Settings */

const SETTINGS = { isActive: false };

function loadStored() {
  const sfx = localStorage.getItem('fb_sfx_vol');
  const music = localStorage.getItem('fb_music_vol');
  const musicOn = localStorage.getItem('fb_music_enabled');
  const reduce = localStorage.getItem('fb_reduce_motion');
  if (sfx != null) window.AudioState.sfxVolume = parseFloat(sfx);
  if (music != null) window.AudioState.musicVolume = parseFloat(music);
  if (musicOn != null) window.AudioState.musicEnabled = musicOn === '1';
  if (reduce != null) document.documentElement.classList.toggle('reduced-motion', reduce === '1');
}

SETTINGS.onShow = function () {
  SETTINGS.isActive = true;
  loadStored();
  const st = window.AudioState;
  document.getElementById('sfx-vol').value = st.sfxVolume * 100;
  document.getElementById('music-vol').value = st.musicVolume * 100;
  document.getElementById('music-toggle').checked = st.musicEnabled;
  document.getElementById('reduce-motion').checked = document.documentElement.classList.contains('reduced-motion');

  document.getElementById('sfx-vol').oninput = (e) => { st.sfxVolume = parseFloat(e.target.value) / 100; localStorage.setItem('fb_sfx_vol', st.sfxVolume); };
  document.getElementById('music-vol').oninput = (e) => { st.musicVolume = parseFloat(e.target.value) / 100; localStorage.setItem('fb_music_vol', st.musicVolume); };
  document.getElementById('music-toggle').onchange = (e) => { window.musicToggle(e.target.checked); localStorage.setItem('fb_music_enabled', e.target.checked ? '1' : '0'); };
  document.getElementById('reduce-motion').onchange = (e) => {
    const on = e.target.checked;
    document.documentElement.classList.toggle('reduced-motion', on);
    localStorage.setItem('fb_reduce_motion', on ? '1' : '0');
  };
  document.getElementById('btn-back-settings').addEventListener('click', () => { window.AudioSFX.uiClick(); window.APP.show('menu'); });
};
SETTINGS.onHide = function () { SETTINGS.isActive = false; };
window.APP.register('settings', SETTINGS);
