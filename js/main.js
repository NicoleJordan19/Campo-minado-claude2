/** main.js — Ponto de entrada. */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('app');
    window.game = new window.Minesweeper.Game(root); // "game" global facilita depurar no console
  });
})();
