import * as THREE from 'three';

export interface PuppyTextureBundle {
  curlyWhiteFurMap: THREE.CanvasTexture;
  curlyWhiteFurBump: THREE.CanvasTexture;
  dirtyWhiteFurMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  stuccoWarmMap: THREE.CanvasTexture;
  stuccoWarmBump: THREE.CanvasTexture;
  stuccoOldMap: THREE.CanvasTexture;
  innerWallMap: THREE.CanvasTexture;
  innerWallBump: THREE.CanvasTexture;
  woodFloorMap: THREE.CanvasTexture;
  woodFloorBump: THREE.CanvasTexture;
  tableWoodMap: THREE.CanvasTexture;
  tableWoodBump: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  sofaFabricMap: THREE.CanvasTexture;
  sofaFabricBump: THREE.CanvasTexture;
  tileMap: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  roofTileMap: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  fabricMap: THREE.CanvasTexture;
  spongeMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createPuppyTextures(maxAniso: number): PuppyTextureBundle {
  const all: THREE.CanvasTexture[] = [];
  const finish = (
    c: HTMLCanvasElement,
    repeatX = 1,
    repeatY = 1,
    isColor = true,
  ): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.min(8, maxAniso);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    all.push(tex);
    return tex;
  };

  // 1. Dense realistic curly white fleece fur (albedo + deep curl bump) & dusty street coat
  const [furC, furCtx] = makeCanvas(512, 512);
  const [furBC, furBCtx] = makeCanvas(512, 512);
  const [dfurC, dfurCtx] = makeCanvas(512, 512);
  const rFur = mulberry(9191);
  furCtx.fillStyle = '#f2eee6';
  furCtx.fillRect(0, 0, 512, 512);
  furBCtx.fillStyle = '#404040';
  furBCtx.fillRect(0, 0, 512, 512);
  dfurCtx.fillStyle = '#c2b59e';
  dfurCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = rFur() * 512;
    const y = rFur() * 512;
    const rad = 5 + rFur() * 12;
    const a0 = rFur() * Math.PI * 2;

    furCtx.strokeStyle = `rgba(205, 198, 186, ${0.46 + rFur() * 0.34})`;
    furCtx.lineWidth = 3.2;
    furCtx.beginPath();
    furCtx.arc(x, y, rad, a0, a0 + Math.PI * 1.45);
    furCtx.stroke();

    furCtx.strokeStyle = `rgba(255, 255, 255, ${0.6 + rFur() * 0.38})`;
    furCtx.lineWidth = 2.6;
    furCtx.beginPath();
    furCtx.arc(x - 1.2, y - 1.2, rad * 0.78, a0, a0 + Math.PI * 1.25);
    furCtx.stroke();

    furBCtx.strokeStyle = `rgba(250,250,250,${0.42 + rFur() * 0.5})`;
    furBCtx.lineWidth = 4.0;
    furBCtx.beginPath();
    furBCtx.arc(x, y, rad * 0.85, a0, a0 + Math.PI * 1.4);
    furBCtx.stroke();

    const dustyTone =
      rFur() < 0.38 ? 'rgba(130, 108, 82, 0.56)' : rFur() < 0.75 ? 'rgba(208, 196, 174, 0.52)' : 'rgba(235, 228, 212, 0.45)';
    dfurCtx.strokeStyle = dustyTone;
    dfurCtx.lineWidth = 3.3;
    dfurCtx.beginPath();
    dfurCtx.arc(x, y, rad, a0, a0 + Math.PI * 1.4);
    dfurCtx.stroke();
  }
  const curlyWhiteFurMap = finish(furC, 2, 2, true);
  const curlyWhiteFurBump = finish(furBC, 2, 2, false);
  const dirtyWhiteFurMap = finish(dfurC, 2, 2, true);

  // 2. High-detail lawn grass
  const [grC, grCtx] = makeCanvas(512, 512);
  const [grBC, grBCtx] = makeCanvas(512, 512);
  const rGr = mulberry(1337);
  grCtx.fillStyle = '#365e20';
  grCtx.fillRect(0, 0, 512, 512);
  grBCtx.fillStyle = '#585858';
  grBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 75; i++) {
    const x = rGr() * 512;
    const y = rGr() * 512;
    const rad = 18 + rGr() * 48;
    const g = grCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, rGr() < 0.5 ? 'rgba(72, 58, 34, 0.32)' : 'rgba(34, 68, 20, 0.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    grCtx.fillStyle = g;
    grCtx.beginPath();
    grCtx.arc(x, y, rad, 0, Math.PI * 2);
    grCtx.fill();
  }
  for (let i = 0; i < 7200; i++) {
    const x = rGr() * 512;
    const y = rGr() * 512;
    const len = 5 + rGr() * 14;
    const ang = -Math.PI / 2 + (rGr() - 0.5) * 0.9;
    const shade = rGr();
    grCtx.strokeStyle =
      shade < 0.3 ? '#213f12' : shade < 0.65 ? '#437025' : shade < 0.9 ? '#5b8a32' : '#7aa040';
    grCtx.lineWidth = 1.1 + rGr() * 1.1;
    grCtx.beginPath();
    grCtx.moveTo(x, y);
    grCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    grCtx.stroke();

    const bv = Math.floor(110 + shade * 135);
    grBCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    grBCtx.lineWidth = 1.4;
    grBCtx.beginPath();
    grBCtx.moveTo(x, y);
    grBCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    grBCtx.stroke();
  }
  const grassMap = finish(grC, 12, 12, true);
  const grassBump = finish(grBC, 12, 12, false);

  // 3. Weathered dark asphalt street
  const [asC, asCtx] = makeCanvas(512, 512);
  const [asBC, asBCtx] = makeCanvas(512, 512);
  const rAs = mulberry(2468);
  asCtx.fillStyle = '#26282c';
  asCtx.fillRect(0, 0, 512, 512);
  asBCtx.fillStyle = '#757575';
  asBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const x = rAs() * 512;
    const y = rAs() * 512;
    const v = 24 + Math.floor(rAs() * 44);
    asCtx.fillStyle = `rgb(${v},${v},${v + 2})`;
    asCtx.fillRect(x, y, 2, 2);
    const bv = 85 + Math.floor(rAs() * 125);
    asBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    asBCtx.fillRect(x, y, 2, 2);
  }
  const asphaltMap = finish(asC, 16, 2, true);
  const asphaltBump = finish(asBC, 16, 2, false);

  // 4. Concrete sidewalk slabs
  const [swC, swCtx] = makeCanvas(512, 512);
  const [swBC, swBCtx] = makeCanvas(512, 512);
  const rSw = mulberry(3579);
  swCtx.fillStyle = '#b6afa2';
  swCtx.fillRect(0, 0, 512, 512);
  swBCtx.fillStyle = '#c8c8c8';
  swBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = rSw() * 512;
    const y = rSw() * 512;
    const v = 148 + Math.floor(rSw() * 50);
    swCtx.fillStyle = `rgba(${v},${v - 5},${v - 14},0.45)`;
    swCtx.fillRect(x, y, 3, 3);
  }
  swCtx.strokeStyle = '#6c665b';
  swCtx.lineWidth = 6;
  swBCtx.strokeStyle = '#1e1e1e';
  swBCtx.lineWidth = 9;
  for (let p = 0; p <= 512; p += 128) {
    swCtx.beginPath();
    swCtx.moveTo(p, 0);
    swCtx.lineTo(p, 512);
    swCtx.stroke();
    swCtx.beginPath();
    swCtx.moveTo(0, p);
    swCtx.lineTo(512, p);
    swCtx.stroke();

    swBCtx.beginPath();
    swBCtx.moveTo(p, 0);
    swBCtx.lineTo(p, 512);
    swBCtx.stroke();
    swBCtx.beginPath();
    swBCtx.moveTo(0, p);
    swBCtx.lineTo(512, p);
    swBCtx.stroke();
  }
  const sidewalkMap = finish(swC, 12, 1, true);
  const sidewalkBump = finish(swBC, 12, 1, false);

  // 5. Exterior Stucco + Bump & Interior Textured Plaster Wall
  const makeStuccoPair = (base: string, spot: string, seed: number, rx = 3, ry = 2) => {
    const [c, ctx] = makeCanvas(256, 256);
    const [bc, bctx] = makeCanvas(256, 256);
    const r = mulberry(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const x = r() * 256;
      const y = r() * 256;
      const w = 2 + r() * 6;
      const h = 2 + r() * 5;
      ctx.fillStyle = spot;
      ctx.globalAlpha = 0.08 + r() * 0.16;
      ctx.fillRect(x, y, w, h);
      const bv = Math.floor(80 + r() * 115);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, w, h);
    }
    ctx.globalAlpha = 1;
    return {
      map: finish(c, rx, ry, true),
      bump: finish(bc, rx, ry, false),
    };
  };
  const stuccoWarm = makeStuccoPair('#e3d5bc', '#bda88b', 4111, 3, 2);
  const stuccoOld = makeStuccoPair('#968d80', '#50473b', 4222, 3, 2);
  const innerPlaster = makeStuccoPair('#ebe0ce', '#ccbba2', 4333, 4, 2);

  // 6. Warm hardwood living room floor
  const [wfC, wfCtx] = makeCanvas(512, 512);
  const [wfBC, wfBCtx] = makeCanvas(512, 512);
  const rWf = mulberry(5111);
  wfCtx.fillStyle = '#7c4c28';
  wfCtx.fillRect(0, 0, 512, 512);
  wfBCtx.fillStyle = '#a0a0a0';
  wfBCtx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const tone = Math.floor(rWf() * 32 - 16);
    wfCtx.fillStyle = `rgb(${128 + tone}, ${82 + tone * 0.65}, ${44 + tone * 0.45})`;
    wfCtx.fillRect(0, y, 512, plankH - 3);
    wfCtx.strokeStyle = '#3f2411';
    wfCtx.lineWidth = 3;
    wfCtx.strokeRect(0, y, 512, plankH);
    wfBCtx.strokeStyle = '#1b1b1b';
    wfBCtx.lineWidth = 4;
    wfBCtx.strokeRect(0, y, 512, plankH);
    for (let g = 0; g < 22; g++) {
      wfCtx.strokeStyle = 'rgba(48,26,12,0.28)';
      wfCtx.lineWidth = 1.2;
      const gy = y + rWf() * plankH;
      wfCtx.beginPath();
      wfCtx.moveTo(0, gy);
      wfCtx.bezierCurveTo(170, gy + (rWf() - 0.5) * 9, 340, gy + (rWf() - 0.5) * 9, 512, gy);
      wfCtx.stroke();
    }
  }
  const woodFloorMap = finish(wfC, 3, 3, true);
  const woodFloorBump = finish(wfBC, 3, 3, false);

  // 7. Rich varnished walnut table wood grain (albedo + bump)
  const [twC, twCtx] = makeCanvas(512, 512);
  const [twBC, twBCtx] = makeCanvas(512, 512);
  const rTw = mulberry(5444);
  twCtx.fillStyle = '#683f22';
  twCtx.fillRect(0, 0, 512, 512);
  twBCtx.fillStyle = '#808080';
  twBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    const tone = Math.sin(i * 0.25) * 18 + (rTw() - 0.5) * 14;
    twCtx.strokeStyle = `rgba(${82 + tone}, ${48 + tone * 0.6}, ${24 + tone * 0.4}, 0.55)`;
    twCtx.lineWidth = 2 + rTw() * 3;
    twCtx.beginPath();
    twCtx.moveTo(0, y);
    twCtx.bezierCurveTo(160, y + Math.sin(i * 0.14) * 14, 340, y - Math.cos(i * 0.12) * 14, 512, y);
    twCtx.stroke();
    const bv = Math.floor(110 + tone * 2);
    twBCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    twBCtx.lineWidth = 2;
    twBCtx.beginPath();
    twBCtx.moveTo(0, y);
    twBCtx.bezierCurveTo(160, y + Math.sin(i * 0.14) * 14, 340, y - Math.cos(i * 0.12) * 14, 512, y);
    twBCtx.stroke();
  }
  const tableWoodMap = finish(twC, 1, 1, true);
  const tableWoodBump = finish(twBC, 1, 1, false);

  // 8. Woven Patterned Living Room Rug (authentic border + diamond medallion + fiber bump!)
  const [rgC, rgCtx] = makeCanvas(512, 384);
  const [rgBC, rgBCtx] = makeCanvas(512, 384);
  const rRg = mulberry(5888);
  rgCtx.fillStyle = '#9c523b';
  rgCtx.fillRect(0, 0, 512, 384);
  // Outer cream & navy border
  rgCtx.strokeStyle = '#e7d9be';
  rgCtx.lineWidth = 22;
  rgCtx.strokeRect(20, 20, 472, 344);
  rgCtx.strokeStyle = '#2d4459';
  rgCtx.lineWidth = 10;
  rgCtx.strokeRect(42, 42, 428, 300);
  // Inner warm terracotta field
  rgCtx.fillStyle = '#b46b4b';
  rgCtx.fillRect(62, 62, 388, 260);
  // Geometric center diamond medallion
  rgCtx.fillStyle = '#e5d5b6';
  rgCtx.beginPath();
  rgCtx.moveTo(256, 88);
  rgCtx.lineTo(368, 192);
  rgCtx.lineTo(256, 296);
  rgCtx.lineTo(144, 192);
  rgCtx.closePath();
  rgCtx.fill();
  rgCtx.fillStyle = '#2d4459';
  rgCtx.beginPath();
  rgCtx.moveTo(256, 128);
  rgCtx.lineTo(324, 192);
  rgCtx.lineTo(256, 256);
  rgCtx.lineTo(188, 192);
  rgCtx.closePath();
  rgCtx.fill();
  // Dense woven yarn fibers
  rgBCtx.fillStyle = '#707070';
  rgBCtx.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 14000; i++) {
    const x = rRg() * 512;
    const y = rRg() * 384;
    rgCtx.fillStyle = rRg() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
    rgCtx.fillRect(x, y, 2, 2);
    const bv = Math.floor(90 + rRg() * 120);
    rgBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    rgBCtx.fillRect(x, y, 2, 3);
  }
  const rugMap = finish(rgC, 1, 1, true);
  const rugBump = finish(rgBC, 1, 1, false);

  // 9. Realistic Tactile Sofa Upholstery Fabric (linen/boucle weave + tufted bump)
  const [sfC, sfCtx] = makeCanvas(256, 256);
  const [sfBC, sfBCtx] = makeCanvas(256, 256);
  const rSf = mulberry(5999);
  sfCtx.fillStyle = '#c5b49b';
  sfCtx.fillRect(0, 0, 256, 256);
  sfBCtx.fillStyle = '#787878';
  sfBCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    sfCtx.fillStyle = y % 6 === 0 ? 'rgba(72,58,42,0.14)' : 'rgba(255,248,236,0.14)';
    sfCtx.fillRect(0, y, 256, 2);
    sfBCtx.fillStyle = y % 6 === 0 ? '#505050' : '#b2b2b2';
    sfBCtx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 3) {
    sfCtx.fillStyle = x % 6 === 0 ? 'rgba(65,52,38,0.12)' : 'rgba(255,252,240,0.1)';
    sfCtx.fillRect(x, 0, 1.5, 256);
  }
  for (let i = 0; i < 2000; i++) {
    sfCtx.fillStyle = rSf() < 0.5 ? 'rgba(92,76,56,0.1)' : 'rgba(255,245,230,0.1)';
    sfCtx.fillRect(rSf() * 256, rSf() * 256, 2, 2);
  }
  const sofaFabricMap = finish(sfC, 3, 2, true);
  const sofaFabricBump = finish(sfBC, 3, 2, false);

  // 10. Glossy Ceramic Bathroom Tile (albedo + deep grout bump!)
  const [tlC, tlCtx] = makeCanvas(512, 512);
  const [tlBC, tlBCtx] = makeCanvas(512, 512);
  const rTl = mulberry(6010);
  tlCtx.fillStyle = '#dde9ed';
  tlCtx.fillRect(0, 0, 512, 512);
  tlBCtx.fillStyle = '#ebebeb';
  tlBCtx.fillRect(0, 0, 512, 512);
  for (let gy = 0; gy < 512; gy += 64) {
    for (let gx = 0; gx < 512; gx += 64) {
      const sh = Math.floor((rTl() - 0.5) * 14);
      tlCtx.fillStyle = `rgb(${216 + sh}, ${230 + sh}, ${236 + sh})`;
      tlCtx.fillRect(gx + 3, gy + 3, 58, 58);
      // Subtle ceramic sheen highlight inside each tile
      const g = tlCtx.createLinearGradient(gx, gy, gx + 64, gy + 64);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(130,155,168,0.08)');
      tlCtx.fillStyle = g;
      tlCtx.fillRect(gx + 3, gy + 3, 58, 58);
    }
  }
  tlCtx.strokeStyle = '#9db2ba';
  tlCtx.lineWidth = 6;
  tlBCtx.strokeStyle = '#181818';
  tlBCtx.lineWidth = 8;
  for (let p = 0; p <= 512; p += 64) {
    tlCtx.beginPath();
    tlCtx.moveTo(p, 0);
    tlCtx.lineTo(p, 512);
    tlCtx.stroke();
    tlCtx.beginPath();
    tlCtx.moveTo(0, p);
    tlCtx.lineTo(512, p);
    tlCtx.stroke();

    tlBCtx.beginPath();
    tlBCtx.moveTo(p, 0);
    tlBCtx.lineTo(p, 512);
    tlBCtx.stroke();
    tlBCtx.beginPath();
    tlBCtx.moveTo(0, p);
    tlBCtx.lineTo(512, p);
    tlBCtx.stroke();
  }
  const tileMap = finish(tlC, 2, 2, true);
  const tileBump = finish(tlBC, 2, 2, false);

  // 11. Terracotta roof tile
  const [rfC, rfCtx] = makeCanvas(256, 256);
  const rRf = mulberry(6111);
  rfCtx.fillStyle = '#823822';
  rfCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const shade = Math.floor(rRf() * 24 - 12);
      rfCtx.fillStyle = `rgb(${136 + shade}, ${60 + shade * 0.5}, ${38 + shade * 0.4})`;
      rfCtx.fillRect(x + 1, y + 1, 30, 29);
      rfCtx.fillStyle = 'rgba(0,0,0,0.28)';
      rfCtx.fillRect(x, y + 28, 32, 4);
    }
  }
  const roofTileMap = finish(rfC, 5, 3, true);

  // 12. Tree bark
  const [bkC, bkCtx] = makeCanvas(256, 256);
  const rBk = mulberry(7111);
  bkCtx.fillStyle = '#473322';
  bkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    const x = rBk() * 256;
    const y = rBk() * 256;
    bkCtx.fillStyle = rBk() < 0.5 ? 'rgba(34,22,14,0.55)' : 'rgba(104,78,54,0.35)';
    bkCtx.fillRect(x, y, 2 + rBk() * 6, 18 + rBk() * 44);
  }
  const barkMap = finish(bkC, 2, 3, true);

  // 13. Woven clothing fabric
  const [fbC, fbCtx] = makeCanvas(128, 128);
  fbCtx.fillStyle = '#e5e5e5';
  fbCtx.fillRect(0, 0, 128, 128);
  fbCtx.strokeStyle = 'rgba(0,0,0,0.09)';
  for (let p = 0; p < 128; p += 4) {
    fbCtx.beginPath();
    fbCtx.moveTo(p, 0);
    fbCtx.lineTo(p, 128);
    fbCtx.stroke();
    fbCtx.beginPath();
    fbCtx.moveTo(0, p);
    fbCtx.lineTo(128, p);
    fbCtx.stroke();
  }
  const fabricMap = finish(fbC, 4, 4, true);

  // 14. Porous Yellow Bath Sponge
  const [spC, spCtx] = makeCanvas(128, 128);
  const rSp = mulberry(8222);
  spCtx.fillStyle = '#f2cc4b';
  spCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 240; i++) {
    spCtx.fillStyle = rSp() < 0.65 ? 'rgba(176,128,22,0.55)' : 'rgba(255,244,175,0.5)';
    spCtx.beginPath();
    spCtx.arc(rSp() * 128, rSp() * 128, 2 + rSp() * 4.5, 0, Math.PI * 2);
    spCtx.fill();
  }
  const spongeMap = finish(spC, 1, 1, true);

  return {
    curlyWhiteFurMap,
    curlyWhiteFurBump,
    dirtyWhiteFurMap,
    grassMap,
    grassBump,
    asphaltMap,
    asphaltBump,
    sidewalkMap,
    sidewalkBump,
    stuccoWarmMap: stuccoWarm.map,
    stuccoWarmBump: stuccoWarm.bump,
    stuccoOldMap: stuccoOld.map,
    innerWallMap: innerPlaster.map,
    innerWallBump: innerPlaster.bump,
    woodFloorMap,
    woodFloorBump,
    tableWoodMap,
    tableWoodBump,
    rugMap,
    rugBump,
    sofaFabricMap,
    sofaFabricBump,
    tileMap,
    tileBump,
    roofTileMap,
    barkMap,
    fabricMap,
    spongeMap,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
