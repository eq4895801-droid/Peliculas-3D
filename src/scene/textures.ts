import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 16);
  tex.needsUpdate = true;
  return tex;
}

export interface TextureBundle {
  momFeatherMap: THREE.CanvasTexture;
  momFeatherBump: THREE.CanvasTexture;
  momHeadMap: THREE.CanvasTexture;
  ducklingDownMap: THREE.CanvasTexture;
  ducklingDownBump: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  earthMap: THREE.CanvasTexture;
  earthBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  woodFenceMap: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  picnicClothMap: THREE.CanvasTexture;
  bagCanvasMap: THREE.CanvasTexture;
  dogFurBrownMap: THREE.CanvasTexture;
  dogFurDarkMap: THREE.CanvasTexture;
  pondBedMap: THREE.CanvasTexture;
  pondBedBump: THREE.CanvasTexture;
  ironMetalMap: THREE.CanvasTexture;
  ironMetalBump: THREE.CanvasTexture;
  hillTerrainMap: THREE.CanvasTexture;
  hillTerrainBump: THREE.CanvasTexture;
  webbedFootMap: THREE.CanvasTexture;
  webbedFootBump: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): TextureBundle {
  const disposables: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    disposables.push(t);
    return t;
  };

  // 1. Ultra-detailed Realistic Mother Duck (Hen Mallard) plumage (1024x1024)
  const momCanvas = document.createElement('canvas');
  momCanvas.width = 1024;
  momCanvas.height = 1024;
  const mctx = momCanvas.getContext('2d')!;
  const momBumpCanvas = document.createElement('canvas');
  momBumpCanvas.width = 1024;
  momBumpCanvas.height = 1024;
  const mbctx = momBumpCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(101);
    const baseGrad = mctx.createLinearGradient(0, 0, 0, 1024);
    baseGrad.addColorStop(0, '#6e5235');
    baseGrad.addColorStop(0.45, '#8a6b48');
    baseGrad.addColorStop(1, '#baa078');
    mctx.fillStyle = baseGrad;
    mctx.fillRect(0, 0, 1024, 1024);

    mbctx.fillStyle = '#585858';
    mbctx.fillRect(0, 0, 1024, 1024);

    const rows = 44;
    const cols = 30;
    for (let r = 0; r < rows; r++) {
      const y = (r / rows) * 1024;
      const offsetX = r % 2 === 0 ? 0 : 1024 / cols / 2;
      const backMix = r < rows * 0.52 ? 1 : 0.45;
      for (let c = -1; c <= cols; c++) {
        const x = (c / cols) * 1024 + offsetX + (rand() - 0.5) * 9;
        const fw = 24 + rand() * 12;
        const fh = 30 + rand() * 14;

        // Warm buff feather edge
        mctx.fillStyle = rand() > 0.3 ? '#cfb082' : '#b79468';
        mctx.beginPath();
        mctx.ellipse(x, y, fw * 0.62, fh * 0.66, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
        mctx.fill();

        // Dark sepia inner crescent typical of real hen mallards
        const shade = Math.floor(rand() * 26);
        const cr = Math.floor((48 + shade) * (2 - backMix * 0.45));
        const cg = Math.floor((34 + shade * 0.72) * (2 - backMix * 0.45));
        const cb = Math.floor((22 + shade * 0.48) * (2 - backMix * 0.45));
        mctx.fillStyle = `rgb(${Math.min(120, cr)}, ${Math.min(95, cg)}, ${Math.min(70, cb)})`;
        mctx.beginPath();
        mctx.ellipse(x, y - 4, fw * 0.44, fh * 0.48, 0, 0, Math.PI * 2);
        mctx.fill();

        // Secondary buff shaft-streak inside dark center
        mctx.fillStyle = 'rgba(218, 188, 140, 0.42)';
        mctx.beginPath();
        mctx.ellipse(x, y + 2, fw * 0.16, fh * 0.3, 0, 0, Math.PI * 2);
        mctx.fill();

        // Delicate feather barb micro-lines
        mctx.strokeStyle = 'rgba(235, 214, 178, 0.25)';
        mctx.lineWidth = 0.9;
        for (let b = -2; b <= 2; b++) {
          mctx.beginPath();
          mctx.moveTo(x, y - fh * 0.3 + b * 4);
          mctx.lineTo(x + (b < 0 ? -1 : 1) * fw * 0.42, y + b * 4.5 + 3);
          mctx.stroke();
        }

        // Bump map relief
        const bGrad = mbctx.createRadialGradient(x, y - 3, 2, x, y, fw * 0.65);
        bGrad.addColorStop(0, '#ededed');
        bGrad.addColorStop(0.7, '#929292');
        bGrad.addColorStop(1, '#262626');
        mbctx.fillStyle = bGrad;
        mbctx.beginPath();
        mbctx.ellipse(x, y, fw * 0.62, fh * 0.66, 0, 0, Math.PI * 2);
        mbctx.fill();
      }
    }
  }

  // Mother Duck head map (fine warm brown & cream streaking)
  const momHeadCanvas = document.createElement('canvas');
  momHeadCanvas.width = 512;
  momHeadCanvas.height = 512;
  const mhctx = momHeadCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(202);
    const g = mhctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#785a3a');
    g.addColorStop(0.45, '#b6956c');
    g.addColorStop(1, '#ccb087');
    mhctx.fillStyle = g;
    mhctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const len = 8 + rand() * 14;
      const dark = rand() > 0.46;
      mhctx.strokeStyle = dark ? 'rgba(62, 42, 24, 0.44)' : 'rgba(232, 210, 172, 0.42)';
      mhctx.lineWidth = 1.4;
      mhctx.beginPath();
      mhctx.moveTo(x, y);
      mhctx.lineTo(x + (rand() - 0.5) * 4, y + len);
      mhctx.stroke();
    }
  }

  // 2. Soft Fluffy Duckling Down Texture (512x512)
  const dlCanvas = document.createElement('canvas');
  dlCanvas.width = 512;
  dlCanvas.height = 512;
  const dctx = dlCanvas.getContext('2d')!;
  const dlBumpCanvas = document.createElement('canvas');
  dlBumpCanvas.width = 512;
  dlBumpCanvas.height = 512;
  const dbctx = dlBumpCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(303);
    const grad = dctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#e6b832');
    grad.addColorStop(0.5, '#f6cf50');
    grad.addColorStop(1, '#ffe278');
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 512, 512);
    dbctx.fillStyle = '#787878';
    dbctx.fillRect(0, 0, 512, 512);

    // Subtle fuzzy down tufts + natural olive-brown duckling back dappling
    for (let i = 0; i < 6500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = rand();
      const ang = rand() * Math.PI * 2;
      const len = 5 + rand() * 11;
      if (y < 200 && r < 0.14) {
        dctx.strokeStyle = 'rgba(138, 108, 42, 0.32)';
      } else if (r > 0.6) {
        dctx.strokeStyle = 'rgba(255, 245, 178, 0.58)';
      } else {
        dctx.strokeStyle = 'rgba(218, 168, 44, 0.44)';
      }
      dctx.lineWidth = 1.5;
      dctx.beginPath();
      dctx.moveTo(x, y);
      dctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      dctx.stroke();

      dbctx.strokeStyle = r > 0.5 ? '#d8d8d8' : '#3a3a3a';
      dbctx.lineWidth = 1.6;
      dbctx.beginPath();
      dbctx.moveTo(x, y);
      dbctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      dbctx.stroke();
    }
  }

  // 3. Photorealistic Grass Texture (1024x1024) with soil undertones, dry tips & dense micro-blades
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 1024;
  grassCanvas.height = 1024;
  const gctx = grassCanvas.getContext('2d')!;
  const grassBump = document.createElement('canvas');
  grassBump.width = 1024;
  grassBump.height = 1024;
  const gbctx = grassBump.getContext('2d')!;
  {
    const rand = createSeededRandom(404);
    gctx.fillStyle = '#3b5d24';
    gctx.fillRect(0, 0, 1024, 1024);
    gbctx.fillStyle = '#484848';
    gbctx.fillRect(0, 0, 1024, 1024);

    // Organic soil, moss & clover patches for non-repetitive realism
    for (let i = 0; i < 420; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const rad = 22 + rand() * 75;
      const gr = gctx.createRadialGradient(x, y, 2, x, y, rad);
      const tone = rand();
      if (tone < 0.35) gr.addColorStop(0, 'rgba(84, 120, 40, 0.28)');
      else if (tone < 0.65) gr.addColorStop(0, 'rgba(42, 72, 22, 0.28)');
      else if (tone < 0.88) gr.addColorStop(0, 'rgba(110, 118, 48, 0.22)');
      else gr.addColorStop(0, 'rgba(92, 72, 42, 0.22)');
      gr.addColorStop(1, 'rgba(59, 93, 36, 0)');
      gctx.fillStyle = gr;
      gctx.beginPath();
      gctx.arc(x, y, rad, 0, Math.PI * 2);
      gctx.fill();
    }

    // 28,000 crisp individual grass blades
    for (let i = 0; i < 28000; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const h = 5 + rand() * 15;
      const tilt = (rand() - 0.5) * 9;
      const dry = rand() > 0.88;
      const gTone = dry ? Math.floor(118 + rand() * 48) : Math.floor(92 + rand() * 88);
      const rTone = dry ? Math.floor(124 + rand() * 42) : Math.floor(48 + rand() * 58);
      const bTone = dry ? Math.floor(48 + rand() * 22) : Math.floor(18 + rand() * 30);
      gctx.strokeStyle = `rgba(${rTone},${gTone},${bTone},0.82)`;
      gctx.lineWidth = 1.0 + rand() * 1.4;
      gctx.beginPath();
      gctx.moveTo(x, y);
      gctx.quadraticCurveTo(x + tilt * 0.4, y - h * 0.55, x + tilt, y - h);
      gctx.stroke();

      const bv = Math.floor(80 + rand() * 160);
      gbctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
      gbctx.lineWidth = 1.4;
      gbctx.beginPath();
      gbctx.moveTo(x, y);
      gbctx.lineTo(x + tilt, y - h);
      gbctx.stroke();
    }

    // Tiny white clover specks
    for (let i = 0; i < 90; i++) {
      gctx.fillStyle = 'rgba(235, 240, 212, 0.5)';
      gctx.beginPath();
      gctx.arc(rand() * 1024, rand() * 1024, 1.5 + rand() * 1.8, 0, Math.PI * 2);
      gctx.fill();
    }
  }

  // 4. Rich Organic Earth / Soil Texture (512x512)
  const earthCanvas = document.createElement('canvas');
  earthCanvas.width = 512;
  earthCanvas.height = 512;
  const ectx = earthCanvas.getContext('2d')!;
  const earthBump = document.createElement('canvas');
  earthBump.width = 512;
  earthBump.height = 512;
  const ebctx = earthBump.getContext('2d')!;
  {
    const rand = createSeededRandom(454);
    ectx.fillStyle = '#5c442c';
    ectx.fillRect(0, 0, 512, 512);
    ebctx.fillStyle = '#606060';
    ebctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 220; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rad = 10 + rand() * 34;
      const g = ectx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(116, 86, 56, 0.35)' : 'rgba(54, 36, 22, 0.38)');
      g.addColorStop(1, 'rgba(92, 68, 44, 0)');
      ectx.fillStyle = g;
      ectx.beginPath();
      ectx.arc(x, y, rad, 0, Math.PI * 2);
      ectx.fill();
    }
    for (let i = 0; i < 9000; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const v = rand();
      const s = Math.floor(v * 60);
      ectx.fillStyle = v > 0.9 ? `rgb(${132 + s * 0.4}, ${118 + s * 0.4}, ${96})` : `rgb(${62 + s}, ${44 + Math.floor(s * 0.72)}, ${28 + Math.floor(s * 0.5)})`;
      const sz = v > 0.94 ? 3 : 2;
      ectx.fillRect(x, y, sz, sz);

      const bv = Math.floor(40 + v * 195);
      ebctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ebctx.fillRect(x, y, sz, sz);
    }
  }

  // 5. Realistic Weathered Natural Stone / Rock Texture (512x512)
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const stctx = stoneCanvas.getContext('2d')!;
  const stoneBump = document.createElement('canvas');
  stoneBump.width = 512;
  stoneBump.height = 512;
  const stbctx = stoneBump.getContext('2d')!;
  {
    const rand = createSeededRandom(555);
    stctx.fillStyle = '#8b867b';
    stctx.fillRect(0, 0, 512, 512);
    stbctx.fillStyle = '#808080';
    stbctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 240; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 12 + rand() * 44;
      const shade = Math.floor(96 + rand() * 88);
      const moss = rand() > 0.9;
      stctx.fillStyle = moss
        ? `rgba(88, 102, 62, 0.22)`
        : `rgba(${shade}, ${shade - 4}, ${shade - 10}, 0.25)`;
      stctx.beginPath();
      stctx.ellipse(x, y, r, r * (0.55 + rand() * 0.45), rand() * Math.PI, 0, Math.PI * 2);
      stctx.fill();

      const bv = Math.floor(60 + rand() * 140);
      stbctx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      stbctx.beginPath();
      stbctx.ellipse(x, y, r * 0.85, r * 0.65, rand() * Math.PI, 0, Math.PI * 2);
      stbctx.fill();
    }

    // Fine mineral grain & fractures
    for (let i = 0; i < 8500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const v = Math.floor(70 + rand() * 120);
      stctx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.55)`;
      stctx.fillRect(x, y, 2, 2);
      stbctx.fillStyle = `rgb(${v},${v},${v})`;
      stbctx.fillRect(x, y, 2, 2);
    }

    // Subtle rock veins
    for (let i = 0; i < 26; i++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      stctx.strokeStyle = 'rgba(42, 38, 34, 0.42)';
      stctx.lineWidth = 1 + rand() * 1.5;
      stbctx.strokeStyle = '#181818';
      stbctx.lineWidth = 2;
      stctx.beginPath();
      stbctx.beginPath();
      stctx.moveTo(cx, cy);
      stbctx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rand() - 0.5) * 48;
        cy += (rand() - 0.5) * 48;
        stctx.lineTo(cx, cy);
        stbctx.lineTo(cx, cy);
      }
      stctx.stroke();
      stbctx.stroke();
    }
  }

  // 6. Realistic Stone Paver Sidewalk / Plaza Tiles (1024x1024)
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 1024;
  swCanvas.height = 1024;
  const swctx = swCanvas.getContext('2d')!;
  const swBump = document.createElement('canvas');
  swBump.width = 1024;
  swBump.height = 1024;
  const swbctx = swBump.getContext('2d')!;
  {
    const rand = createSeededRandom(505);
    swctx.fillStyle = '#5c5950';
    swctx.fillRect(0, 0, 1024, 1024);
    swbctx.fillStyle = '#1e1e1e';
    swbctx.fillRect(0, 0, 1024, 1024);

    const rows = 8;
    const cols = 4;
    const rh = 1024 / rows;
    const cw = 1024 / cols;

    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const px = c * cw + off + 5;
        const py = r * rh + 5;
        const pw = cw - 10;
        const ph = rh - 10;
        const base = Math.floor(156 + (rand() - 0.5) * 34);
        swctx.fillStyle = `rgb(${base}, ${base - 6}, ${base - 14})`;
        swctx.fillRect(px, py, pw, ph);

        const bh = Math.floor(175 + (rand() - 0.5) * 40);
        swbctx.fillStyle = `rgb(${bh},${bh},${bh})`;
        swbctx.fillRect(px, py, pw, ph);

        // Weathered flecks & subtle edge grime on each paver stone
        for (let d = 0; d < 180; d++) {
          const sx = px + rand() * pw;
          const sy = py + rand() * ph;
          const v = Math.floor(base + (rand() - 0.5) * 65);
          swctx.fillStyle = `rgba(${v},${v - 5},${v - 10},0.48)`;
          swctx.fillRect(sx, sy, 3, 2);
          swbctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
          swbctx.fillRect(sx, sy, 3, 2);
        }
      }
    }

    // Subtle mossy hint inside joints
    for (let i = 0; i < 60; i++) {
      swctx.fillStyle = 'rgba(72, 92, 46, 0.36)';
      const r = Math.floor(rand() * rows);
      swctx.fillRect(rand() * 1024, r * rh - 3, 18 + rand() * 32, 6);
    }
  }

  // 7. Realistic Rough Aggregate Asphalt Road Texture (1024x1024)
  const aspCanvas = document.createElement('canvas');
  aspCanvas.width = 1024;
  aspCanvas.height = 1024;
  const actx = aspCanvas.getContext('2d')!;
  const aspBump = document.createElement('canvas');
  aspBump.width = 1024;
  aspBump.height = 1024;
  const abctx = aspBump.getContext('2d')!;
  {
    const rand = createSeededRandom(606);
    actx.fillStyle = '#2d3034';
    actx.fillRect(0, 0, 1024, 1024);
    abctx.fillStyle = '#707070';
    abctx.fillRect(0, 0, 1024, 1024);

    // Subtle tire wear ruts darkening the two travel paths
    for (const ty of [180, 320, 700, 840]) {
      const grad = actx.createLinearGradient(0, ty - 70, 0, ty + 70);
      grad.addColorStop(0, 'rgba(18, 20, 22, 0)');
      grad.addColorStop(0.5, 'rgba(16, 18, 20, 0.42)');
      grad.addColorStop(1, 'rgba(18, 20, 22, 0)');
      actx.fillStyle = grad;
      actx.fillRect(0, ty - 70, 1024, 140);
    }

    // Fine crushed stone aggregate grain (36,000 pebbles!)
    for (let i = 0; i < 36000; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const light = rand() > 0.72;
      const v = light ? Math.floor(72 + rand() * 48) : Math.floor(22 + rand() * 38);
      actx.fillStyle = `rgba(${v},${v + 1},${v + 3},0.78)`;
      const sz = rand() > 0.85 ? 3 : 2;
      actx.fillRect(x, y, sz, sz);

      const bv = light ? Math.floor(175 + rand() * 75) : Math.floor(30 + rand() * 70);
      abctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      abctx.fillRect(x, y, sz, sz);
    }

    // Subtle tar-sealed cracks
    for (let i = 0; i < 8; i++) {
      let cx = rand() * 1024;
      let cy = rand() * 1024;
      actx.strokeStyle = 'rgba(16, 16, 18, 0.75)';
      actx.lineWidth = 2.2;
      actx.beginPath();
      actx.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) {
        cx += (rand() - 0.5) * 90;
        cy += (rand() - 0.5) * 65;
        actx.lineTo(cx, cy);
      }
      actx.stroke();
    }
  }

  // 8. Tree bark (512x512)
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 512;
  barkCanvas.height = 512;
  const bkctx = barkCanvas.getContext('2d')!;
  const barkBump = document.createElement('canvas');
  barkBump.width = 512;
  barkBump.height = 512;
  const bkbctx = barkBump.getContext('2d')!;
  {
    const rand = createSeededRandom(707);
    bkctx.fillStyle = '#4c3a29';
    bkctx.fillRect(0, 0, 512, 512);
    bkbctx.fillStyle = '#606060';
    bkbctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 720; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const h = 35 + rand() * 100;
      const w = 4 + rand() * 10;
      const dark = rand() > 0.38;
      bkctx.fillStyle = dark ? 'rgba(34, 24, 15, 0.72)' : 'rgba(112, 88, 62, 0.45)';
      bkctx.fillRect(x, y, w, h);
      bkbctx.fillStyle = dark ? '#1f1f1f' : '#c8c8c8';
      bkbctx.fillRect(x, y, w, h);
    }
  }

  // 9. Wood fence planks
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 256;
  const wctx = woodCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(808);
    wctx.fillStyle = '#6e4e35';
    wctx.fillRect(0, 0, 512, 256);
    const planks = 8;
    const pw = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const shade = Math.floor((rand() - 0.5) * 24);
      wctx.fillStyle = `rgb(${112 + shade}, ${78 + Math.floor(shade * 0.7)}, ${52 + Math.floor(shade * 0.5)})`;
      wctx.fillRect(p * pw + 2, 0, pw - 4, 256);
      for (let g = 0; g < 18; g++) {
        wctx.strokeStyle = 'rgba(48, 32, 20, 0.25)';
        wctx.lineWidth = 1.5;
        wctx.beginPath();
        const gx = p * pw + 4 + rand() * (pw - 8);
        wctx.moveTo(gx, 0);
        wctx.lineTo(gx + (rand() - 0.5) * 6, 256);
        wctx.stroke();
      }
      wctx.fillStyle = '#2d1e14';
      wctx.fillRect(p * pw, 0, 3, 256);
    }
  }

  // 10. Brick wall
  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 512;
  brickCanvas.height = 256;
  const brctx = brickCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(909);
    brctx.fillStyle = '#a09688';
    brctx.fillRect(0, 0, 512, 256);
    const rows = 8;
    const cols = 6;
    const rh = 256 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const s = Math.floor((rand() - 0.5) * 34);
        brctx.fillStyle = `rgb(${142 + s}, ${78 + Math.floor(s * 0.6)}, ${60 + Math.floor(s * 0.4)})`;
        brctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
  }

  // 11. Picnic cloth & woven bag
  const pcCanvas = document.createElement('canvas');
  pcCanvas.width = 256;
  pcCanvas.height = 256;
  const pctx = pcCanvas.getContext('2d')!;
  {
    pctx.fillStyle = '#faf6ee';
    pctx.fillRect(0, 0, 256, 256);
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const ix = (x / step) % 2;
        const iy = (y / step) % 2;
        if (ix === 0 && iy === 0) {
          pctx.fillStyle = '#be2d29';
          pctx.fillRect(x, y, step, step);
        } else if (ix !== iy) {
          pctx.fillStyle = 'rgba(190, 45, 41, 0.45)';
          pctx.fillRect(x, y, step, step);
        }
      }
    }
  }

  const bagCanvas = document.createElement('canvas');
  bagCanvas.width = 256;
  bagCanvas.height = 256;
  const bgctx = bagCanvas.getContext('2d')!;
  {
    bgctx.fillStyle = '#c89b62';
    bgctx.fillRect(0, 0, 256, 256);
    bgctx.strokeStyle = 'rgba(130, 88, 42, 0.42)';
    bgctx.lineWidth = 4;
    for (let i = 0; i < 256; i += 16) {
      bgctx.beginPath();
      bgctx.moveTo(i, 0);
      bgctx.lineTo(i, 256);
      bgctx.stroke();
      bgctx.beginPath();
      bgctx.moveTo(0, i);
      bgctx.lineTo(256, i);
      bgctx.stroke();
    }
  }

  // 12. Dog fur textures
  const makeFur = (seed: number, base: string, streakA: string, streakB: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const rand = createSeededRandom(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      ctx.strokeStyle = rand() > 0.5 ? streakA : streakB;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 4, y + 6 + rand() * 8);
      ctx.stroke();
    }
    return c;
  };
  const dogBrownCanvas = makeFur(1111, '#8c5a32', 'rgba(176,124,74,0.45)', 'rgba(62,38,18,0.45)');
  const dogDarkCanvas = makeFur(1212, '#3a322d', 'rgba(92,78,66,0.42)', 'rgba(20,16,14,0.48)');

  // 13. Realistic River-Stone & Sand Pond Bed (512x512)
  const bedCanvas = document.createElement('canvas');
  bedCanvas.width = 512;
  bedCanvas.height = 512;
  const bdctx = bedCanvas.getContext('2d')!;
  const bedBump = document.createElement('canvas');
  bedBump.width = 512;
  bedBump.height = 512;
  const bdbctx = bedBump.getContext('2d')!;
  {
    const rand = createSeededRandom(1313);
    bdctx.fillStyle = '#928868';
    bdctx.fillRect(0, 0, 512, 512);
    bdbctx.fillStyle = '#606060';
    bdbctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 950; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rx = 5 + rand() * 16;
      const ry = 4 + rand() * 13;
      const ang = rand() * Math.PI;
      const s = Math.floor((rand() - 0.5) * 65);
      bdctx.fillStyle = `rgb(${124 + s}, ${118 + s}, ${96 + s})`;
      bdctx.beginPath();
      bdctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
      bdctx.fill();

      const bg = bdbctx.createRadialGradient(x, y, 1, x, y, rx);
      bg.addColorStop(0, '#e8e8e8');
      bg.addColorStop(1, '#303030');
      bdbctx.fillStyle = bg;
      bdbctx.beginPath();
      bdbctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
      bdbctx.fill();
    }
  }

  // 14. Realistic Wrought Iron Fence Metal Texture (512x512) with subtle hammered grain & sun glint roughness variation
  const ironCanvas = document.createElement('canvas');
  ironCanvas.width = 512;
  ironCanvas.height = 512;
  const ictx = ironCanvas.getContext('2d')!;
  const ironBumpCanvas = document.createElement('canvas');
  ironBumpCanvas.width = 512;
  ironBumpCanvas.height = 512;
  const ibctx = ironBumpCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(1414);
    ictx.fillStyle = '#25292e';
    ictx.fillRect(0, 0, 512, 512);
    ibctx.fillStyle = '#808080';
    ibctx.fillRect(0, 0, 512, 512);
    // Vertical brushed steel streaks
    for (let i = 0; i < 650; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const h = 24 + rand() * 110;
      const v = Math.floor(28 + rand() * 44);
      ictx.strokeStyle = `rgba(${v},${v + 3},${v + 7},0.48)`;
      ictx.lineWidth = 1.2 + rand() * 1.4;
      ictx.beginPath();
      ictx.moveTo(x, y);
      ictx.lineTo(x + (rand() - 0.5) * 3, y + h);
      ictx.stroke();

      const bv = Math.floor(70 + rand() * 120);
      ibctx.strokeStyle = `rgba(${bv},${bv},${bv},0.55)`;
      ibctx.beginPath();
      ibctx.moveTo(x, y);
      ibctx.lineTo(x, y + h);
      ibctx.stroke();
    }
    // Subtle aged iron patina speckles (faint warm bronze-rust)
    for (let i = 0; i < 260; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 3 + rand() * 10;
      ictx.fillStyle = rand() > 0.65 ? 'rgba(92, 58, 34, 0.24)' : 'rgba(130, 142, 156, 0.14)';
      ictx.beginPath();
      ictx.arc(x, y, r, 0, Math.PI * 2);
      ictx.fill();
    }
  }

  // 15. Natural Hill / Mountain Terrain Texture (blended earth strata + sunlit meadow grass + rock flecks)
  const hillCanvas = document.createElement('canvas');
  hillCanvas.width = 512;
  hillCanvas.height = 512;
  const hctx = hillCanvas.getContext('2d')!;
  const hillBumpCanvas = document.createElement('canvas');
  hillBumpCanvas.width = 512;
  hillBumpCanvas.height = 512;
  const hbctx = hillBumpCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(1515);
    const g = hctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#44682d');
    g.addColorStop(0.42, '#5c6a34');
    g.addColorStop(0.7, '#6f5534');
    g.addColorStop(1, '#544028');
    hctx.fillStyle = g;
    hctx.fillRect(0, 0, 512, 512);
    hbctx.fillStyle = '#707070';
    hbctx.fillRect(0, 0, 512, 512);

    // Earth & grass organic strata patches
    for (let i = 0; i < 420; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rx = 18 + rand() * 56;
      const ry = 10 + rand() * 26;
      const isEarth = y > 220 ? rand() > 0.35 : rand() > 0.72;
      hctx.fillStyle = isEarth
        ? `rgba(${98 + Math.floor(rand() * 32)}, ${72 + Math.floor(rand() * 24)}, ${44 + Math.floor(rand() * 18)}, 0.42)`
        : `rgba(${58 + Math.floor(rand() * 38)}, ${94 + Math.floor(rand() * 44)}, ${34 + Math.floor(rand() * 22)}, 0.44)`;
      hctx.beginPath();
      hctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.45, 0, Math.PI * 2);
      hctx.fill();

      const bv = Math.floor(55 + rand() * 145);
      hbctx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
      hbctx.beginPath();
      hbctx.ellipse(x, y, rx * 0.8, ry * 0.8, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      hbctx.fill();
    }
    // Fine turf & dirt grit
    for (let i = 0; i < 6500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const v = Math.floor(50 + rand() * 90);
      hctx.fillStyle = rand() > 0.5 ? `rgba(${v},${v + 24},${Math.floor(v * 0.5)},0.32)` : `rgba(${v + 25},${v},${Math.floor(v * 0.55)},0.32)`;
      hctx.fillRect(x, y, 2, 3);
      hbctx.fillStyle = `rgb(${v + 40},${v + 40},${v + 40})`;
      hbctx.fillRect(x, y, 2, 2);
    }
  }

  // 16. Realistic Duck Webbed Foot & Leg Scaled Skin Texture (256x256)
  const wfCanvas = document.createElement('canvas');
  wfCanvas.width = 256;
  wfCanvas.height = 256;
  const wfctx = wfCanvas.getContext('2d')!;
  const wfBumpCanvas = document.createElement('canvas');
  wfBumpCanvas.width = 256;
  wfBumpCanvas.height = 256;
  const wfbctx = wfBumpCanvas.getContext('2d')!;
  {
    const rand = createSeededRandom(1616);
    wfctx.fillStyle = '#cf6b1c';
    wfctx.fillRect(0, 0, 256, 256);
    wfbctx.fillStyle = '#707070';
    wfbctx.fillRect(0, 0, 256, 256);

    // Subtle hexagonal/diamond avian leg scales
    const step = 16;
    for (let y = 0; y < 256; y += step) {
      const off = ((y / step) % 2) * (step * 0.5);
      for (let x = -step; x < 256 + step; x += step) {
        const s = Math.floor((rand() - 0.5) * 28);
        wfctx.fillStyle = `rgb(${212 + s}, ${106 + Math.floor(s * 0.6)}, ${26 + Math.floor(s * 0.35)})`;
        wfctx.beginPath();
        wfctx.ellipse(x + off, y, 7, 6.2, 0, 0, Math.PI * 2);
        wfctx.fill();
        wfctx.strokeStyle = 'rgba(110, 48, 8, 0.38)';
        wfctx.lineWidth = 1.2;
        wfctx.stroke();

        const g = wfbctx.createRadialGradient(x + off, y, 1, x + off, y, 7);
        g.addColorStop(0, '#ededed');
        g.addColorStop(1, '#363636');
        wfbctx.fillStyle = g;
        wfbctx.beginPath();
        wfbctx.ellipse(x + off, y, 7, 6.2, 0, 0, Math.PI * 2);
        wfbctx.fill();
      }
    }
  }

  return {
    momFeatherMap: track(finalizeTexture(momCanvas, true, maxAnisotropy, 1, 1)),
    momFeatherBump: track(finalizeTexture(momBumpCanvas, false, maxAnisotropy, 1, 1)),
    momHeadMap: track(finalizeTexture(momHeadCanvas, true, maxAnisotropy, 1, 1)),
    ducklingDownMap: track(finalizeTexture(dlCanvas, true, maxAnisotropy, 1, 1)),
    ducklingDownBump: track(finalizeTexture(dlBumpCanvas, false, maxAnisotropy, 1, 1)),
    grassMap: track(finalizeTexture(grassCanvas, true, maxAnisotropy, 34, 34)),
    grassBump: track(finalizeTexture(grassBump, false, maxAnisotropy, 34, 34)),
    earthMap: track(finalizeTexture(earthCanvas, true, maxAnisotropy, 6, 6)),
    earthBump: track(finalizeTexture(earthBump, false, maxAnisotropy, 6, 6)),
    stoneMap: track(finalizeTexture(stoneCanvas, true, maxAnisotropy, 2, 2)),
    stoneBump: track(finalizeTexture(stoneBump, false, maxAnisotropy, 2, 2)),
    sidewalkMap: track(finalizeTexture(swCanvas, true, maxAnisotropy, 2, 18)),
    sidewalkBump: track(finalizeTexture(swBump, false, maxAnisotropy, 2, 18)),
    asphaltMap: track(finalizeTexture(aspCanvas, true, maxAnisotropy, 36, 2)),
    asphaltBump: track(finalizeTexture(aspBump, false, maxAnisotropy, 36, 2)),
    barkMap: track(finalizeTexture(barkCanvas, true, maxAnisotropy, 2, 2)),
    barkBump: track(finalizeTexture(barkBump, false, maxAnisotropy, 2, 2)),
    woodFenceMap: track(finalizeTexture(woodCanvas, true, maxAnisotropy, 2, 1)),
    brickMap: track(finalizeTexture(brickCanvas, true, maxAnisotropy, 2, 1)),
    picnicClothMap: track(finalizeTexture(pcCanvas, true, maxAnisotropy, 2, 2)),
    bagCanvasMap: track(finalizeTexture(bagCanvas, true, maxAnisotropy, 1, 1)),
    dogFurBrownMap: track(finalizeTexture(dogBrownCanvas, true, maxAnisotropy, 1, 1)),
    dogFurDarkMap: track(finalizeTexture(dogDarkCanvas, true, maxAnisotropy, 1, 1)),
    pondBedMap: track(finalizeTexture(bedCanvas, true, maxAnisotropy, 4, 4)),
    pondBedBump: track(finalizeTexture(bedBump, false, maxAnisotropy, 4, 4)),
    ironMetalMap: track(finalizeTexture(ironCanvas, true, maxAnisotropy, 1, 2)),
    ironMetalBump: track(finalizeTexture(ironBumpCanvas, false, maxAnisotropy, 1, 2)),
    hillTerrainMap: track(finalizeTexture(hillCanvas, true, maxAnisotropy, 4, 2)),
    hillTerrainBump: track(finalizeTexture(hillBumpCanvas, false, maxAnisotropy, 4, 2)),
    webbedFootMap: track(finalizeTexture(wfCanvas, true, maxAnisotropy, 1, 1)),
    webbedFootBump: track(finalizeTexture(wfBumpCanvas, false, maxAnisotropy, 1, 1)),
    dispose: () => {
      disposables.forEach((t) => t.dispose());
    },
  };
}
