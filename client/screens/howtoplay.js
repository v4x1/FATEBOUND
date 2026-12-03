'use strict';

/* FATEBOUND — How to Play */

const HOWTO = { isActive: false };

HOWTO.onShow = function () {
  HOWTO.isActive = true;
  document.getElementById('btn-back-howto').addEventListener('click', () => { window.AudioSFX.uiClick(); window.APP.show('menu'); });
};
HOWTO.onHide = function () { HOWTO.isActive = false; };
window.APP.register('howtoplay', HOWTO);
