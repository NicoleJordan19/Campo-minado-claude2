/**
 * game.js — Controlador: liga a lógica (Board) ao DOM.
 * Expõe: Minesweeper.Game
 */
(function (global) {
  'use strict';

  const { LEVELS, Board, Led } = global.Minesweeper;
  const FACES = { ready: '🙂', playing: '🙂', pressing: '😮', won: '😎', lost: '😵' };
  const MAX_SECONDS = 999;

  class Game {
    constructor(root) {
      this.root = root;
      this.boardEl = root.querySelector('#board');
      this.faceEl = root.querySelector('#face');
      this.menuToggle = root.querySelector('#menu-toggle');
      this.menuList = root.querySelector('#menu-list');
      this.mineLed = new Led(root.querySelector('#mine-counter'));
      this.timerLed = new Led(root.querySelector('#timer'));

      this.levelKey = 'beginner';
      this.seconds = 0;
      this.timerId = null;
      this.cellEls = [];

      this._bindEvents();
      this.newGame();
    }

    /* ---------- Ciclo de vida ---------- */

    newGame(levelKey) {
      if (levelKey && LEVELS[levelKey]) this.levelKey = levelKey;
      this._stopTimer();
      this.seconds = 0;
      this.board = new Board(LEVELS[this.levelKey]);
      this._buildGrid();
      this._markCurrentLevel();
      this.render();
    }

    _buildGrid() {
      const { rows, cols, total } = this.board;
      this.boardEl.style.setProperty('--cols', cols);
      this.boardEl.setAttribute('aria-rowcount', rows);
      this.boardEl.setAttribute('aria-colcount', cols);

      const fragment = document.createDocumentFragment();
      this.cellEls = [];
      for (let i = 0; i < total; i++) {
        const el = document.createElement('div');
        el.className = 'cell';
        el.dataset.index = i;
        el.setAttribute('role', 'gridcell');
        fragment.appendChild(el);
        this.cellEls.push(el);
      }
      this.boardEl.replaceChildren(fragment);
    }

    /* ---------- Eventos ---------- */

    _bindEvents() {
      this.boardEl.addEventListener('click', (e) => {
        const i = this._indexFrom(e);
        if (i === null) return;
        const before = this.board.state;
        if (this.board.cells[i].revealed) this.board.chord(i);
        else this.board.reveal(i);
        this._afterMove(before);
      });

      this.boardEl.addEventListener('contextmenu', (e) => {
        e.preventDefault(); // bloqueia o menu do navegador
        const i = this._indexFrom(e);
        if (i === null) return;
        this.board.toggleFlag(i);
        this.render();
      });

      // Carinha de "surpresa" enquanto o botão está pressionado
      this.boardEl.addEventListener('mousedown', (e) => {
        if (e.button === 0 && !this.board.isOver()) this.faceEl.textContent = FACES.pressing;
      });
      document.addEventListener('mouseup', () => {
        if (!this.board.isOver()) this.faceEl.textContent = FACES[this.board.state];
      });

      this.faceEl.addEventListener('click', () => this.newGame());

      document.addEventListener('keydown', (e) => {
        if (e.key === 'F2') { e.preventDefault(); this.newGame(); }
        if (e.key === 'Escape') this._toggleMenu(false);
      });

      // Menu
      this.menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this._toggleMenu(this.menuList.hidden);
      });
      this.menuList.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.level) this.newGame(btn.dataset.level);
        else if (btn.dataset.action === 'new') this.newGame();
      });
      document.addEventListener('click', () => this._toggleMenu(false));
    }

    _indexFrom(event) {
      const el = event.target.closest('.cell');
      return el ? Number(el.dataset.index) : null;
    }

    _toggleMenu(open) {
      this.menuList.hidden = !open;
      this.menuToggle.setAttribute('aria-expanded', String(open));
    }

    _markCurrentLevel() {
      this.menuList.querySelectorAll('[data-level]').forEach((btn) => {
        btn.classList.toggle('is-current', btn.dataset.level === this.levelKey);
      });
    }

    _afterMove(previousState) {
      if (previousState === 'ready' && this.board.state === 'playing') this._startTimer();
      if (this.board.isOver()) this._stopTimer();
      this.render();
    }

    /* ---------- Cronômetro ---------- */

    _startTimer() {
      this._stopTimer();
      this.seconds = 1; // como no original, o relógio começa em 1
      this.timerLed.set(this.seconds);
      this.timerId = setInterval(() => {
        this.seconds = Math.min(this.seconds + 1, MAX_SECONDS);
        this.timerLed.set(this.seconds);
      }, 1000);
    }

    _stopTimer() {
      clearInterval(this.timerId);
      this.timerId = null;
    }

    /* ---------- Renderização ---------- */

    render() {
      const { board } = this;
      const lost = board.state === 'lost';

      board.cells.forEach((cell, i) => {
        const el = this.cellEls[i];
        const classes = ['cell'];
        let text = '';
        let label = 'Fechada';

        if (cell.revealed) {
          classes.push('revealed');
          if (cell.adjacent > 0) {
            classes.push(`n${cell.adjacent}`);
            text = String(cell.adjacent);
          }
          label = cell.adjacent > 0 ? `Número ${cell.adjacent}` : 'Vazia';
        } else if (cell.flagged) {
          if (lost && !cell.mine) { classes.push('wrong'); label = 'Bandeira errada'; }
          else { classes.push('flagged'); label = 'Bandeira'; }
        } else if (lost && cell.mine) {
          classes.push('mine');
          label = 'Mina';
        }
        if (cell.exploded) classes.push('exploded', 'mine');

        el.className = classes.join(' ');
        el.textContent = text;
        el.setAttribute('aria-label', label);
      });

      this.mineLed.set(board.mines - board.flagCount);
      this.timerLed.set(this.seconds);
      this.faceEl.textContent = FACES[board.state];
    }
  }

  global.Minesweeper = Object.assign(global.Minesweeper || {}, { Game });
})(window);
