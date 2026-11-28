/**
 * board.js — Lógica pura do jogo (sem DOM).
 * Expõe: Minesweeper.LEVELS e Minesweeper.Board
 */
(function (global) {
  'use strict';

  const LEVELS = Object.freeze({
    beginner:     Object.freeze({ rows: 9,  cols: 9,  mines: 10 }),
    intermediate: Object.freeze({ rows: 16, cols: 16, mines: 40 }),
    expert:       Object.freeze({ rows: 16, cols: 30, mines: 99 }),
  });

  class Board {
    constructor({ rows, cols, mines }) {
      this.rows = rows;
      this.cols = cols;
      this.mines = mines;
      this.total = rows * cols;
      this._neighbors = Array.from({ length: this.total }, (_, i) => this._computeNeighbors(i));
      this.reset();
    }

    reset() {
      this.state = 'ready'; // ready | playing | won | lost
      this.revealedCount = 0;
      this.flagCount = 0;
      this.cells = Array.from({ length: this.total }, () => ({
        mine: false, adjacent: 0, revealed: false, flagged: false, exploded: false,
      }));
    }

    isOver() { return this.state === 'won' || this.state === 'lost'; }
    neighbors(i) { return this._neighbors[i]; }

    _computeNeighbors(i) {
      const r = Math.floor(i / this.cols);
      const c = i % this.cols;
      const list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) list.push(nr * this.cols + nc);
        }
      }
      return list;
    }

    /** Minas só são colocadas no primeiro clique: ele nunca cai numa mina. */
    _placeMines(safeIndex) {
      const zone = new Set([safeIndex, ...this.neighbors(safeIndex)]);
      const forbidden = this.total - zone.size >= this.mines ? zone : new Set([safeIndex]);

      const candidates = [];
      for (let i = 0; i < this.total; i++) if (!forbidden.has(i)) candidates.push(i);

      // Fisher-Yates
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
      for (let k = 0; k < this.mines; k++) this.cells[candidates[k]].mine = true;

      for (let i = 0; i < this.total; i++) {
        this.cells[i].adjacent = this.neighbors(i).filter((n) => this.cells[n].mine).length;
      }
    }

    reveal(index) {
      if (this.isOver()) return;
      const cell = this.cells[index];
      if (cell.revealed || cell.flagged) return;

      if (this.state === 'ready') {
        this._placeMines(index);
        this.state = 'playing';
      }
      if (cell.mine) { this._lose(index); return; }
      this._flood(index);
      this._checkWin();
    }

    /** Clique num número com bandeiras suficientes ao redor abre os vizinhos. */
    chord(index) {
      if (this.isOver()) return;
      const cell = this.cells[index];
      if (!cell.revealed || cell.adjacent === 0) return;

      const around = this.neighbors(index);
      const flags = around.filter((n) => this.cells[n].flagged).length;
      if (flags !== cell.adjacent) return;

      for (const n of around) {
        const target = this.cells[n];
        if (target.flagged || target.revealed) continue;
        if (target.mine) { this._lose(n); return; }
        this._flood(n);
      }
      this._checkWin();
    }

    toggleFlag(index) {
      if (this.isOver()) return;
      const cell = this.cells[index];
      if (cell.revealed) return;
      cell.flagged = !cell.flagged;
      this.flagCount += cell.flagged ? 1 : -1;
    }

    // Preenchimento iterativo (evita estouro de pilha em tabuleiros grandes)
    _flood(start) {
      const stack = [start];
      while (stack.length) {
        const i = stack.pop();
        const cell = this.cells[i];
        if (cell.revealed || cell.flagged) continue;
        cell.revealed = true;
        this.revealedCount++;
        if (cell.adjacent === 0) {
          for (const n of this.neighbors(i)) if (!this.cells[n].revealed) stack.push(n);
        }
      }
    }

    _lose(index) {
      this.state = 'lost';
      this.cells[index].exploded = true;
    }

    _checkWin() {
      if (this.revealedCount !== this.total - this.mines) return;
      this.state = 'won';
      for (const cell of this.cells) if (cell.mine) cell.flagged = true;
      this.flagCount = this.mines;
    }
  }

  global.Minesweeper = Object.assign(global.Minesweeper || {}, { LEVELS, Board });
})(window);
