/**
 * led.js — Display de 7 segmentos (contador de minas e cronômetro).
 * Expõe: Minesweeper.Led
 */
(function (global) {
  'use strict';

  const PATTERNS = {
    '0': 'abcdef', '1': 'bc',     '2': 'abdeg', '3': 'abcdg', '4': 'bcfg',
    '5': 'acdfg',  '6': 'acdefg', '7': 'abc',   '8': 'abcdefg', '9': 'abcdfg',
    '-': 'g',
  };
  const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  class Led {
    constructor(element, digits = 3) {
      this.element = element;
      this.digits = [];
      for (let i = 0; i < digits; i++) {
        const digit = document.createElement('div');
        digit.className = 'digit';
        const segs = {};
        for (const s of SEGMENTS) {
          const seg = document.createElement('span');
          seg.className = `seg seg-${s}`;
          digit.appendChild(seg);
          segs[s] = seg;
        }
        element.appendChild(digit);
        this.digits.push(segs);
      }
    }

    set(value) {
      const size = this.digits.length;
      const max = Math.pow(10, size) - 1;
      const min = -(Math.pow(10, size - 1) - 1);
      const v = Math.max(min, Math.min(max, Math.trunc(value)));
      const text = v < 0 ? '-' + String(-v).padStart(size - 1, '0') : String(v).padStart(size, '0');

      this.digits.forEach((segs, i) => {
        const on = PATTERNS[text[i]];
        for (const s of SEGMENTS) segs[s].classList.toggle('on', on.includes(s));
      });
    }
  }

  global.Minesweeper = Object.assign(global.Minesweeper || {}, { Led });
})(window);
