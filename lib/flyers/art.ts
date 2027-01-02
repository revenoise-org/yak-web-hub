import type { Ctx } from "./draw";

/** Dibujos para promociones sin foto. Cada uno se para en (0, 0), mide unos 640 de alto y se mueve solo con `t`. */
type Draw = (c: Ctx, t: number, /** Letra de los títulos. */ font: string) => void;
const TAU = Math.PI * 2;
const fill = (c: Ctx, color: string, path: (c: Ctx) => void) => { c.fillStyle = color; c.beginPath(); path(c); c.fill(); };
const disc = (c: Ctx, color: string, x: number, y: number, r: number, ry = r, turn = 0) => fill(c, color, () => c.ellipse(x, y, r, ry, turn, 0, TAU));
const box = (c: Ctx, color: string, x: number, y: number, w: number, h: number, r: number | number[]) => fill(c, color, () => c.roundRect(x, y, w, h, r));
const within = (c: Ctx, path: () => void, inside: () => void) => { c.save(); c.beginPath(); path(); c.clip(); inside(); c.restore(); };
const line = (c: Ctx, color: string, width: number, path: () => void) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); path(); c.stroke(); };

const LIME = ["#5f9a3f", "#f3f8d6", "#a8d058"], ORANGE = ["#e8862e", "#fff0d2", "#f9b04b"];
function citrus(c: Ctx, x: number, y: number, r: number, turn: number, [skin, pith, flesh] = LIME) {
  c.save(); c.translate(x, y); c.rotate(turn);
  disc(c, skin, 0, 0, r); disc(c, pith, 0, 0, r * 0.87);
  for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); fill(c, flesh, () => { c.moveTo(0, -r * 0.1); c.lineTo(r * 0.25, -r * 0.66); c.quadraticCurveTo(0, -r * 0.86, -r * 0.25, -r * 0.66); c.closePath(); }); c.restore(); }
  c.restore();
}
function steam(c: Ctx, t: number, y: number, xs: number[]) {
  xs.forEach((x, i) => {
    const k = (t * 0.45 + i * 0.37) % 1, top = y - 40 - k * 90;
    c.save(); c.globalAlpha *= Math.sin(k * Math.PI) * 0.75;
    line(c, "#ffffff", 15, () => { c.moveTo(x, top); c.bezierCurveTo(x - 34, top - 36, x + 34, top - 72, x, top - 112); }); c.restore();
  });
}

const ice = (c: Ctx, t: number, at: [number, number, number][]) => at.forEach(([x, y, a], i) => { c.save(); c.translate(x, y + Math.sin(t * 1.8 + i * 2) * 6); c.rotate(a + Math.sin(t + i) * 0.06); box(c, "#ffffffa8", -36, -36, 72, 72, 15); box(c, "#ffffff90", -25, -25, 25, 25, 8); c.restore(); });
const leaf = (c: Ctx, x: number, y: number, a: number, size = 1, color = "#5f9a3f", vein = "#a8d058") => { c.save(); c.translate(x, y); c.rotate(a); c.scale(size, size); fill(c, color, () => { c.moveTo(-60, 0); c.quadraticCurveTo(0, -56, 64, 0); c.quadraticCurveTo(0, 56, -60, 0); }); line(c, vein, 6, () => { c.moveTo(-44, 0); c.lineTo(44, 0); }); c.restore(); };
const stem = (c: Ctx, top: number) => { disc(c, "#d5e8ec", 0, -12, 122, 20); disc(c, "#ffffff", 0, -18, 108, 13); box(c, "#e6f2f4", -10, top, 20, -top - 14, 8); box(c, "#ffffff", -10, top, 7, -top - 14, 4); };
/** Vaso alto: líquido de dos tonos, con lo que lleve adentro. */
function tumbler(c: Ctx, t: number, light: string, deep: string, inside: () => void) {
  const shape = () => { c.moveTo(-150, -500); c.lineTo(150, -500); c.lineTo(118, -26); c.quadraticCurveTo(114, 0, 88, 0); c.lineTo(-88, 0); c.quadraticCurveTo(-114, 0, -118, -26); c.closePath(); };
  fill(c, "#e6f2f4", shape);
  within(c, shape, () => { const w = Math.sin(t * 1.6) * 5; fill(c, light, () => { c.moveTo(-160, -440 + w); c.quadraticCurveTo(0, -430 - w, 160, -440 - w); c.lineTo(160, -26); c.lineTo(-160, -26); }); fill(c, deep, () => { c.moveTo(60, -26); c.lineTo(80, -438); c.lineTo(160, -438); c.lineTo(160, -26); }); inside(); });
  line(c, "#ffffffb8", 13, () => { c.moveTo(-118, -400); c.lineTo(-96, -90); }); box(c, "#ffffff", -158, -512, 316, 18, 9);
}

const margarita: Draw = (c, t) => {
  const bowl = () => { c.moveTo(-235, -560); c.bezierCurveTo(-232, -445, -140, -405, -98, -385); c.bezierCurveTo(-92, -285, -50, -232, 0, -226); c.bezierCurveTo(50, -232, 92, -285, 98, -385); c.bezierCurveTo(140, -405, 232, -445, 235, -560); c.closePath(); };
  line(c, "#f07d5e", 20, () => { c.moveTo(-40, -330); c.lineTo(-128, -690); c.lineTo(-196, -712); });
  disc(c, "#d5e8ec", 0, -12, 132, 20); disc(c, "#ffffff", 0, -18, 118, 13); box(c, "#e6f2f4", -11, -236, 22, 222, 8); box(c, "#ffffff", -11, -236, 8, 216, 4);
  fill(c, "#e6f2f4", bowl);
  within(c, bowl, () => {
    const wave = Math.sin(t * 1.6) * 6;
    fill(c, "#b6d957", () => { c.moveTo(-260, -512 + wave); c.quadraticCurveTo(0, -500 - wave, 260, -512 - wave); c.lineTo(260, -200); c.lineTo(-260, -200); });
    fill(c, "#9cc53f", () => { c.moveTo(20, -200); c.bezierCurveTo(90, -300, 120, -420, 260, -520); c.lineTo(260, -200); });
    [[-112, -478, 0.3], [-20, -462, -0.25], [78, -482, 0.5]].forEach(([x, y, a], i) => { c.save(); c.translate(x, y + Math.sin(t * 1.8 + i * 2) * 7); c.rotate(a + Math.sin(t + i) * 0.06); box(c, "#ffffffb0", -38, -38, 76, 76, 16); box(c, "#ffffff90", -26, -26, 26, 26, 8); c.restore(); });
  });
  line(c, "#ffffffc0", 13, () => { c.moveTo(-204, -520); c.bezierCurveTo(-196, -462, -158, -438, -132, -424); });
  box(c, "#ffffff", -248, -580, 496, 30, 15);
  for (let i = 0; i < 24; i++) disc(c, i % 2 ? "#ffffff" : "#dcebef", -236 + i * 20.5, -582 + ((i * 7) % 5), 9);
  citrus(c, 178, -596, 100, 0.2 + Math.sin(t * 0.9) * 0.05);
};

const beer: Draw = (c, t) => {
  line(c, "#dcebef", 46, () => { c.moveTo(150, -430); c.bezierCurveTo(300, -450, 300, -130, 150, -150); });
  box(c, "#e9f4f6", -178, -540, 356, 540, [34, 34, 48, 48]);
  within(c, () => c.roundRect(-152, -520, 304, 490, [20, 20, 34, 34]), () => {
    c.fillStyle = "#f5b83d"; c.fillRect(-160, -520, 320, 500); c.fillStyle = "#e39c25"; c.fillRect(60, -520, 100, 500);
    for (const x of [-96, -10, 76]) box(c, "#ffffff45", x, -400, 26, 330, 13);
    for (let i = 0; i < 12; i++) { const k = (t * 0.28 + i * 0.137) % 1; c.save(); c.globalAlpha *= Math.min(1, (1 - k) * 4); disc(c, "#fff3cf", -130 + ((i * 67) % 262) + Math.sin(t * 2 + i) * 4, -50 - k * 360, 6 + (i % 3) * 3); c.restore(); }
  });
  const puff = (x: number, y: number, r: number, i: number) => disc(c, "#ffffff", x, y + Math.sin(t * 1.3 + i) * 4, r);
  box(c, "#ffffff", -186, -545, 372, 90, 40); [[-140, -560, 62], [-60, -592, 76], [36, -586, 80], [126, -560, 64]].forEach(([x, y, r], i) => puff(x, y, r, i));
  box(c, "#ffffff", -176, -500, 62, 130, 31); box(c, "#ffffff", 70, -500, 48, 84, 24);
  disc(c, "#eaf2f4", 62, -560, 22); disc(c, "#eaf2f4", -72, -540, 15);
};

const burger: Draw = (c, t) => {
  // Cada capa respira un poco, como si acabara de caer.
  const lift = (n: number) => Math.max(0, Math.sin(t * 1.5)) * n * 3;
  disc(c, "#3d2c5e22", 0, 4, 280, 22);
  box(c, "#c97a37", -252, -104, 504, 104, [22, 22, 66, 66]); box(c, "#e39a50", -252, -104, 504, 62, [22, 22, 40, 40]);
  c.save(); c.translate(0, -lift(1)); box(c, "#5d3024", -268, -196, 536, 100, 46); box(c, "#7b4331", -268, -196, 536, 52, [46, 46, 20, 20]); c.restore();
  c.save(); c.translate(0, -lift(2)); fill(c, "#ffc545", () => { c.moveTo(-262, -214); c.lineTo(262, -214); c.lineTo(206, -182); c.lineTo(150, -128); c.lineTo(84, -182); c.lineTo(-60, -182); c.lineTo(-130, -112); c.lineTo(-198, -182); c.closePath(); }); c.restore();
  c.save(); c.translate(0, -lift(3)); box(c, "#d94a38", -240, -252, 224, 44, 22); box(c, "#e8604a", 6, -252, 236, 44, 22); c.restore();
  c.save(); c.translate(0, -lift(4)); fill(c, "#7fb54a", () => { c.moveTo(-282, -270); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-247 + i * 70.5, i % 2 ? -214 : -238, -211.5 + i * 70.5, -266); c.lineTo(282, -300); c.lineTo(-282, -300); }); box(c, "#98cb5c", -286, -312, 572, 46, 23); c.restore();
  c.save(); c.translate(0, -lift(5));
  const bun = () => { c.moveTo(-256, -302); c.bezierCurveTo(-262, -500, -140, -560, 0, -560); c.bezierCurveTo(140, -560, 262, -500, 256, -302); c.quadraticCurveTo(0, -284, -256, -302); c.closePath(); };
  fill(c, "#e39a50", bun); within(c, bun, () => { disc(c, "#f0b46c", -50, -500, 250, 150, -0.1); disc(c, "#f7c988", -96, -500, 110, 48, -0.35); });
  [[-150, -420, 0.5], [-70, -480, -0.3], [20, -440, 0.2], [96, -500, -0.5], [150, -420, 0.4], [-20, -528, 0.1], [-206, -366, -0.2], [70, -384, 0.6], [206, -366, 0.2]].forEach(([x, y, a]) => disc(c, "#fff1d0", x, y, 15, 9, a));
  c.restore();
};

const pizza: Draw = (c, t) => {
  c.save(); c.translate(0, -18); c.rotate(0.13 + Math.sin(t * 1.1) * 0.015);
  const slice = () => { c.moveTo(-246, -520); c.lineTo(246, -520); c.quadraticCurveTo(130, -250, 14, -8); c.quadraticCurveTo(0, 8, -14, -8); c.quadraticCurveTo(-130, -250, -246, -520); c.closePath(); };
  c.save(); c.translate(14, 10); fill(c, "#b96a2e", slice); c.restore();
  fill(c, "#ffcb52", slice);
  const drip = Math.sin(t * 1.2) * 8;
  box(c, "#ffcb52", -150, -330, 44, 118 + drip, 22); box(c, "#ffcb52", 84, -250, 40, 92 - drip, 20);
  within(c, slice, () => {
    disc(c, "#ffdc82", -60, -450, 130, 60, 0.2); disc(c, "#ffdc82", 40, -230, 70, 46, -0.4);
    ([[-112, -424, 64], [96, -412, 68], [-6, -296, 62], [28, -142, 44], [226, -500, 50]] as const).forEach(([x, y, r]) => { disc(c, "#b93a2b", x, y + 5, r); disc(c, "#dc5440", x, y, r * 0.92); disc(c, "#ee7a62", x - r * 0.25, y - r * 0.3, r * 0.26, r * 0.16, -0.5); });
  });
  ([[-8, -430, 0.5], [-76, -268, -0.7], [70, -300, 0.9]] as const).forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); fill(c, "#5f9a3f", () => { c.moveTo(-36, 0); c.quadraticCurveTo(0, -32, 38, 0); c.quadraticCurveTo(0, 32, -36, 0); }); line(c, "#a8d058", 4, () => { c.moveTo(-26, 0); c.lineTo(26, 0); }); c.restore(); });
  box(c, "#c97a37", -284, -612, 568, 112, 56); box(c, "#e39a50", -284, -616, 568, 84, 42); box(c, "#f3bd78", -236, -604, 210, 24, 12); box(c, "#f3bd78", 10, -604, 70, 24, 12);
  c.restore();
  steam(c, t, -610, [-120, 20, 150]);
};

const tacos: Draw = (c, t) => {
  const taco = (x: number, s: number, turn: number) => {
    c.save(); c.translate(x, 0); c.scale(s, s); c.rotate(turn);
    const half = (color: string, y: number, r: number) => fill(c, color, () => { c.arc(0, y, r, Math.PI, 0); c.quadraticCurveTo(r, y + 40, r - 50, y + 40); c.lineTo(-r + 50, y + 40); c.quadraticCurveTo(-r, y + 40, -r, y); });
    half("#d99132", -52, 236);
    for (let i = 0; i < 11; i++) { const a = Math.PI + ((i + 0.5) / 11) * Math.PI, r = 236; disc(c, ["#7fb54a", "#e2543f", "#7b4331", "#98cb5c", "#fff3df"][i % 5], Math.cos(a) * r, -42 + Math.sin(a) * r, 42, 34, a); }
    half("#f6c04f", -40, 226); disc(c, "#ffd67c", -70, -150, 92, 44, -0.6);
    [[60, -170], [110, -96], [-10, -84], [-130, -66], [30, -224]].forEach(([dx, dy]) => disc(c, "#dc9a35", dx, dy, 11, 8));
    c.restore();
  };
  disc(c, "#3d2c5e22", 0, 6, 320, 24);
  taco(96, 0.96, 0.05 + Math.sin(t * 1.2) * 0.012); taco(-86, 1.16, -0.03 + Math.sin(t * 1.2 + 1) * 0.012);
  citrus(c, 236, -66, 74, Math.sin(t * 0.8) * 0.06);
  steam(c, t, -322, [-150, -40, 110]);
};

const coffee: Draw = (c, t) => {
  disc(c, "#c9dfe3", 0, -14, 300, 34); disc(c, "#ffffff", 0, -30, 300, 34); disc(c, "#dcebef", 0, -32, 190, 18);
  line(c, "#eaf4f6", 44, () => { c.moveTo(190, -300); c.bezierCurveTo(330, -320, 300, -110, 160, -130); });
  const cup = () => { c.moveTo(-220, -360); c.lineTo(220, -360); c.bezierCurveTo(220, -140, 150, -40, 90, -40); c.lineTo(-90, -40); c.bezierCurveTo(-150, -40, -220, -140, -220, -360); c.closePath(); };
  fill(c, "#ffffff", cup); within(c, cup, () => { fill(c, "#e1eff2", () => { c.moveTo(70, -20); c.bezierCurveTo(140, -130, 150, -260, 150, -380); c.lineTo(260, -380); c.lineTo(260, -20); }); box(c, "#f07d5e", -260, -236, 520, 40, 0); });
  disc(c, "#eaf4f6", 0, -360, 220, 44); disc(c, "#6b3d2a", 0, -354, 196, 34);
  // Corazón de espuma.
  fill(c, "#f4dcb8", () => { c.moveTo(0, -330); c.bezierCurveTo(-120, -352, -70, -386, 0, -364); c.bezierCurveTo(70, -386, 120, -352, 0, -330); });
  steam(c, t, -390, [-90, 0, 90]);
};

const mojito: Draw = (c, t) => {
  line(c, "#f07d5e", 18, () => { c.moveTo(20, -200); c.lineTo(84, -640); });
  tumbler(c, t, "#d9eeb0", "#c3e08c", () => { ice(c, t, [[-66, -380, 0.3], [40, -350, -0.3], [-20, -230, 0.5], [66, -190, 0.1]]); leaf(c, -60, -130, 0.7, 0.9); leaf(c, 30, -90, -0.4, 0.9); leaf(c, 70, -280, 1.1, 0.7); citrus(c, -70, -290, 52, 0.4); });
  leaf(c, -70, -560, -1, 1.15); leaf(c, 0, -590, -1.7, 1.2); leaf(c, -96, -520, -0.2, 0.9); citrus(c, 128, -510, 78, Math.sin(t * 0.9) * 0.06);
};
const wine: Draw = (c, t) => {
  stem(c, -250);
  const bowl = () => { c.moveTo(-136, -620); c.bezierCurveTo(-210, -420, -150, -240, 0, -236); c.bezierCurveTo(150, -240, 210, -420, 136, -620); c.closePath(); };
  fill(c, "#e6f2f4", bowl);
  within(c, bowl, () => { const w = Math.sin(t * 1.5) * 8; fill(c, "#8f2a45", () => { c.moveTo(-200, -430 + w); c.quadraticCurveTo(0, -418 - w, 200, -430 - w); c.lineTo(200, -200); c.lineTo(-200, -200); }); fill(c, "#74203a", () => { c.moveTo(40, -200); c.bezierCurveTo(110, -260, 130, -340, 120, -440); c.lineTo(200, -440); c.lineTo(200, -200); }); disc(c, "#a83a57", 0, -428, 172, 16); });
  line(c, "#ffffffc0", 13, () => { c.moveTo(-132, -560); c.bezierCurveTo(-162, -460, -150, -360, -112, -312); });
};
const shot: Draw = (c, t) => {
  const one = (x: number, s: number, p: number) => {
    c.save(); c.translate(x, 0); c.scale(s, s);
    const shape = () => { c.moveTo(-122, -330); c.lineTo(122, -330); c.lineTo(88, -14); c.quadraticCurveTo(86, 0, 70, 0); c.lineTo(-70, 0); c.quadraticCurveTo(-86, 0, -88, -14); c.closePath(); };
    fill(c, "#e6f2f4", shape); within(c, shape, () => { const w = Math.sin(t * 1.8 + p) * 5; fill(c, "#f2b544", () => { c.moveTo(-130, -268 + w); c.lineTo(130, -268 - w); c.lineTo(130, -56); c.lineTo(-130, -56); }); fill(c, "#dd9a2b", () => { c.moveTo(40, -56); c.lineTo(58, -268); c.lineTo(130, -268); c.lineTo(130, -56); }); });
    line(c, "#ffffffc0", 12, () => { c.moveTo(-92, -262); c.lineTo(-72, -84); }); box(c, "#ffffff", -130, -346, 260, 24, 12); for (let i = 0; i < 13; i++) disc(c, i % 2 ? "#ffffff" : "#dcebef", -122 + i * 20.3, -346 + ((i * 5) % 4), 9);
    c.restore();
  };
  one(112, 1.05, 2); one(-96, 1.36, 0); citrus(c, 14, -470, 88, -0.2 + Math.sin(t * 0.9) * 0.05);
};
const juice: Draw = (c, t) => {
  line(c, "#74b4b6", 18, () => { c.moveTo(-10, -200); c.lineTo(-70, -640); c.lineTo(-136, -660); });
  tumbler(c, t, "#fbb23c", "#ee962a", () => { ice(c, t, [[-60, -378, 0.2], [50, -350, -0.4], [-10, -240, 0.5]]); disc(c, "#ffd27a", -50, -150, 12); disc(c, "#ffd27a", 30, -110, 9); });
  citrus(c, 120, -520, 104, 0.2 + Math.sin(t * 0.9) * 0.05, ORANGE); leaf(c, -96, -540, -0.9, 0.8);
};
const coconut: Draw = (c, t) => {
  line(c, "#f07d5e", 20, () => { c.moveTo(20, -360); c.lineTo(104, -640); c.lineTo(170, -656); });
  const shell = () => { c.moveTo(-232, -376); c.bezierCurveTo(-262, -140, -130, 0, 0, 0); c.bezierCurveTo(130, 0, 262, -140, 232, -376); c.closePath(); };
  fill(c, "#7a4a30", shell); within(c, shell, () => { fill(c, "#623a25", () => { c.moveTo(60, 20); c.bezierCurveTo(170, -90, 190, -240, 170, -400); c.lineTo(280, -400); c.lineTo(280, 20); }); [[-150, -230], [-90, -120], [-30, -250], [40, -110], [110, -230], [-10, -40]].forEach(([x, y], i) => line(c, "#98643f", 8, () => { c.moveTo(x, y); c.lineTo(x + 26, y + (i % 2 ? 14 : -12)); })); });
  disc(c, "#8c583a", 0, -376, 234, 62); disc(c, "#ffffff", 0, -378, 212, 52); disc(c, "#dff0ef", 0, -370 + Math.sin(t * 1.5) * 3, 168, 36);
  c.save(); c.translate(-96, -378); c.rotate(-0.34 + Math.sin(t) * 0.03); line(c, "#c97a37", 9, () => { c.moveTo(0, 0); c.lineTo(0, -230); });
  for (let i = 0; i < 6; i++) fill(c, i % 2 ? "#ffffff" : "#f07d5e", () => { c.moveTo(0, -268); c.lineTo(-138 + i * 46, -176); c.quadraticCurveTo(-115 + i * 46, -158, -92 + i * 46, -176); c.closePath(); }); c.restore();
};
const fries: Draw = (c, t) => {
  [[-150, -0.2, 470], [-104, -0.12, 560], [-58, -0.07, 500], [-14, 0.02, 600], [34, 0.05, 520], [80, 0.1, 580], [126, 0.17, 480], [-126, -0.03, 430], [58, -0.05, 450], [150, 0.24, 410]].forEach(([x, a, h], i) => { c.save(); c.translate(x, -120); c.rotate(a + Math.sin(t * 1.3 + i) * 0.008); box(c, i % 3 ? "#ffcd57" : "#f5b83d", -24, -h + 110, 48, h, 8); box(c, "#ffe08c", -24, -h + 110, 15, h, 8); c.restore(); });
  const pack = () => { c.moveTo(-206, -326); c.quadraticCurveTo(0, -214, 206, -326); c.lineTo(160, -18); c.quadraticCurveTo(156, 0, 138, 0); c.lineTo(-138, 0); c.quadraticCurveTo(-156, 0, -160, -18); c.closePath(); };
  fill(c, "#e8604a", pack); within(c, pack, () => { for (let i = -2; i < 3; i++) box(c, "#ffffff30", i * 84 - 20, -340, 40, 360, 0); fill(c, "#c9472f", () => { c.moveTo(110, 10); c.lineTo(146, -330); c.lineTo(230, -330); c.lineTo(190, 10); }); });
};
const wings: Draw = (c, t) => {
  const leg = (x: number, y: number, a: number, s: number) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); line(c, "#fff3df", 34, () => { c.moveTo(0, 40); c.lineTo(0, 190); }); disc(c, "#fff3df", -17, 200, 25); disc(c, "#fff3df", 17, 200, 25); fill(c, "#b9562a", () => { c.moveTo(-26, 92); c.bezierCurveTo(-170, 20, -140, -200, 0, -200); c.bezierCurveTo(140, -200, 170, 20, 26, 92); c.closePath(); }); fill(c, "#d77438", () => { c.moveTo(-22, 70); c.bezierCurveTo(-142, 10, -116, -180, -8, -180); c.bezierCurveTo(70, -176, 96, 0, -22, 70); }); disc(c, "#f0a05e", -50, -96, 24, 52, 0.25); c.restore(); };
  leg(-136, -350, -0.5, 1.05); leg(150, -350, 0.5, 1.05); leg(6, -400, 0.02, 1.15);
  const bowl = () => { c.moveTo(-286, -226); c.lineTo(286, -226); c.bezierCurveTo(270, -60, 180, 0, 110, 0); c.lineTo(-110, 0); c.bezierCurveTo(-180, 0, -270, -60, -286, -226); c.closePath(); };
  fill(c, "#ffffff", bowl); within(c, bowl, () => { fill(c, "#dcebef", () => { c.moveTo(90, 10); c.bezierCurveTo(190, -50, 220, -140, 216, -240); c.lineTo(300, -240); c.lineTo(300, 10); }); box(c, "#74b4b6", -300, -170, 600, 30, 0); }); box(c, "#eaf4f6", -298, -244, 596, 32, 16);
  steam(c, t, -590, [-90, 80]);
};
const salad: Draw = (c, t) => {
  const sway = Math.sin(t * 1.2) * 0.03;
  [[-210, -330, -2.3, "#7fb54a"], [-130, -400, -2, "#5f9a3f"], [-30, -430, -1.6, "#98cb5c"], [80, -420, -1.3, "#7fb54a"], [170, -380, -0.9, "#5f9a3f"], [226, -310, -0.6, "#98cb5c"], [-90, -340, -1.9, "#98cb5c"], [60, -340, -1.1, "#5f9a3f"]].forEach(([x, y, a, color], i) => leaf(c, x as number, y as number, (a as number) + sway * (i % 2 ? 1 : -1), 1.7, color as string, "#d4ecae"));
  ([[-130, -320, 54], [60, -360, 58], [176, -296, 46]] as const).forEach(([x, y, r]) => { disc(c, "#dc4f3a", x, y, r); disc(c, "#f0806a", x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.2, -0.6); });
  ([[-36, -312, 0.2], [112, -290, -0.3]] as const).forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); box(c, "#fff8e6", -34, -34, 68, 62, 10); box(c, "#f0e2bd", -34, 10, 68, 18, 6); c.restore(); });
  const bowl = () => { c.moveTo(-290, -276); c.lineTo(290, -276); c.bezierCurveTo(280, -80, 170, 0, 90, 0); c.lineTo(-90, 0); c.bezierCurveTo(-170, 0, -280, -80, -290, -276); c.closePath(); };
  fill(c, "#c98a4b", bowl); within(c, bowl, () => { fill(c, "#ad7239", () => { c.moveTo(70, 10); c.bezierCurveTo(190, -60, 220, -170, 214, -290); c.lineTo(300, -290); c.lineTo(300, 10); }); line(c, "#dba468", 9, () => { c.moveTo(-250, -200); c.quadraticCurveTo(-60, -170, 130, -200); }); }); box(c, "#dca367", -300, -294, 600, 34, 17);
};
const breakfast: Draw = (c, t) => {
  disc(c, "#3d2c5e22", 8, -272, 292); disc(c, "#ffffff", 0, -290, 290); disc(c, "#e4f0f3", 0, -290, 234); disc(c, "#f7fbfc", 0, -294, 224);
  const egg = (x: number, y: number, s: number, p: number) => { c.save(); c.translate(x, y); c.scale(s, s); fill(c, "#ffffff", () => { c.moveTo(-104, 10); c.bezierCurveTo(-130, -80, -40, -116, 10, -92); c.bezierCurveTo(80, -128, 134, -40, 104, 20); c.bezierCurveTo(112, 92, 20, 108, -20, 84); c.bezierCurveTo(-80, 104, -118, 62, -104, 10); }); disc(c, "#f5a62c", 0, 2, 46 + Math.sin(t * 2 + p)); disc(c, "#ffc85c", -6, -6, 36); disc(c, "#ffffffc0", -16, -18, 11, 7, -0.6); c.restore(); };
  disc(c, "#dfe9ea", -72, -350, 112, 92); egg(-76, -362, 1, 0); egg(64, -426, 0.86, 2);
  for (const [y, a] of [[-232, 0.1], [-176, 0.03]]) { c.save(); c.translate(-34, y); c.rotate(a); line(c, "#b9432f", 46, () => { c.moveTo(-130, 0); c.bezierCurveTo(-80, -40, -40, 40, 10, 0); c.bezierCurveTo(50, -36, 90, 30, 130, 0); }); line(c, "#f2a58c", 12, () => { c.moveTo(-130, 0); c.bezierCurveTo(-80, -40, -40, 40, 10, 0); c.bezierCurveTo(50, -36, 90, 30, 130, 0); }); c.restore(); }
  c.save(); c.translate(146, -272); c.rotate(0.5); disc(c, "#4f7f35", 0, 0, 64, 92); disc(c, "#dbe98f", 0, 0, 53, 80); disc(c, "#7a4a30", 0, 22, 27); c.restore();
};
const seafood: Draw = (c, t) => {
  disc(c, "#c9dfe3", 0, -22, 320, 46); disc(c, "#ffffff", 0, -40, 320, 46); disc(c, "#e4f0f3", 0, -44, 240, 28);
  c.save(); c.translate(0, -250); c.rotate(-0.14 + Math.sin(t * 1.4) * 0.03);
  const flap = Math.sin(t * 2.4) * 14; fill(c, "#e8704f", () => { c.moveTo(170, 0); c.quadraticCurveTo(250, -120 + flap, 320, -130 + flap); c.quadraticCurveTo(280, 0, 320, 130 + flap); c.quadraticCurveTo(250, 110, 170, 0); }); fill(c, "#e8704f", () => { c.moveTo(-70, -120); c.quadraticCurveTo(10, -226, 120, -190); c.lineTo(110, -84); }); fill(c, "#e8704f", () => { c.moveTo(0, 110); c.quadraticCurveTo(40, 190, 110, 172); c.lineTo(90, 80); });
  const body = () => { c.moveTo(-286, 10); c.bezierCurveTo(-200, -170, 60, -190, 214, 0); c.bezierCurveTo(60, 176, -200, 170, -286, 10); c.closePath(); };
  fill(c, "#f58d6c", body); within(c, body, () => { disc(c, "#ffe3cc", -60, 130, 260, 92); for (let i = 0; i < 9; i++) line(c, "#ffffff70", 8, () => c.arc(-50 + (i % 3) * 84, -66 + Math.floor(i / 3) * 62, 32, -1.1, 1.1)); });
  line(c, "#d9603f", 9, () => c.arc(-222, 4, 100, -0.8, 0.8)); disc(c, "#ffffff", -206, -24, 27); disc(c, "#3d2c5e", -210, -24, 15); disc(c, "#ffffff", -215, -30, 5); c.restore();
  citrus(c, -210, -84, 72, 0.3); leaf(c, 210, -84, -0.3, 1.2);
};
const dessert: Draw = (c, t) => {
  const cone = () => { c.moveTo(-142, -300); c.lineTo(142, -300); c.lineTo(14, -8); c.quadraticCurveTo(0, 10, -14, -8); c.closePath(); };
  fill(c, "#e3a354", cone); within(c, cone, () => { for (let i = -6; i < 8; i++) { line(c, "#c7843a", 8, () => { c.moveTo(i * 50, -310); c.lineTo(i * 50 + 160, 10); }); line(c, "#c7843a", 8, () => { c.moveTo(i * 50, -310); c.lineTo(i * 50 - 160, 10); }); } });
  const scoop = (x: number, y: number, r: number, color: string, light: string) => { disc(c, color, x, y, r); for (let i = 0; i < 5; i++) disc(c, color, x - r * 0.84 + i * r * 0.42, y + r * 0.62, r * 0.27); disc(c, light, x - r * 0.34, y - r * 0.36, r * 0.34, r * 0.22, -0.6); };
  scoop(-74, -360, 112, "#f3a0a6", "#fbd0d2"); scoop(78, -360, 112, "#8ccbc2", "#c6e8e2"); scoop(0, -494 + Math.sin(t * 1.4) * 3, 116, "#fff1d0", "#ffffff");
  disc(c, "#c93a3a", 22, -624, 36); disc(c, "#ef7b72", 10, -636, 10, 7, -0.6); line(c, "#5f9a3f", 8, () => { c.moveTo(24, -656); c.quadraticCurveTo(36, -700, 76, -712); });
  [[-60, -520, "#f07d5e"], [-10, -560, "#74b4b6"], [56, -520, "#a8d058"], [14, -486, "#f07d5e"], [-50, -460, "#74b4b6"]].forEach(([x, y, color], i) => { c.save(); c.translate(x as number, y as number); c.rotate(i * 1.1); box(c, color as string, -16, -5, 32, 10, 5); c.restore(); });
};
const cheers: Draw = (c, t) => {
  const clink = Math.max(0, Math.sin(t * 2.2)) ** 6 * 0.03;
  const flute = (x: number, a: number, p: number) => { c.save(); c.translate(x, 0); c.rotate(a); stem(c, -210); const shape = () => { c.moveTo(-82, -590); c.bezierCurveTo(-112, -400, -96, -230, 0, -200); c.bezierCurveTo(96, -230, 112, -400, 82, -590); c.closePath(); }; fill(c, "#e6f2f4", shape); within(c, shape, () => { fill(c, "#f7c95c", () => { c.moveTo(-130, -490 - a * 200); c.lineTo(130, -490 + a * 200); c.lineTo(130, -180); c.lineTo(-130, -180); }); fill(c, "#e9b03f", () => { c.moveTo(24, -180); c.lineTo(56, -500); c.lineTo(130, -500); c.lineTo(130, -180); }); for (let i = 0; i < 8; i++) { const k = (t * 0.35 + i * 0.19 + p) % 1; disc(c, "#fff6d8", -50 + ((i * 37) % 100), -226 - k * 240, 6 + (i % 2) * 3); } }); line(c, "#ffffffc0", 11, () => { c.moveTo(-72, -540); c.bezierCurveTo(-84, -430, -78, -340, -56, -284); }); c.restore(); };
  flute(-160, 0.17 + clink, 0); flute(160, -0.17 - clink, 0.4);
  [[-0.9, 92], [-0.3, 116], [0.3, 116], [0.9, 92]].forEach(([a, r], i) => { const k = 0.8 + 0.2 * Math.sin(t * 3 + i); c.save(); c.translate(0, -590); c.rotate(a); line(c, "#f07d5e", 13, () => { c.moveTo(0, -44); c.lineTo(0, -r * k); }); c.restore(); });
};
const tag = (c: Ctx, t: number, font: string, text: string, size: number, color: string, shade: string) => {
  c.save(); c.translate(0, -610); c.rotate(Math.sin(t * 1.5) * 0.06); line(c, "#3d2c5e", 10, () => { c.moveTo(0, 62); c.bezierCurveTo(-60, -10, -30, -60, 20, -54); });
  const shape = () => { c.moveTo(-70, 20); c.quadraticCurveTo(0, -24, 70, 20); c.lineTo(200, 140); c.quadraticCurveTo(222, 162, 222, 194); c.lineTo(222, 552); c.quadraticCurveTo(222, 600, 174, 600); c.lineTo(-174, 600); c.quadraticCurveTo(-222, 600, -222, 552); c.lineTo(-222, 194); c.quadraticCurveTo(-222, 162, -200, 140); c.closePath(); };
  c.save(); c.translate(12, 12); fill(c, shade, shape); c.restore(); fill(c, color, shape); line(c, "#ffffff80", 7, () => c.roundRect(-188, 210, 376, 354, 30)); disc(c, "#3d2c5e", 0, 76, 30); disc(c, "#ffffff", 0, 76, 17);
  c.font = `800 ${size}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffffff"; c.fillText(text, 0, 394); c.restore();
};
const deal: Draw = (c, t, font) => tag(c, t, font, "2x1", 196, "#e8604a", "#b8402c");
const discount: Draw = (c, t, font) => tag(c, t, font, "%", 300, "#4f979b", "#35777b");
const music: Draw = (c, t) => {
  c.save(); c.translate(-20, -270); disc(c, "#3d2c5e22", 10, 16, 262); disc(c, "#2b1f45", 0, 0, 262); c.rotate(t * 0.8); for (const r of [228, 196, 164, 132]) line(c, "#4a3a6d", 5, () => c.arc(0, 0, r, 0, TAU)); fill(c, "#ffffff22", () => { c.moveTo(0, 0); c.arc(0, 0, 252, -0.5, 0.1); }); fill(c, "#ffffff22", () => { c.moveTo(0, 0); c.arc(0, 0, 252, 2.64, 3.24); }); disc(c, "#f07d5e", 0, 0, 96); disc(c, "#f9b39d", -30, -34, 20, 12, -0.6); disc(c, "#feddaa", 0, 0, 20); c.restore();
  const note = (x: number, y: number, s: number, p: number) => { c.save(); c.translate(x, y + Math.sin(t * 2 + p) * 14); c.scale(s, s); c.rotate(0.1); disc(c, "#3d2c5e", -40, 0, 34, 26, -0.4); disc(c, "#3d2c5e", 62, -18, 34, 26, -0.4); line(c, "#3d2c5e", 15, () => { c.moveTo(-12, -6); c.lineTo(-12, -130); c.lineTo(90, -150); c.lineTo(90, -24); }); line(c, "#3d2c5e", 30, () => { c.moveTo(-6, -124); c.lineTo(84, -142); }); c.restore(); };
  note(216, -430, 1, 0); note(-226, -540, 0.72, 2);
};
const bonfire: Draw = (c, t) => {
  const flame = (w: number, h: number, color: string, p: number) => { const a = Math.sin(t * 5 + p) * 16, b = Math.sin(t * 7 + p * 2) * 18; fill(c, color, () => { c.moveTo(-w, -90); c.bezierCurveTo(-w * 1.3, -h * 0.45, -w * 0.3 + a, -h * 0.55, a, -h + b); c.bezierCurveTo(w * 0.35 + a, -h * 0.7, w * 1.35, -h * 0.5, w, -90); c.quadraticCurveTo(0, -20, -w, -90); }); };
  flame(186, 610, "#e8604a", 0); flame(140, 470, "#f58a3c", 1); flame(94, 340, "#fdbf45", 2); flame(50, 220, "#fff0b8", 3);
  const log = (a: number) => { c.save(); c.translate(0, -62); c.rotate(a); box(c, "#6b3d2a", -270, -38, 540, 76, 38); box(c, "#87523a", -270, -38, 500, 34, 17); disc(c, "#e3b27c", 236, 0, 32, 36); disc(c, "#b97f4b", 236, 0, 15, 18); c.restore(); };
  log(0.16); log(-0.16);
  for (let i = 0; i < 7; i++) { const k = (t * 0.4 + i * 0.143) % 1; c.save(); c.globalAlpha *= 1 - k; disc(c, "#fdbf45", -120 + ((i * 83) % 250) + Math.sin(t * 2 + i) * 18, -330 - k * 330, 9); c.restore(); }
};
const cake: Draw = (c, t) => {
  disc(c, "#c9dfe3", 0, -14, 310, 34); disc(c, "#ffffff", 0, -30, 310, 34);
  const layer = (w: number, y: number, h: number, color: string, shade: string) => { box(c, color, -w, y - h, w * 2, h, 26); within(c, () => c.roundRect(-w, y - h, w * 2, h, 26), () => { c.fillStyle = shade; c.fillRect(w * 0.55, y - h, w, h); }); };
  layer(240, -34, 200, "#f3a0a6", "#e3868f"); layer(166, -222, 160, "#fff1d0", "#f3dcae");
  const ic = (w: number, y: number, color: string, n: number) => { box(c, color, -w - 6, y, w * 2 + 12, 46, 23); for (let i = 0; i < n; i++) box(c, color, -w + 4 + (i * (w * 2 - 8)) / n, y + 10, (w * 2 - 8) / n - 8, 58 + ((i * 29) % 46), 24); };
  ic(240, -250, "#ffffff", 8); ic(166, -400, "#8ccbc2", 6);
  for (let i = 0; i < 9; i++) disc(c, ["#f07d5e", "#74b4b6", "#feddaa"][i % 3], -200 + i * 50, -74 - (i % 2) * 24, 11);
  [-90, 0, 90].forEach((x, i) => { box(c, i % 2 ? "#74b4b6" : "#f07d5e", x - 12, -510, 24, 114, 8); box(c, "#ffffff90", x - 12, -470, 24, 15, 0); const w = Math.sin(t * 6 + i * 2) * 5; fill(c, "#fdbf45", () => { c.moveTo(x + w, -592); c.bezierCurveTo(x + 32, -548, x + 22, -518, x, -516); c.bezierCurveTo(x - 22, -518, x - 32, -548, x + w, -592); }); disc(c, "#fff6d8", x, -536, 8, 13); });
};
const star: Draw = (c, t) => {
  c.save(); c.translate(0, -296); c.rotate(Math.sin(t * 1.3) * 0.07); const grow = 1 + Math.sin(t * 2) * 0.02; c.scale(grow, grow); c.lineJoin = "round";
  const shape = (r: number) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, k = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); };
  line(c, "#e09a2b", 62, () => shape(262)); fill(c, "#e09a2b", () => shape(262)); line(c, "#fdbf45", 40, () => shape(258)); fill(c, "#fdbf45", () => shape(258));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - Math.PI / 2, b = a + TAU / 10; fill(c, "#ffd98a", () => { c.moveTo(0, 0); c.lineTo(Math.cos(a) * 262, Math.sin(a) * 262); c.lineTo(Math.cos(b) * 131, Math.sin(b) * 131); }); } c.restore();
};

export const ART = { margarita, mojito, beer, wine, shot, coffee, juice, coconut, burger, pizza, tacos, fries, wings, salad, breakfast, seafood, dessert, cheers, deal, discount, music, bonfire, cake, star } satisfies Record<string, Draw>;
export type ArtId = keyof typeof ART;
export const ART_IDS = Object.keys(ART) as ArtId[];
export const isArt = (v: unknown): v is ArtId => typeof v === "string" && Object.hasOwn(ART, v);

/** Con qué palabras se reconoce cada dibujo, en español y en inglés. */
const WORDS: [ArtId, RegExp][] = [
  ["margarita", /margarita/], ["mojito", /mojito|\bgin\b|coctel|cocktail|spritz/], ["beer", /cerveza|chela|beer|michelada/], ["wine", /vino|wine|sangria/], ["shot", /shot|mezcal|tequila|caballito/], ["coffee", /cafe|coffee|latte|capuchin/], ["juice", /jugo|juice|smoothie|licuado|agua fresca/], ["coconut", /\bcoco\b|coconut|pina colada/],
  ["burger", /burger|hamburgues/], ["pizza", /pizza/], ["tacos", /taco|quesadilla|burrito/], ["fries", /papas|fries/], ["wings", /alitas|wings|pollo|chicken/], ["salad", /ensalada|salad|bowl|vegan/], ["breakfast", /desayuno|breakfast|brunch|huevo|chilaquil/], ["seafood", /marisco|seafood|ceviche|pescado|fish|camaron/], ["dessert", /postre|dessert|helado|ice cream|brownie/],
  ["cheers", /brindis|cheers|ladies|champan|champagne/], ["music", /karaoke|musica|music|\bdj\b/], ["bonfire", /fogata|bonfire|parrill|bbq|asado/], ["cake", /cumple|birthday|pastel|cake/],
];
/** El dibujo que va con una promo, por su nombre o, si no dice nada, por su detalle: uno o dos. Si nada coincide, un brindis. */
export function artFor(...texts: string[]): ArtId[] {
  for (const text of texts) {
    const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), hits = WORDS.filter(([, r]) => r.test(plain)).map(([id]) => id);
    if (hits.length) return hits.slice(0, 2);
  }
  return [texts.some((t) => /\b[2-4] ?x ?[1-3]\b/i.test(t)) ? "deal" : texts.some((t) => /\d ?%/.test(t)) ? "discount" : "cheers"];
}
