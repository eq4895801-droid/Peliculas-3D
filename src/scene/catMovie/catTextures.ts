import * as THREE from 'three';

export interface CatTextureBundle {
  spottedCatFurMap: THREE.CanvasTexture;
  spottedCatFurBump: THREE.CanvasTexture;
  maticoLeafMap: THREE.CanvasTexture;
  maticoLeafBump: THREE.CanvasTexture;
  bandageMap: THREE.CanvasTexture;
  patioStoneMap: THREE.CanvasTexture;
  patioStoneBump: THREE.CanvasTexture;
  vetWallMap: THREE.CanvasTexture;
  vetWallBump: THREE.CanvasTexture;
  vetWallRoughness: THREE.CanvasTexture;
  vetFloorMap: THREE.CanvasTexture;
  vetFloorBump: THREE.CanvasTexture;
  vetFloorRoughness: THREE.CanvasTexture;
  steelBrushBump: THREE.CanvasTexture;
  vetChartMap: THREE.CanvasTexture;
  vitaminLabelMap: THREE.CanvasTexture;
  catBedFabricMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createCatTextures(maxAniso: number): CatTextureBundle {
  const all: THREE.CanvasTexture[] = [];
  const finish = (
    c: HTMLCanvasElement,
    rx = 1,
    ry = 1,
    isColor = true,
  ): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = Math.min(8, maxAniso);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    all.push(t);
    return t;
  };

  // 1. Short silky white cat fur with organic BLACK spots/patches + fine hair bump
  const [cfC, cfCtx] = makeCanvas(512, 512);
  const [cfBC, cfBCtx] = makeCanvas(512, 512);
  const rCat = mulberry(7731);
  cfCtx.fillStyle = '#f2f0eb';
  cfCtx.fillRect(0, 0, 512, 512);
  cfBCtx.fillStyle = '#707070';
  cfBCtx.fillRect(0, 0, 512, 512);

  // Soft black organic feline spots
  const spots: [number, number, number, number, number][] = [
    [98, 128, 72, 54, 0.3],
    [280, 96, 86, 62, -0.25],
    [420, 210, 68, 78, 0.45],
    [164, 340, 92, 64, -0.3],
    [352, 390, 74, 58, 0.2],
    [60, 420, 48, 42, -0.1],
  ];
  spots.forEach(([sx, sy, rx, ry, rot]) => {
    cfCtx.save();
    cfCtx.translate(sx, sy);
    cfCtx.rotate(rot);
    const g = cfCtx.createRadialGradient(0, 0, rx * 0.4, 0, 0, rx * 1.15);
    g.addColorStop(0, '#141518');
    g.addColorStop(0.84, '#1b1c20');
    g.addColorStop(1, 'rgba(30,32,36,0)');
    cfCtx.fillStyle = g;
    cfCtx.beginPath();
    cfCtx.ellipse(0, 0, rx * 1.12, ry * 1.12, 0, 0, Math.PI * 2);
    cfCtx.fill();
    cfCtx.restore();
  });

  // Fine directional silky fur strands across both white and black coats
  for (let i = 0; i < 6200; i++) {
    const x = rCat() * 512;
    const y = rCat() * 512;
    const len = 5 + rCat() * 8;
    const px = cfCtx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
    const isDark = px[0] < 90;
    cfCtx.strokeStyle = isDark
      ? `rgba(${34 + rCat() * 28}, ${34 + rCat() * 26}, ${38 + rCat() * 28}, 0.5)`
      : `rgba(${225 + rCat() * 30}, ${222 + rCat() * 28}, ${216 + rCat() * 28}, 0.55)`;
    cfCtx.lineWidth = 1.1;
    cfCtx.beginPath();
    cfCtx.moveTo(x, y);
    cfCtx.lineTo(x + (rCat() - 0.5) * 2.2, y + len);
    cfCtx.stroke();

    const bv = Math.floor(95 + rCat() * 145);
    cfBCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    cfBCtx.lineWidth = 1.2;
    cfBCtx.beginPath();
    cfBCtx.moveTo(x, y);
    cfBCtx.lineTo(x, y + len);
    cfBCtx.stroke();
  }
  const spottedCatFurMap = finish(cfC, 1, 1, true);
  const spottedCatFurBump = finish(cfBC, 1, 1, false);

  // 2. Medicinal MATICO leaf texture (textured dark green lanceolate leaf w/ raised netted veins!)
  const [mlC, mlCtx] = makeCanvas(256, 256);
  const [mlBC, mlBCtx] = makeCanvas(256, 256);
  mlCtx.fillStyle = '#2d5c28';
  mlCtx.fillRect(0, 0, 256, 256);
  mlBCtx.fillStyle = '#606060';
  mlBCtx.fillRect(0, 0, 256, 256);
  // Central rib & chevron veins characteristic of matico (Buddleja globosa / Piper aduncum)
  mlCtx.strokeStyle = '#568d43';
  mlCtx.lineWidth = 6;
  mlCtx.beginPath();
  mlCtx.moveTo(128, 250);
  mlCtx.lineTo(128, 6);
  mlCtx.stroke();
  mlBCtx.strokeStyle = '#ebebeb';
  mlBCtx.lineWidth = 8;
  mlBCtx.beginPath();
  mlBCtx.moveTo(128, 250);
  mlBCtx.lineTo(128, 6);
  mlBCtx.stroke();
  for (let y = 24; y < 236; y += 22) {
    for (const s of [-1, 1]) {
      mlCtx.strokeStyle = '#477838';
      mlCtx.lineWidth = 2.5;
      mlCtx.beginPath();
      mlCtx.moveTo(128, y + 10);
      mlCtx.quadraticCurveTo(128 + s * 56, y, 128 + s * 116, y - 24);
      mlCtx.stroke();

      mlBCtx.strokeStyle = '#d4d4d4';
      mlBCtx.lineWidth = 3.5;
      mlBCtx.beginPath();
      mlBCtx.moveTo(128, y + 10);
      mlBCtx.quadraticCurveTo(128 + s * 56, y, 128 + s * 116, y - 24);
      mlBCtx.stroke();
    }
  }
  const rMl = mulberry(3141);
  for (let i = 0; i < 900; i++) {
    const x = rMl() * 256;
    const y = rMl() * 256;
    mlCtx.fillStyle = rMl() < 0.5 ? 'rgba(20,52,18,0.22)' : 'rgba(104,158,74,0.18)';
    mlCtx.fillRect(x, y, 4, 4);
    const bv = Math.floor(70 + rMl() * 110);
    mlBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    mlBCtx.fillRect(x, y, 4, 4);
  }
  const maticoLeafMap = finish(mlC, 1, 1, true);
  const maticoLeafBump = finish(mlBC, 1, 1, false);

  // 3. White medical gauze bandage texture
  const [bdC, bdCtx] = makeCanvas(256, 256);
  bdCtx.fillStyle = '#f2f0ea';
  bdCtx.fillRect(0, 0, 256, 256);
  bdCtx.strokeStyle = 'rgba(182,178,168,0.45)';
  bdCtx.lineWidth = 2;
  for (let p = 0; p < 256; p += 10) {
    bdCtx.beginPath();
    bdCtx.moveTo(p, 0);
    bdCtx.lineTo(p, 256);
    bdCtx.stroke();
    bdCtx.beginPath();
    bdCtx.moveTo(0, p);
    bdCtx.lineTo(256, p);
    bdCtx.stroke();
  }
  bdCtx.strokeStyle = 'rgba(200,200,192,0.55)';
  bdCtx.lineWidth = 4;
  for (let y = 32; y < 256; y += 48) {
    bdCtx.beginPath();
    bdCtx.moveTo(0, y);
    bdCtx.lineTo(256, y);
    bdCtx.stroke();
  }
  const bandageMap = finish(bdC, 2, 2, true);

  // 4. Backyard Stone Patio Pavers (albedo + mortar bump)
  const [psC, psCtx] = makeCanvas(512, 512);
  const [psBC, psBCtx] = makeCanvas(512, 512);
  const rPs = mulberry(4409);
  psCtx.fillStyle = '#6c6356';
  psCtx.fillRect(0, 0, 512, 512);
  psBCtx.fillStyle = '#1f1f1f';
  psBCtx.fillRect(0, 0, 512, 512);
  const rows = 4;
  const cols = 4;
  const pw = 512 / cols;
  const ph = 512 / rows;
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * (pw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const sh = Math.floor(rPs() * 34 - 16);
      psCtx.fillStyle = `rgb(${164 + sh}, ${146 + sh * 0.85}, ${126 + sh * 0.72})`;
      psCtx.fillRect(col * pw + off + 4, row * ph + 4, pw - 8, ph - 8);
      psBCtx.fillStyle = `rgb(${180 + sh}, ${180 + sh}, ${180 + sh})`;
      psBCtx.fillRect(col * pw + off + 4, row * ph + 4, pw - 8, ph - 8);
    }
  }
  for (let i = 0; i < 4000; i++) {
    psCtx.fillStyle = rPs() < 0.5 ? 'rgba(60,52,40,0.16)' : 'rgba(230,220,200,0.14)';
    psCtx.fillRect(rPs() * 512, rPs() * 512, 3, 3);
  }
  const patioStoneMap = finish(psC, 4, 4, true);
  const patioStoneBump = finish(psBC, 4, 4, false);

  // 5. Vet Clinic realistic PBR walls (matte upper plaster + satin tiled dado), glazed floor tiles + matte grout, brushed steel & X-ray chart
  const [vwC, vwCtx] = makeCanvas(512, 512);
  const [vwBC, vwBCtx] = makeCanvas(512, 512);
  const [vwRC, vwRCtx] = makeCanvas(512, 512);
  const rVet = mulberry(5521);

  // Upper matte painted plaster
  vwCtx.fillStyle = '#ddeae7';
  vwCtx.fillRect(0, 0, 512, 336);
  vwBCtx.fillStyle = '#808080';
  vwBCtx.fillRect(0, 0, 512, 336);
  vwRCtx.fillStyle = '#e6e6e6'; // high roughness (~0.90) matte plaster!
  vwRCtx.fillRect(0, 0, 512, 336);
  for (let i = 0; i < 4200; i++) {
    const x = rVet() * 512;
    const y = rVet() * 336;
    const shade = rVet() < 0.5 ? 'rgba(182,198,194,0.16)' : 'rgba(255,255,255,0.16)';
    vwCtx.fillStyle = shade;
    vwCtx.fillRect(x, y, 3, 3);
    const bv = Math.floor(110 + rVet() * 38);
    vwBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    vwBCtx.fillRect(x, y, 2, 2);
  }

  // Divider trim rail
  vwCtx.fillStyle = '#5e8c83';
  vwCtx.fillRect(0, 334, 512, 14);
  vwBCtx.fillStyle = '#f0f0f0';
  vwBCtx.fillRect(0, 334, 512, 14);
  vwRCtx.fillStyle = '#686868'; // satin trim
  vwRCtx.fillRect(0, 334, 512, 14);

  // Lower glossy ceramic wainscoting tiles with dark matte grout!
  vwCtx.fillStyle = '#667a76';
  vwCtx.fillRect(0, 348, 512, 164);
  vwBCtx.fillStyle = '#202020';
  vwBCtx.fillRect(0, 348, 512, 164);
  vwRCtx.fillStyle = '#eaeaea'; // matte grout lines
  vwRCtx.fillRect(0, 348, 512, 164);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 128 + 3;
      const y = 348 + row * 54 + 3;
      const tint = Math.floor((rVet() - 0.5) * 14);
      vwCtx.fillStyle = `rgb(${156 + tint}, ${196 + tint}, ${188 + tint})`;
      vwCtx.fillRect(x, y, 122, 48);
      vwBCtx.fillStyle = '#dcdcdc';
      vwBCtx.fillRect(x, y, 122, 48);
      vwRCtx.fillStyle = '#383838'; // glossy glazed ceramic tile (~0.22 roughness!)
      vwRCtx.fillRect(x, y, 122, 48);
    }
  }
  const vetWallMap = finish(vwC, 2, 1, true);
  const vetWallBump = finish(vwBC, 2, 1, false);
  const vetWallRoughness = finish(vwRC, 2, 1, false);

  // Clinical glazed terrazzo/ceramic floor tiles with specular roughness contrast vs matte grout
  const [vfC, vfCtx] = makeCanvas(512, 512);
  const [vfBC, vfBCtx] = makeCanvas(512, 512);
  const [vfRC, vfRCtx] = makeCanvas(512, 512);
  vfCtx.fillStyle = '#738282'; // crisp recessed grout
  vfCtx.fillRect(0, 0, 512, 512);
  vfBCtx.fillStyle = '#181818';
  vfBCtx.fillRect(0, 0, 512, 512);
  vfRCtx.fillStyle = '#ececec'; // matte grout (~0.92)
  vfRCtx.fillRect(0, 0, 512, 512);

  for (let ry = 0; ry < 4; ry++) {
    for (let cx = 0; cx < 4; cx++) {
      const x = cx * 128 + 4;
      const y = ry * 128 + 4;
      const checker = (ry + cx) % 2 === 0;
      const v = Math.floor((rVet() - 0.5) * 14);
      const base = checker ? 210 + v : 188 + v;
      vfCtx.fillStyle = `rgb(${base - 4}, ${base + 2}, ${base + 3})`;
      vfCtx.fillRect(x, y, 120, 120);
      vfBCtx.fillStyle = '#d8d8d8';
      vfBCtx.fillRect(x, y, 120, 120);
      // Slight roughness variation across each polished tile so reflections break up realistically!
      const rv = Math.floor(38 + rVet() * 28); // ~0.15..0.26 glossy tile!
      vfRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      vfRCtx.fillRect(x, y, 120, 120);

      // Fine mineral terrazzo speckles
      for (let s = 0; s < 55; s++) {
        const sx = x + 3 + rVet() * 114;
        const sy = y + 3 + rVet() * 114;
        vfCtx.fillStyle = rVet() < 0.5 ? 'rgba(92,108,112,0.22)' : 'rgba(255,255,255,0.28)';
        vfCtx.fillRect(sx, sy, 2 + rVet() * 2.5, 2 + rVet() * 2.5);
      }
    }
  }
  const vetFloorMap = finish(vfC, 4, 4, true);
  const vetFloorBump = finish(vfBC, 4, 4, false);
  const vetFloorRoughness = finish(vfRC, 4, 4, false);

  // Brushed stainless steel grain bump map (for exam table, surgical lamp & tray)
  const [sbC, sbCtx] = makeCanvas(256, 256);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = Math.floor(105 + rVet() * 48);
    sbCtx.fillStyle = `rgba(${shade},${shade},${shade},0.65)`;
    sbCtx.fillRect(0, y, 256, 1);
  }
  const steelBrushBump = finish(sbC, 2, 2, false);

  // Subtle Veterinary X-ray / Anatomy chart lightbox graphic
  const [vcC, vcCtx] = makeCanvas(256, 192);
  vcCtx.fillStyle = '#0d1820';
  vcCtx.fillRect(0, 0, 256, 192);
  const xg = vcCtx.createRadialGradient(128, 96, 18, 128, 96, 118);
  xg.addColorStop(0, '#5a94b8');
  xg.addColorStop(0.55, '#1e4259');
  xg.addColorStop(1, '#081118');
  vcCtx.fillStyle = xg;
  vcCtx.fillRect(10, 10, 236, 172);
  vcCtx.strokeStyle = 'rgba(220,242,255,0.72)';
  vcCtx.lineWidth = 4;
  // Stylized spine & ribcage silhouette
  vcCtx.beginPath();
  vcCtx.moveTo(64, 72);
  vcCtx.quadraticCurveTo(128, 62, 192, 76);
  vcCtx.stroke();
  for (let i = 0; i < 6; i++) {
    const rx = 86 + i * 16;
    vcCtx.lineWidth = 3;
    vcCtx.beginPath();
    vcCtx.ellipse(rx, 94, 5, 22 - Math.abs(i - 2.5) * 2, 0.15, 0, Math.PI * 2);
    vcCtx.stroke();
  }
  vcCtx.fillStyle = 'rgba(210,238,255,0.75)';
  vcCtx.beginPath();
  vcCtx.arc(198, 64, 14, 0, Math.PI * 2);
  vcCtx.fill();
  const vetChartMap = finish(vcC, 1, 1, true);

  // 6. Vitamin Bottle Label ("VITAMINAS")
  const [vlC, vlCtx] = makeCanvas(256, 128);
  vlCtx.fillStyle = '#fffaf0';
  vlCtx.fillRect(0, 0, 256, 128);
  vlCtx.fillStyle = '#2b9c6b';
  vlCtx.fillRect(0, 0, 256, 30);
  vlCtx.fillRect(0, 102, 256, 26);
  vlCtx.fillStyle = '#ffffff';
  vlCtx.font = 'bold 20px sans-serif';
  vlCtx.textAlign = 'center';
  vlCtx.fillText('VITAMINAS', 128, 22);
  vlCtx.fillStyle = '#1f5e42';
  vlCtx.font = 'bold 26px sans-serif';
  vlCtx.fillText('+ SALUD', 128, 72);
  const vitaminLabelMap = finish(vlC, 1, 1, true);

  // 7. Cozy Cat Bed woven fleece
  const [cbC, cbCtx] = makeCanvas(256, 256);
  const rCb = mulberry(9812);
  cbCtx.fillStyle = '#5c7c8a';
  cbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    cbCtx.fillStyle = rCb() < 0.5 ? 'rgba(42,64,76,0.28)' : 'rgba(130,164,178,0.24)';
    cbCtx.fillRect(rCb() * 256, rCb() * 256, 3, 3);
  }
  const catBedFabricMap = finish(cbC, 2, 2, true);

  return {
    spottedCatFurMap,
    spottedCatFurBump,
    maticoLeafMap,
    maticoLeafBump,
    bandageMap,
    patioStoneMap,
    patioStoneBump,
    vetWallMap,
    vetWallBump,
    vetWallRoughness,
    vetFloorMap,
    vetFloorBump,
    vetFloorRoughness,
    steelBrushBump,
    vetChartMap,
    vitaminLabelMap,
    catBedFabricMap,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
