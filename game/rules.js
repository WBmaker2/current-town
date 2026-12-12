/* 전기가 흐르는 마을 — pure rules, level data and circuit solver.
 * No DOM, no Math.random, no Date. The harness loads this file in a VM for headless play.
 * The view reads window.GAME_RULES.levels and the kernel state.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- constants
  const WIRE_G = 1e4;        // near-ideal conductor
  const LEAK_G = 1e-9;       // stabilises a floating graph
  const SHORT_A = 2.5;       // battery current that counts as a short
  const FUSE_A = 1.5;        // fuse rating
  const BULB_W = 0.9;        // rated bulb power
  const OVER_V = 1.3;        // over-voltage factor
  const LIT_AT = 0.5;        // brightness that lights a house

  // ---------------------------------------------------------------- levels
  // nodes: grid coordinates, in order, become n0, n1, ...
  // parts: p0, p1, ... (battery | bulb | switch | fuse | solar)
  // faults: live short (cuttable) | broken wire (visual) | storm wire (conducts until broken)
  const LEVELS = [
    {
      id: 'd1b1', d: 1, b: 1, par: 1, star3: 'par', light: 8,
      goal: ['h1'], optional: [], budget: { wire: 3, rubber: 0 },
      nodes: [[0, 2], [0, 4], [7, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'bulb', a: 1, b: 2, rated: 3, house: 'h1' }
      ],
      faults: [], fixed: [],
      town: { houses: [{ id: 'h1', x: 300, y: 300, kind: 'house', scale: 1 }] }
    },
    {
      id: 'd1b2', d: 1, b: 2, par: 5, star3: 'par', light: 8,
      goal: ['h1', 'h2'], optional: [], budget: { wire: 7, rubber: 1 },
      nodes: [[0, 2], [1, 2], [4, 1], [5, 1], [8, 1], [8, 2], [8, 4], [8, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 260, y: 290, kind: 'house', scale: 1 },
        { id: 'h2', x: 470, y: 320, kind: 'house', scale: 0.9 }
      ] }
    },
    {
      id: 'd1b3', d: 1, b: 3, par: 6, star3: 'par', light: 8,
      goal: ['h1', 'lamp'], optional: [], budget: { wire: 8, rubber: 1 },
      nodes: [[0, 2], [1, 2], [3, 0], [4, 0], [6, 0], [7, 0], [8, 2], [8, 3], [2, 4], [1, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'switch', a: 4, b: 5, closed: true },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h1' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'lamp' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 220, y: 280, kind: 'house', scale: 1 },
        { id: 'lamp', x: 430, y: 330, kind: 'lamp', scale: 1 }
      ] }
    },
    {
      id: 'd2b1', d: 2, b: 1, par: 4, star3: 'par', light: 8,
      goal: ['h1', 'h2'], optional: [], budget: { wire: 6, rubber: 0 },
      nodes: [[0, 2], [1, 2], [4, 1], [5, 1], [8, 3], [8, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'bulb', a: 2, b: 3, rated: 3, house: 'h1' },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h2' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 280, y: 290, kind: 'bakery', scale: 1 },
        { id: 'h2', x: 470, y: 300, kind: 'house', scale: 0.95 }
      ] }
    },
    {
      id: 'd2b2', d: 2, b: 2, par: 5, star3: 'par', light: 8,
      goal: ['h1', 'h2'], optional: [], budget: { wire: 7, rubber: 1 },
      nodes: [[0, 2], [1, 2], [4, 1], [5, 1], [8, 1], [8, 2], [8, 4], [8, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 250, y: 290, kind: 'bakery', scale: 1 },
        { id: 'h2', x: 460, y: 330, kind: 'lamp', scale: 1 }
      ] }
    },
    {
      id: 'd2b3', d: 2, b: 3, par: 6, star3: 'optional', light: 8,
      goal: ['h1', 'h2', 'h3'], optional: ['h4'], budget: { wire: 10, rubber: 1 },
      nodes: [[0, 2], [1, 2], [4, 0], [5, 0], [4, 2], [5, 2], [4, 4], [5, 4], [8, 3], [8, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'bulb', a: 2, b: 3, rated: 3, house: 'h1' },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h2' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h3' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h4' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 180, y: 270, kind: 'house', scale: 0.9 },
        { id: 'h2', x: 330, y: 300, kind: 'house', scale: 1 },
        { id: 'h3', x: 480, y: 270, kind: 'house', scale: 0.9 },
        { id: 'h4', x: 420, y: 345, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd3b1', d: 3, b: 1, par: 4, star3: 'par', light: 8,
      goal: ['h1'], optional: [], budget: { wire: 6, rubber: 2 },
      nodes: [[0, 2], [1, 2], [3, 1], [4, 1], [7, 2], [7, 3]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' }
      ],
      faults: [{ id: 'p3', type: 'broken', a: 5, b: 1 }],
      fixed: [],
      town: { houses: [{ id: 'h1', x: 330, y: 300, kind: 'school', scale: 1 }] }
    },
    {
      id: 'd3b2', d: 3, b: 2, par: 5, star3: 'par', light: 8,
      goal: ['h1', 'lamp'], optional: [], budget: { wire: 8, rubber: 2 },
      nodes: [[0, 2], [1, 2], [4, 1], [5, 1], [8, 1], [8, 2], [4, 4], [5, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'lamp' }
      ],
      faults: [
        { id: 'p4', type: 'broken', a: 5, b: 1 },
        { id: 'p5', type: 'insulator', a: 7, b: 1 }
      ],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 280, y: 280, kind: 'house', scale: 1 },
        { id: 'lamp', x: 470, y: 330, kind: 'lamp', scale: 1 }
      ] }
    },
    {
      id: 'd3b3', d: 3, b: 3, par: 7, star3: 'optional', light: 9,
      goal: ['h1', 'h2'], optional: ['h3'], budget: { wire: 11, rubber: 2 },
      nodes: [[0, 2], [1, 2], [3, 0], [4, 0], [8, 1], [8, 2], [8, 4], [8, 5], [4, 4], [3, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'switch', a: 2, b: 3, closed: true },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h3' }
      ],
      faults: [
        { id: 'p5', type: 'broken', a: 5, b: 1 },
        { id: 'p6', type: 'insulator', a: 7, b: 1 }
      ],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 210, y: 280, kind: 'school', scale: 1 },
        { id: 'h2', x: 380, y: 300, kind: 'lamp', scale: 0.9 },
        { id: 'h3', x: 500, y: 280, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd4b1', d: 4, b: 1, par: 3, star3: 'par', light: 8,
      goal: ['h1'], optional: [], budget: { wire: 6, rubber: 2 },
      nodes: [[0, 2], [1, 2], [4, 1], [4, 2], [7, 2], [7, 3]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'fuse', a: 2, b: 3, rating: FUSE_A },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' }
      ],
      faults: [{ id: 'p3', type: 'short', a: 0, b: 1, curve: 1 }],
      fixed: [],
      town: { houses: [{ id: 'h1', x: 330, y: 300, kind: 'market', scale: 1 }] }
    },
    {
      id: 'd4b2', d: 4, b: 2, par: 6, star3: 'par', light: 8,
      goal: ['h1', 'h2'], optional: [], budget: { wire: 9, rubber: 2 },
      nodes: [[0, 2], [1, 2], [3, 0], [4, 0], [8, 1], [8, 2], [8, 4], [8, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'fuse', a: 2, b: 3, rating: FUSE_A },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' }
      ],
      faults: [{ id: 'p4', type: 'short', a: 0, b: 1, curve: 1 }],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 280, y: 280, kind: 'market', scale: 1 },
        { id: 'h2', x: 460, y: 310, kind: 'lamp', scale: 1 }
      ] }
    },
    {
      id: 'd4b3', d: 4, b: 3, par: 9, star3: 'optional', light: 9,
      goal: ['h1', 'h2'], optional: ['h3'], budget: { wire: 12, rubber: 2 },
      nodes: [[0, 1], [1, 1], [3, 0], [4, 0], [6, 0], [7, 0], [8, 1], [8, 2], [4, 4], [4, 5], [2, 4], [2, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'fuse', a: 2, b: 3, rating: FUSE_A },
        { id: 'p2', type: 'switch', a: 4, b: 5, closed: true },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h1' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h2' },
        { id: 'p5', type: 'bulb', a: 10, b: 11, rated: 3, house: 'h3' }
      ],
      faults: [
        { id: 'p6', type: 'short', a: 0, b: 1, curve: 1 },
        { id: 'p7', type: 'short', a: 6, b: 7, curve: 1 }
      ],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 230, y: 270, kind: 'market', scale: 1 },
        { id: 'h2', x: 400, y: 300, kind: 'lamp', scale: 1 },
        { id: 'h3', x: 520, y: 280, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd5b1', d: 5, b: 1, par: 8, star3: 'optional', light: 9,
      goal: ['h1', 'h2', 'h3'], optional: ['h4'], budget: { wire: 14, rubber: 2 },
      nodes: [[0, 2], [1, 2], [0, 4], [1, 4], [4, 0], [5, 0], [4, 2], [5, 2], [4, 4], [5, 4], [8, 2], [8, 3]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 1.2 },
        { id: 'p1', type: 'battery', a: 2, b: 3, voltage: 3, res: 1.2 },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h3' },
        { id: 'p5', type: 'bulb', a: 10, b: 11, rated: 3, house: 'h4' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 180, y: 270, kind: 'house', scale: 0.9 },
        { id: 'h2', x: 330, y: 300, kind: 'house', scale: 1 },
        { id: 'h3', x: 480, y: 270, kind: 'house', scale: 0.9 },
        { id: 'h4', x: 420, y: 345, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd5b2', d: 5, b: 2, par: 4, star3: 'optional', light: 9,
      goal: ['h1', 'h2'], optional: ['h3'], budget: { wire: 9, rubber: 1 },
      nodes: [[0, 2], [1, 2], [2, 2], [5, 0], [5, 1], [8, 3], [8, 4], [3, 4], [3, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'battery', a: 1, b: 2, voltage: 3, res: 0.12 },
        { id: 'p2', type: 'bulb', a: 3, b: 4, rated: 6, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 5, b: 6, rated: 3, house: 'h2' },
        { id: 'p4', type: 'bulb', a: 7, b: 8, rated: 3, house: 'h3' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 480, y: 230, kind: 'lighthouse', scale: 1 },
        { id: 'h2', x: 300, y: 320, kind: 'house', scale: 0.9 },
        { id: 'h3', x: 170, y: 300, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd5b3', d: 5, b: 3, par: 9, star3: 'optional', light: 10,
      goal: ['h1', 'h2', 'h3'], optional: ['h4'], budget: { wire: 16, rubber: 2 },
      nodes: [[0, 1], [1, 1], [0, 3], [1, 3], [4, 0], [5, 0], [4, 2], [5, 2], [4, 4], [5, 4], [8, 1], [8, 2], [8, 4], [8, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 1.2 },
        { id: 'p1', type: 'solar', a: 2, b: 3, voltage: 3.2, res: 2.0 },
        { id: 'p2', type: 'bulb', a: 4, b: 5, rated: 3, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h2' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h3' },
        { id: 'p5', type: 'bulb', a: 10, b: 11, rated: 3, house: 'h4' }
      ],
      faults: [], fixed: [],
      town: { houses: [
        { id: 'h1', x: 180, y: 280, kind: 'house', scale: 0.9 },
        { id: 'h2', x: 320, y: 300, kind: 'house', scale: 1 },
        { id: 'h3', x: 460, y: 280, kind: 'house', scale: 0.9 },
        { id: 'h4', x: 520, y: 340, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd6b1', d: 6, b: 1, par: 8, star3: 'par', light: 10,
      goal: ['h1', 'h2', 'h3'], optional: [], budget: { wire: 12, rubber: 2 },
      nodes: [[0, 1], [1, 1], [3, 0], [4, 0], [6, 0], [7, 0], [8, 1], [8, 2], [4, 3], [4, 4], [2, 3], [2, 4]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'fuse', a: 2, b: 3, rating: FUSE_A },
        { id: 'p2', type: 'switch', a: 4, b: 5, closed: true },
        { id: 'p3', type: 'bulb', a: 6, b: 7, rated: 3, house: 'h1' },
        { id: 'p4', type: 'bulb', a: 8, b: 9, rated: 3, house: 'h2' },
        { id: 'p5', type: 'bulb', a: 10, b: 11, rated: 3, house: 'h3' }
      ],
      faults: [
        { id: 'p6', type: 'short', a: 0, b: 1, curve: 1 },
        { id: 'p7', type: 'short', a: 10, b: 11, curve: 1 }
      ],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 470, y: 250, kind: 'house', scale: 1 },
        { id: 'h2', x: 330, y: 310, kind: 'lamp', scale: 1 },
        { id: 'h3', x: 190, y: 280, kind: 'market', scale: 0.9 }
      ] }
    },
    {
      id: 'd6b2', d: 6, b: 2, par: 5, star3: 'optional', light: 10,
      goal: ['h1', 'h2'], optional: ['h3'], budget: { wire: 10, rubber: 1 },
      nodes: [[0, 2], [1, 2], [2, 2], [5, 0], [5, 1], [8, 3], [8, 4], [3, 4], [3, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'battery', a: 1, b: 2, voltage: 3, res: 0.12 },
        { id: 'p2', type: 'bulb', a: 3, b: 4, rated: 6, house: 'h1' },
        { id: 'p3', type: 'bulb', a: 5, b: 6, rated: 3, house: 'h2' },
        { id: 'p4', type: 'bulb', a: 7, b: 8, rated: 3, house: 'h3' }
      ],
      faults: [{ id: 'p5', type: 'short', a: 0, b: 1, curve: 1 }],
      fixed: [],
      town: { houses: [
        { id: 'h1', x: 490, y: 220, kind: 'lighthouse', scale: 1.1 },
        { id: 'h2', x: 300, y: 320, kind: 'house', scale: 0.9 },
        { id: 'h3', x: 170, y: 300, kind: 'house', scale: 0.8 }
      ] }
    },
    {
      id: 'd6b3', d: 6, b: 3, par: 9, star3: 'optional', light: 11,
      goal: ['h1', 'h2', 'h3'], optional: ['h4'], budget: { wire: 16, rubber: 2 },
      nodes: [[0, 2], [1, 2], [2, 2], [4, 2], [5, 2], [7, 0], [7, 1], [3, 4], [4, 4], [8, 3], [8, 4], [6, 4], [6, 5], [2, 5], [1, 5]],
      parts: [
        { id: 'p0', type: 'battery', a: 0, b: 1, voltage: 3, res: 0.12 },
        { id: 'p1', type: 'battery', a: 1, b: 2, voltage: 3, res: 0.12 },
        { id: 'p2', type: 'fuse', a: 3, b: 4, rating: FUSE_A, blown: true },
        { id: 'p3', type: 'switch', a: 7, b: 8, closed: true },
        { id: 'p4', type: 'bulb', a: 5, b: 6, rated: 6, house: 'h1' },
        { id: 'p5', type: 'bulb', a: 9, b: 10, rated: 3, house: 'h2' },
        { id: 'p6', type: 'bulb', a: 11, b: 12, rated: 3, house: 'h3' },
        { id: 'p7', type: 'bulb', a: 13, b: 14, rated: 3, house: 'h4' }
      ],
      faults: [
        { id: 'p8', type: 'short', a: 0, b: 2, curve: 1 },
        { id: 'p9', type: 'broken', a: 4, b: 5 },
        { id: 'p10', type: 'storm', a: 1, b: 11 }
      ],
      fixed: [],
      storm: { fault: 'p10', breakPair: [4, 5] },
      town: { houses: [
        { id: 'h1', x: 320, y: 190, kind: 'festival', scale: 1.2 },
        { id: 'h2', x: 480, y: 300, kind: 'house', scale: 0.9 },
        { id: 'h3', x: 210, y: 310, kind: 'house', scale: 0.9 },
        { id: 'h4', x: 390, y: 340, kind: 'house', scale: 0.8 }
      ] }
    }
  ];

  for (const level of LEVELS) {
    level.required = level.parts.filter((p) => p.type === 'switch' || p.type === 'fuse').map((p) => p.id);
  }
  const LEVEL_BY_ID = {};
  for (const level of LEVELS) LEVEL_BY_ID[level.id] = level;
  const DEFAULT_LEVEL = 'd1b1';
  const TEST_LEVEL = 'd6b3';

  // ---------------------------------------------------------------- circuit solver
  function bulbResistance(rated) {
    return (rated * rated) / BULB_W;
  }

  function conductanceOfPart(part, state) {
    switch (part.type) {
      case 'switch': return state.switches[part.id] ? WIRE_G : 0;
      case 'fuse': return state.fuses[part.id] === 'blown' ? 0 : WIRE_G;
      case 'bulb': return 1 / bulbResistance(part.rated);
      default: return 0; // sources are added separately
    }
  }

  function solveLinear(A, b) {
    const n = A.length;
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
      }
      if (Math.abs(A[pivot][col]) < 1e-11) continue;
      if (pivot !== col) {
        const row = A[pivot]; A[pivot] = A[col]; A[col] = row;
        const value = b[pivot]; b[pivot] = b[col]; b[col] = value;
      }
      const diag = A[col][col];
      for (let r = col + 1; r < n; r++) {
        const f = A[r][col] / diag;
        if (!f) continue;
        for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
        b[r] -= f * b[col];
      }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let sum = b[r];
      for (let c = r + 1; c < n; c++) sum -= A[r][c] * x[c];
      x[r] = Math.abs(A[r][r]) > 1e-12 ? sum / A[r][r] : 0;
    }
    return x;
  }

  function simulate(level, state) {
    const n = level.nodes.length;
    if (n === 0) return { volts: [], bulbs: {}, short: false, fuseBlows: [], lit: {}, solved: false, overload: false };
    const idx = (id) => (typeof id === 'string' ? Number(id.slice(1)) : id);
    const G = [];
    for (let i = 0; i < n; i++) G.push(new Array(n).fill(0));
    const I = new Array(n).fill(0);

    function addG(a, b, g) {
      if (a === b || !g) return;
      G[a][b] -= g; G[b][a] -= g; G[a][a] += g; G[b][b] += g;
    }
    function addSource(a, b, voltage, res) {
      const g = 1 / res;
      addG(a, b, g);
      I[a] += voltage / res;
      I[b] -= voltage / res;
    }

    for (const part of level.parts) {
      if (part.type === 'battery' || part.type === 'solar') {
        addSource(part.a, part.b, part.voltage, part.res);
      } else {
        addG(part.a, part.b, conductanceOfPart(part, state));
      }
    }
    for (const f of level.fixed || []) {
      addG(f.a, f.b, f.material === 'rubber' ? 0 : WIRE_G);
    }
    for (const f of level.faults || []) {
      const mode = state.faults[f.id];
      if (f.type === 'short' && mode === 'live') addG(f.a, f.b, WIRE_G);
      if (f.type === 'storm' && mode === 'live') addG(f.a, f.b, WIRE_G);
      if (f.type === 'insulator') addG(f.a, f.b, 0);
    }
    for (const w of state.wires) {
      addG(idx(w.a), idx(w.b), w.material === 'copper' ? WIRE_G : 0);
    }
    for (let i = 1; i < n; i++) G[i][i] += LEAK_G;

    const reduced = [];
    for (let r = 1; r < n; r++) reduced.push(G[r].slice(1));
    const rhs = I.slice(1);
    const solved = solveLinear(reduced, rhs);
    const volts = [0, ...solved];

    const bulbs = {};
    const lit = {};
    let overload = false;
    for (const part of level.parts) {
      if (part.type !== 'bulb') continue;
      const dv = volts[part.a] - volts[part.b];
      const power = (dv * dv) / bulbResistance(part.rated);
      let brightness = power / BULB_W;
      const over = Math.abs(dv) > part.rated * OVER_V;
      if (over) { overload = true; brightness = 0; }
      brightness = Math.max(0, Math.min(1, brightness));
      bulbs[part.id] = { v: dv, brightness, over };
      if (part.house) {
        const prev = lit[part.house] || 0;
        if (brightness > prev) lit[part.house] = brightness;
      }
    }

    let short = false;
    const fuseBlows = [];
    for (const part of level.parts) {
      if (part.type === 'battery' || part.type === 'solar') {
        const dv = volts[part.a] - volts[part.b];
        const current = (part.voltage - dv) / part.res;
        if (Math.abs(current) > SHORT_A) short = true;
      }
      if (part.type === 'fuse' && state.fuses[part.id] !== 'blown') {
        const current = Math.abs(volts[part.a] - volts[part.b]) * WIRE_G;
        if (current > (part.rating || FUSE_A)) fuseBlows.push(part.id);
      }
    }
    if (short) {
      for (const part of level.parts) {
        if (part.type === 'fuse' && state.fuses[part.id] !== 'blown' && !fuseBlows.includes(part.id)) {
          fuseBlows.push(part.id);
        }
      }
    }

    const partCurrents = {};
    for (const part of level.parts) {
      if (part.type === 'switch' || part.type === 'fuse') {
        const g = conductanceOfPart(part, state);
        partCurrents[part.id] = g ? Math.abs(volts[part.a] - volts[part.b]) * g : 0;
      }
    }
    const requiredLive = (level.required || []).map((id) => ({ id, live: (partCurrents[id] || 0) > 0.01 }));
    const houseLit = {};
    for (const house of level.goal) houseLit[house] = (lit[house] || 0) >= LIT_AT;
    const solvedNow = level.goal.every((h) => houseLit[h]) && requiredLive.every((r) => r.live);

    return { volts, bulbs, short, fuseBlows, lit, houseLit, partCurrents, requiredLive, solved: solvedNow, overload };
  }

  // ---------------------------------------------------------------- level state
  function levelReachable(level) {
    return !!level;
  }

  function pickLevelId(seed) {
    if (typeof window !== 'undefined') {
      if (window.GA_LEVEL_ID && LEVEL_BY_ID[window.GA_LEVEL_ID]) return window.GA_LEVEL_ID;
      if (window.GA_TEST_LEVEL && LEVEL_BY_ID[window.GA_TEST_LEVEL]) return window.GA_TEST_LEVEL;
      if (window.GA_FORCE_TEST) return TEST_LEVEL;
    }
    const fast = typeof location !== 'undefined' && /[?&]fast=1/.test(location.search);
    if (fast) return TEST_LEVEL;
    return DEFAULT_LEVEL;
  }

  function makeState(seed, levelId) {
    const level = LEVEL_BY_ID[levelId] || LEVEL_BY_ID[DEFAULT_LEVEL];
    const switches = {};
    const fuses = {};
    const faults = {};
    for (const p of level.parts) {
      if (p.type === 'switch') switches[p.id] = p.closed === true;
      if (p.type === 'fuse') fuses[p.id] = p.blown ? 'blown' : 'ok';
    }
    for (const f of level.faults || []) {
      if (f.type === 'short') faults[f.id] = 'live';
      else if (f.type === 'storm') faults[f.id] = 'live';
      else if (f.type === 'insulator') faults[f.id] = 'insulator';
      else faults[f.id] = 'broken';
    }
    return {
      seed: seed >>> 0,
      turn: 0,
      levelId: level.id,
      district: level.d,
      block: level.b,
      wires: [],
      selected: null,
      material: 'copper',
      switches,
      fuses,
      faults,
      light: level.light || 8,
      budget: { wire: level.budget.wire, rubber: level.budget.rubber || 0 },
      tests: 0,
      failedTests: 0,
      shorts: 0,
      blows: 0,
      idleCount: 0,
      undo: [],
      last: null,
      probe: null,
      notice: '',
      won: false,
      stormed: false,
      pressure: 0,
      events: []
    };
  }

  function wiresUsed(S) { return S.wires.length; }

  function levelOf(S) { return LEVEL_BY_ID[S.levelId] || LEVEL_BY_ID[DEFAULT_LEVEL]; }

  function pushUndo(S) {
    S.undo.push({
      wires: S.wires.map((w) => ({ ...w })),
      fuses: { ...S.fuses },
      faults: { ...S.faults }
    });
    if (S.undo.length > 40) S.undo.shift();
  }

  function findWire(S, a, b) {
    return S.wires.find((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
  }

  function hasEdge(S, a, b) {
    const level = levelOf(S);
    return !!findWire(S, a, b) ||
      level.parts.some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a)) ||
      (level.fixed || []).some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a)) ||
      (level.faults || []).some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
  }

  function addWire(S, a, b) {
    const material = S.material;
    if (material === 'rubber' && S.budget.rubber <= 0) { S.notice = 'no-rubber'; return false; }
    if (material === 'copper' && S.budget.wire <= 0) { S.notice = 'no-wire'; return false; }
    if (a === b) { S.notice = 'same-node'; return false; }
    const existing = findWire(S, a, b);
    if (existing) {
      pushUndo(S);
      S.wires = S.wires.filter((w) => w !== existing);
      if (existing.material === 'copper') S.budget.wire += 1; else S.budget.rubber += 1;
      S.notice = 'unwired';
      S.events.push({ kind: 'snip' });
      return true;
    }
    if (S.wires.length >= 30) { S.notice = 'too-many'; return false; }
    pushUndo(S);
    S.wires.push({ a, b, material, id: `w${S.turn}-${S.wires.length}` });
    if (material === 'copper') S.budget.wire -= 1; else S.budget.rubber -= 1;
    S.notice = 'wired';
    S.events.push({ kind: 'wire' });
    return true;
  }

  function bestBrightness(S) {
    return S.last ? S.last.brightness : {};
  }

  function currentScore(S) {
    const level = levelOf(S);
    const brightness = bestBrightness(S);
    const goals = level.goal || [];
    const lit = goals.filter((h) => (brightness[h] || 0) >= LIT_AT).length;
    const goalRatio = goals.length ? lit / goals.length : 0;
    const safe = S.shorts === 0 && S.blows === 0 ? 1 : 0;
    const par = level.par || 1;
    const eff = Math.max(0, Math.min(1, (par - wiresUsed(S) + 1) / par));
    return Math.max(0, Math.min(1, 0.45 * goalRatio + 0.3 * safe + 0.25 * eff));
  }

  function starsFor(S) {
    const level = levelOf(S);
    if (!S.last || !S.last.solved) return 0;
    let stars = 1;
    if (S.shorts === 0 && S.blows === 0) stars += 1;
    const optionalOk = (level.optional || []).length
      ? (level.optional || []).every((h) => (S.last.brightness[h] || 0) >= LIT_AT)
      : true;
    const parOk = level.star3 !== 'optional' && wiresUsed(S) <= (level.par || 99);
    if (optionalOk && level.star3 === 'optional' ? optionalOk : parOk) stars += 1;
    return stars;
  }

  // ---------------------------------------------------------------- actions
  const MAX_PARTS = 12;
  const NODE_COUNT = 16;

  function actionList(S) {
    const level = levelOf(S);
    const out = [];
    for (let i = 0; i < level.nodes.length; i++) out.push({ id: `select-n${i}`, type: 'select', at: `n${i}` });
    if (S.budget.rubber > 0) out.push({ id: 'material-rubber', type: 'material' });
    if (S.budget.rubber > 0 || S.material !== 'copper') out.push({ id: 'material-copper', type: 'material' });
    for (const p of level.parts) {
      if (p.type === 'switch') out.push({ id: `toggle-${p.id}`, type: 'toggle', at: p.id });
      if (p.type === 'fuse' && S.fuses[p.id] === 'blown') out.push({ id: `replace-${p.id}`, type: 'replace', at: p.id });
    }
    for (const f of level.faults || []) {
      if (f.type === 'short' && S.faults[f.id] === 'live') out.push({ id: `cutfault-${f.id}`, type: 'cutfault', at: f.id });
    }
    if (S.undo.length) out.push({ id: 'undo', type: 'undo' });
    if (S.selected && S.light > 0) out.push({ id: 'probe', type: 'probe' });
    if (S.light > 0 && S.wires.length > 0) out.push({ id: 'test', type: 'test' });
    out.push({ id: 'wait', type: 'wait', idle: true });
    return out;
  }

  function parsePart(id) {
    const m = /^p(\d+)$/.exec(id || '');
    return m ? Number(m[1]) : -1;
  }

  function applyAction(S, action, tools) {
    const level = levelOf(S);
    const id = typeof action === 'string' ? action : action.id;
    S.events = [];
    S.notice = '';
    if (S.won || S.light <= 0) return;

    if (id.startsWith('select-n')) {
      const index = Number(id.slice(8));
      if (!Number.isInteger(index) || index < 0 || index >= level.nodes.length) return;
      const node = `n${index}`;
      if (S.selected === null) {
        S.selected = node;
        S.notice = 'selected';
        return;
      }
      if (S.selected === node) {
        S.selected = null;
        S.notice = 'deselected';
        return;
      }
      const from = S.selected;
      if (addWire(S, from, node)) {
        S.selected = null;
      } else {
        S.notice = S.notice || 'blocked';
      }
      return;
    }

    if (id === 'material-copper' || id === 'material-rubber') {
      S.material = id === 'material-copper' ? 'copper' : 'rubber';
      S.notice = 'material';
      return;
    }

    if (id.startsWith('toggle-')) {
      const pid = id.slice(7);
      if (level.parts.some((p) => p.id === pid && p.type === 'switch')) {
        S.switches[pid] = !S.switches[pid];
        S.notice = S.switches[pid] ? 'switch-on' : 'switch-off';
        S.events.push({ kind: 'switch' });
      }
      return;
    }

    if (id.startsWith('replace-')) {
      const pid = id.slice(8);
      if (level.parts.some((p) => p.id === pid && p.type === 'fuse') && S.fuses[pid] === 'blown') {
        pushUndo(S);
        S.fuses[pid] = 'ok';
        S.notice = 'fuse-replaced';
        S.events.push({ kind: 'fuse' });
      }
      return;
    }

    if (id.startsWith('cutfault-')) {
      const pid = id.slice(9);
      if ((level.faults || []).some((f) => f.id === pid && f.type === 'short') && S.faults[pid] === 'live') {
        pushUndo(S);
        S.faults[pid] = 'cut';
        S.notice = 'fault-cut';
        S.events.push({ kind: 'cut' });
      }
      return;
    }

    if (id === 'undo') {
      const snap = S.undo.pop();
      if (!snap) { S.notice = 'nothing-to-undo'; return; }
      S.wires = snap.wires;
      S.fuses = snap.fuses;
      S.faults = snap.faults;
      S.selected = null;
      const lvl = levelOf(S);
      S.budget.wire = (lvl.budget.wire || 0) - S.wires.filter((w) => w.material === 'copper').length;
      S.budget.rubber = (lvl.budget.rubber || 0) - S.wires.filter((w) => w.material === 'rubber').length;
      S.notice = 'undone';
      S.events.push({ kind: 'undo' });
      return;
    }

    if (id === 'probe') {
      if (!S.selected || S.light <= 0) return;
      const index = Number(S.selected.slice(1));
      const sim = simulate(level, S);
      const volts = sim.volts;
      const v = volts[index] || 0;
      S.probe = { node: S.selected, v: Math.round(v * 100) / 100, level: Math.abs(v) < 0.2 ? 'none' : Math.abs(v) < 2.2 ? 'low' : 'good' };
      S.light -= 1;
      S.notice = 'probed';
      S.events.push({ kind: 'probe' });
      return;
    }

    if (id === 'test') {
      if (S.light <= 0) return;
      let sim = simulate(level, S);
      for (const fuse of sim.fuseBlows) S.fuses[fuse] = 'blown';
      let storm = false;
      if (sim.solved && level.storm && !S.stormed) {
        if (level.storm.fault && S.faults[level.storm.fault] === 'live') S.faults[level.storm.fault] = 'broken';
        const pair = level.storm.breakPair;
        let idx = -1;
        if (pair) {
          idx = S.wires.findIndex((w) => (w.a === `n${pair[0]}` && w.b === `n${pair[1]}`) || (w.a === `n${pair[1]}` && w.b === `n${pair[0]}`));
        }
        if (idx < 0 && S.wires.length) {
          let best = -1;
          for (let i = 0; i < S.wires.length; i++) {
            const w = S.wires[i];
            const a = Number(w.a.slice(1)), b = Number(w.b.slice(1));
            const current = Math.abs((sim.volts[a] || 0) - (sim.volts[b] || 0)) * WIRE_G;
            if (current > best) { best = current; idx = i; }
          }
        }
        if (idx >= 0) S.wires.splice(idx, 1);
        S.stormed = true;
        storm = true;
        S.events.push({ kind: 'storm' });
        sim = simulate(level, S);
      }
      const brightness = {};
      for (const p of level.parts) {
        if (p.type === 'bulb' && p.house) {
          const b = sim.bulbs[p.id] ? sim.bulbs[p.id].brightness : 0;
          if (b > (brightness[p.house] || 0)) brightness[p.house] = b;
        }
      }
      const goalsLit = level.goal.every((h) => (brightness[h] || 0) >= LIT_AT);
      const requiredMissing = sim.requiredLive.filter((r) => !r.live).map((r) => r.id);
      // A switch or fuse must actually control the goal: opening it must darken them.
      for (const partId of level.required || []) {
        if (requiredMissing.includes(partId)) continue;
        const part = level.parts.find((p) => p.id === partId);
        if (!part) continue;
        let alt = null;
        if (part.type === 'switch' && S.switches[partId]) alt = { ...S, switches: { ...S.switches, [partId]: false } };
        if (part.type === 'fuse' && S.fuses[partId] !== 'blown') alt = { ...S, fuses: { ...S.fuses, [partId]: 'blown' } };
        if (!alt) continue;
        const simAlt = simulate(level, alt);
        if (level.goal.every((h) => (simAlt.lit[h] || 0) >= LIT_AT)) requiredMissing.push(partId);
      }
      const solved = sim.solved && requiredMissing.length === 0;
      S.tests += 1;
      S.light -= 1;
      S.shorts += sim.short ? 1 : 0;
      S.blows += sim.fuseBlows.length ? 1 : 0;
      if (!solved) S.failedTests += 1;
      S.last = {
        brightness,
        lit: sim.houseLit,
        short: sim.short,
        fuseBlown: sim.fuseBlows.length > 0,
        overload: sim.overload,
        solved,
        storm,
        requiredMissing,
        bulbs: Object.fromEntries(Object.entries(sim.bulbs).map(([k, v]) => [k, v.brightness]))
      };
      S.notice = sim.short ? 'short' : sim.overload ? 'overload' : solved ? 'solved'
        : storm ? 'storm' : requiredMissing.length ? 'required' : 'tested';
      if (sim.short) S.events.push({ kind: 'spark' });
      if (sim.fuseBlows.length) S.events.push({ kind: 'blow' });
      if (solved) { S.won = true; S.events.push({ kind: 'win' }); }
      return;
    }

    if (id === 'wait') {
      S.idleCount += 1;
      S.light -= 1;
      S.notice = 'waited';
    }
  }

  function statusOf(S) {
    if (S.won) return 'won';
    if (S.light <= 0) return 'lost';
    const level = levelOf(S);
    const limit = level.maxTurns || (level.light || 8) * 6;
    if (S.turn >= limit) return 'lost';
    return 'playing';
  }

  function observation(S) {
    const level = levelOf(S);
    const brightness = S.last ? S.last.brightness : {};
    const bulbs = {};
    for (const p of level.parts) {
      if (p.type === 'bulb') bulbs[p.id] = S.last && S.last.bulbs[p.id] ? S.last.bulbs[p.id] : 0;
    }
    return {
      levelId: level.id,
      district: level.d,
      block: level.b,
      goal: level.goal.slice(),
      optional: (level.optional || []).slice(),
      light: S.light,
      tests: S.tests,
      selected: S.selected || '',
      material: S.material,
      budgetWire: S.budget.wire,
      budgetRubber: S.budget.rubber,
      wires: S.wires.map((w) => ({ a: w.a, b: w.b, material: w.material })),
      switches: level.parts.filter((p) => p.type === 'switch').map((p) => ({ id: p.id, closed: !!S.switches[p.id] })),
      fuses: level.parts.filter((p) => p.type === 'fuse').map((p) => ({ id: p.id, blown: S.fuses[p.id] === 'blown' })),
      faults: (level.faults || []).map((f) => ({ id: f.id, state: S.faults[f.id] })),
      nodes: level.nodes.map((pos, i) => ({ id: `n${i}`, x: pos[0], y: pos[1] })),
      parts: level.parts.map((p) => ({
        id: p.id, type: p.type, a: `n${p.a}`, b: `n${p.b}`,
        rated: p.rated || 0, voltage: p.voltage || 0, house: p.house || '',
        closed: p.type === 'switch' ? !!S.switches[p.id] : false,
        blown: p.type === 'fuse' ? S.fuses[p.id] === 'blown' : false
      })),
      bulbs: level.parts.filter((p) => p.type === 'bulb').map((p) => ({
        id: p.id, brightness: Math.round((bulbs[p.id] || 0) * 100) / 100, house: p.house || ''
      })),
      short: !!(S.last && S.last.short),
      fuseBlown: !!(S.last && S.last.fuseBlown),
      overload: !!(S.last && S.last.overload),
      solved: !!(S.last && S.last.solved),
      turnsLeft: Math.max(0, (level.maxTurns || (level.light || 8) * 6) - S.turn),
      stars: starsFor(S),
      progress: Math.round(currentScore(S) * 1000) / 1000
    };
  }

  function tagsFor(S, action) {
    const id = typeof action === 'string' ? action : action && action.id;
    if (!id) return [];
    const tags = [];
    const level = levelOf(S);
    if (id.startsWith('material-rubber')) tags.push('K3:violate');
    if (id.startsWith('cutfault-')) tags.push('K4:follow');
    if (id === 'test') {
      const preview = simulate(levelOf(S), S);
      if (S.last && S.last.short) tags.push('K4:violate');
      if (S.last && S.last.overload) tags.push('K6:violate');
      if (S.last && S.last.solved) tags.push('K1:follow');
      else if (!preview.solved) tags.push('K1:violate');
      const goalBulbs = level.parts.filter((p) => p.type === 'bulb' && level.goal.includes(p.house));
      if (!S.last || !S.last.solved) {
        const dim = goalBulbs.some((p) => (S.last && S.last.bulbs[p.id] > 0 && S.last.bulbs[p.id] < LIT_AT));
        if (dim) tags.push('K2:violate');
      }
      if (S.last && S.last.requiredMissing) {
        for (const partId of S.last.requiredMissing) {
          const part = level.parts.find((p) => p.id === partId);
          if (part?.type === 'switch') tags.push('K5:violate');
          if (part?.type === 'fuse') tags.push('K4:violate');
        }
      }
      if (S.last && S.last.solved) {
        tags.push(`content:${level.id}`);
        if ((level.required || []).some((partId) => level.parts.find((p) => p.id === partId)?.type === 'switch')) tags.push('K5:follow');
        if ((level.required || []).some((partId) => level.parts.find((p) => p.id === partId)?.type === 'fuse')) tags.push('K4:follow');
        if (level.parts.some((p) => p.type === 'bulb' && p.rated >= 5)) tags.push('K6:follow');
        if (level.parts.filter((p) => p.type === 'battery' || p.type === 'solar').length >= 2) tags.push('K7:follow');
        if (goalBulbs.length >= 2) tags.push('K2:follow');
        if (level.d === 3) tags.push('K3:follow');
      }
    }
    return tags;
  }

  // ---------------------------------------------------------------- rules object
  window.GAME_RULES = {
    version: 1,
    levels: LEVELS,
    levelById: LEVEL_BY_ID,
    defaults: { defaultLevel: DEFAULT_LEVEL, testLevel: TEST_LEVEL },
    constants: { LIT_AT, SHORT_A, FUSE_A, OVER_V },

    init(seed, tools) {
      const id = pickLevelId(seed);
      return makeState(seed, id);
    },

    actions(S) { return actionList(S); },
    apply(S, action) { applyAction(S, action); S.pressure = Math.max(0, Math.min(1, 1 - S.light / (levelOf(S).light || 8))); },
    status(S) { return statusOf(S); },
    progress(S) { return currentScore(S); },
    tags(S, action) { return tagsFor(S, action); },
    phase(S) {
      const level = levelOf(S);
      if (level.storm) {
        if (S.won) return 'finale';
        if (S.fuses['p2'] === 'blown' || S.faults.p8 === 'live') return 'storm-repair';
        if (S.faults.p10 === 'live') return 'storm-power';
        return 'storm-finale';
      }
      return `d${level.d}-b${level.b}`;
    },
    simulate(S) { return simulate(levelOf(S), S); },
    starsFor(S) { return starsFor(S); },
    wiresUsed(S) { return wiresUsed(S); },
    observation,

    env: {
      observe(S) { return observation(S); },
      task({ difficulty } = {}) {
        const d = Math.max(1, Math.min(6, Number(difficulty) || 1));
        const pick = LEVELS.filter((l) => l.d === d);
        return { levelId: pick[0].id };
      },
      setup(S, { spec } = {}) {
        if (!spec || !LEVEL_BY_ID[spec.levelId]) return;
        const next = makeState(S.seed, spec.levelId);
        for (const key of Object.keys(S)) delete S[key];
        Object.assign(S, next);
      },
      verify(S) {
        const outcome = statusOf(S);
        return {
          success: outcome === 'won',
          outcome,
          score: outcome === 'won' ? starsFor(S) / 3 : currentScore(S)
        };
      },
      counterfactual(S) {
        return [{ ...S, _rng: ((S._rng || 1) ^ 1) >>> 0 }];
      },
      taskLevels() {
        const out = {};
        for (const l of LEVELS) out[l.id] = { difficulty: l.d };
        return out;
      }
    }
  };
})();
