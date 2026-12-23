/**
 * Zero-dependency QR Code SVG Generator (supports byte mode, Versions 1-6, ECC Level L/M)
 * Generates genuinely scannable QR codes 100% offline.
 * Based on standard ISO/IEC 18004 QR Code algorithm.
 */
(function (global) {
  // Compact standard QR encoder (Byte mode, ECC Level L, Versions 1-10)
  const EXP = new Array(512);
  const LOG = new Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    EXP[i + 255] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x & 128 ? 0x11d : 0);
  }
  const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  function polyMul(p, q) {
    const r = new Array(p.length + q.length - 1).fill(0);
    for (let i = 0; i < p.length; i++)
      for (let j = 0; j < q.length; j++) r[i + j] ^= gfMul(p[i], q[j]);
    return r;
  }

  function genPoly(ecLen) {
    let g = [1];
    for (let i = 0; i < ecLen; i++) g = polyMul(g, [1, EXP[i]]);
    return g;
  }

  function rsEncode(data, ecLen) {
    const g = genPoly(ecLen);
    const res = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const c = res[i];
      if (c !== 0) {
        for (let j = 0; j < g.length; j++) res[i + j] ^= gfMul(g[j], c);
      }
    }
    return res.slice(data.length);
  }

  // Version tables for ECC Level L (single/multi block)
  // [version, totalDataCodewords, ecPerBlock, [[numBlocks, dataPerBlock], ...], alignmentPositions]
  const VERSIONS = [
    null,
    [1, 19, 7, [[1, 19]], []],
    [2, 34, 10, [[1, 34]], [6, 18]],
    [3, 55, 15, [[1, 55]], [6, 22]],
    [4, 80, 20, [[1, 80]], [6, 26]],
    [5, 108, 26, [[1, 108]], [6, 30]],
    [6, 136, 18, [[2, 68]], [6, 34]],
    [7, 156, 20, [[2, 78]], [6, 22, 38]],
    [8, 194, 24, [[2, 97]], [6, 24, 42]],
    [9, 232, 30, [[2, 116]], [6, 26, 46]],
    [10, 274, 18, [[2, 68], [2, 69]], [6, 28, 50]],
  ];

  // Format info strings for ECC L (01) and masks 0..7, BCH + XOR 0x5412
  const FORMAT_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d,
    0x662f, 0x6318, 0x6c41, 0x6976,
  ];

  // Version info for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3,
  };

  function encodeQR(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    // Pick smallest version that fits Byte mode header (4 + lenBits) + bytes*8 + terminator
    let vInfo = null;
    for (let v = 1; v <= 10; v++) {
      const info = VERSIONS[v];
      const lenBits = v <= 9 ? 8 : 16;
      const capBits = info[1] * 8;
      if (4 + lenBits + bytes.length * 8 <= capBits) {
        vInfo = info;
        break;
      }
    }
    if (!vInfo) {
      throw new Error('QR payload too long');
    }
    const [ver, totalData, ecPerBlock, blocksSpec, alignPos] = vInfo;
    const lenBits = ver <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, lenBits);
    bytes.forEach((b) => pushBits(b, 8));

    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pads = [0xec, 0x11];
    let pi = 0;
    while (data.length < totalData) {
      data.push(pads[pi++ % 2]);
    }

    // Split into blocks & compute EC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, dLen] of blocksSpec) {
      for (let b = 0; b < count; b++) {
        const blk = data.slice(offset, offset + dLen);
        offset += dLen;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, ecPerBlock));
      }
    }

    // Interleave
    const codewords = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) codewords.push(blk[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const blk of ecBlocks) codewords.push(blk[i]);
    }

    const size = 17 + 4 * ver;
    const mat = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    const setMod = (r, c, val, fn = true) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mat[r][c] = val ? 1 : 0;
      if (fn) isFunc[r][c] = true;
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r, cc = c0 + c;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
          const on =
            (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          setMod(rr, cc, on, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    for (const r0 of alignPos) {
      for (const c0 of alignPos) {
        if (isFunc[r0][c0]) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const on = Math.max(Math.abs(r), Math.abs(c)) !== 1;
            setMod(r0 + r, c0 + c, on, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0;
      if (!isFunc[6][i]) setMod(6, i, bit, true);
      if (!isFunc[i][6]) setMod(i, 6, bit, true);
    }

    // Dark module
    setMod(4 * ver + 9, 8, 1, true);

    // Reserve format info areas
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!isFunc[8][i]) setMod(8, i, 0, true);
        if (!isFunc[i][8]) setMod(i, 8, 0, true);
      }
    }
    for (let i = 0; i < 8; i++) {
      setMod(8, size - 1 - i, 0, true);
      if (i < 7) setMod(size - 1 - i, 8, 0, true);
    }

    // Reserve & place version info for >=7
    if (ver >= 7) {
      const vi = VERSION_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const bit = (vi >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setMod(r, c, bit, true);
        setMod(c, r, bit, true);
      }
    }

    // Place data bits (zigzag)
    const bitStream = [];
    for (const cw of codewords) {
      for (let b = 7; b >= 0; b--) bitStream.push((cw >> b) & 1);
    }
    let bi = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            mat[r][c] = bi < bitStream.length ? bitStream[bi++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // Pick best mask (0..7)
    const maskFns = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ];

    const writeFormat = (grid, maskId) => {
      const f = FORMAT_L[maskId];
      for (let i = 0; i < 6; i++) grid[8][i] = (f >> (14 - i)) & 1;
      grid[8][7] = (f >> 8) & 1;
      grid[8][8] = (f >> 7) & 1;
      grid[7][8] = (f >> 6) & 1;
      for (let i = 0; i < 6; i++) grid[5 - i][8] = (f >> (5 - i)) & 1;

      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (f >> i) & 1;
      for (let i = 0; i < 7; i++) grid[size - 7 + i][8] = (f >> (14 - i)) & 1;
    };

    const penalty = (g) => {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (g[r][c] === g[r][c - 1]) run++;
          else {
            if (run >= 5) score += run - 2;
            run = 1;
          }
        }
        if (run >= 5) score += run - 2;
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (g[r][c] === g[r - 1][c]) run++;
          else {
            if (run >= 5) score += run - 2;
            run = 1;
          }
        }
        if (run >= 5) score += run - 2;
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const sum = g[r][c] + g[r + 1][c] + g[r][c + 1] + g[r + 1][c + 1];
          if (sum === 0 || sum === 4) score += 3;
        }
      }
      return score;
    };

    let bestGrid = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const g = mat.map((row) => row.slice());
      const fn = maskFns[m];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && fn(r, c)) g[r][c] ^= 1;
        }
      }
      writeFormat(g, m);
      const sc = penalty(g);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = g;
      }
    }
    return bestGrid;
  }

  function renderQRSvg(text, opts = {}) {
    const px = opts.size || 168;
    const fg = opts.fg || '#1F3A5F';
    const bg = opts.bg || '#FFFFFF';
    const quiet = opts.margin != null ? opts.margin : 3;
    const grid = encodeQR(text);
    const dim = grid.length + quiet * 2;
    let rects = '';
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid.length; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" rx="0.18"/>`;
        }
      }
    }
    return `<svg class="qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${px}" height="${px}" role="img" aria-label="QR Code for ${String(text).replace(/"/g, '&quot;')}">
      <rect width="${dim}" height="${dim}" fill="${bg}" rx="1.2"/>
      <g fill="${fg}">${rects}</g>
    </svg>`;
  }

  global.QR = { encodeQR, renderQRSvg };
})(window);
