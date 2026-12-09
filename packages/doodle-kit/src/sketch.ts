import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";

import { SCRAWL, SCRIBBLE_VEIL } from "./color";
import type { DoodleFillStyle, DoodleTheme } from "./theme";

/** Un tracé prêt à être posé dans un SVG. */
export type SketchPath = {
  d: string;
  stroke: string;
  strokeWidth: number;
  fill: string;
  opacity: number;
  dash?: number[];
};

export type SurfaceSpec = {
  width: number;
  height: number;
  radius: number;
  seed: number;
  /** Couleur de remplissage ; `null` pour une forme vide. */
  fill?: string | null;
  /** Force une manière de remplir, sinon celle du thème. */
  fillStyle?: DoodleFillStyle;
  /** Couleur du contour ; `null` pour ne pas en tracer. */
  stroke?: string | null;
  strokeWidth?: number;
  dashed?: boolean;
  shadow?: boolean;
  pressed?: boolean;
};

/** Générateur RoughJS partagé par tous les tracés du kit. */
export const generator = rough.generator();

/** Marge autour de la forme : le trait déborde et l'ombre se décale. */
export const SKETCH_BLEED = 16;

export function roundedRectD(x: number, y: number, width: number, height: number, radius: number): string {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const right = x + width;
  const bottom = y + height;

  if (r === 0) {
    return `M ${x} ${y} L ${right} ${y} L ${right} ${bottom} L ${x} ${bottom} Z`;
  }

  return [
    `M ${x + r} ${y}`,
    `L ${right - r} ${y}`,
    `Q ${right} ${y} ${right} ${y + r}`,
    `L ${right} ${bottom - r}`,
    `Q ${right} ${bottom} ${right - r} ${bottom}`,
    `L ${x + r} ${bottom}`,
    `Q ${x} ${bottom} ${x} ${bottom - r}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    "Z"
  ].join(" ");
}

/**
 * Tous les tracés d'une forme, du fond vers le dessus : ombre, remplissage, contour.
 * Les coordonnées tiennent compte de `SKETCH_BLEED`.
 */
export function surfacePaths(theme: DoodleTheme, spec: SurfaceSpec): SketchPath[] {
  const width = Math.max(1, spec.width);
  const height = Math.max(1, spec.height);
  const origin = SKETCH_BLEED;
  const shape = roundedRectD(origin, origin, width, height, spec.radius);
  const paths: SketchPath[] = [];

  if (spec.shadow && !spec.pressed) {
    paths.push(...shadowPaths(theme, { ...spec, width, height }));
  }

  if (spec.fill) {
    paths.push(...fillPaths(theme, { ...spec, width, height }, spec.fill));
  }

  if (spec.stroke) {
    const strokeWidth = spec.strokeWidth ?? theme.stroke.width;
    const dash = spec.dashed ? [strokeWidth * 3.2, strokeWidth * 2.6] : undefined;
    const options: Options = { bowing: theme.stroke.bowing, preserveVertices: true, stroke: spec.stroke };

    if (theme.stroke.retraced) {
      // Crayon : chaque passage est un tracé à part, plus léger que le précédent. Là où ils se recouvrent, la mine fonce.
      // En pointillés, un seul passage : trois séries de tirets décalées se brouilleraient.
      for (const [index, pass] of (dash ? RETRACE.slice(0, 1) : RETRACE).entries()) {
        const outline = generator.path(shape, {
          ...options,
          disableMultiStroke: true,
          roughness: theme.stroke.roughness * pass.roughness,
          seed: spec.seed + index * 29,
          strokeWidth: strokeWidth * pass.width
        });
        paths.push(...toSketchPaths(outline, pass.opacity, dash));
      }
    } else {
      const outline = generator.path(shape, {
        ...options,
        disableMultiStroke: !theme.stroke.doubled,
        roughness: theme.stroke.roughness,
        seed: spec.seed,
        strokeWidth
      });
      paths.push(...toSketchPaths(outline, 1, dash));
    }
  }

  return paths;
}

/** Les passages successifs d'un crayon qui repasse sur son trait : le premier appuie, les suivants effleurent et s'écartent. */
const RETRACE = [
  { opacity: 0.92, roughness: 0.7, width: 1 },
  { opacity: 0.6, roughness: 1.25, width: 0.8 },
  { opacity: 0.42, roughness: 1.7, width: 0.65 }
];

function shadowPaths(theme: DoodleTheme, spec: SurfaceSpec): SketchPath[] {
  const offset = theme.shadow.offset;
  const origin = SKETCH_BLEED;

  if (theme.shadow.kind === "hard") {
    const shape = roundedRectD(origin + offset, origin + offset, spec.width, spec.height, spec.radius);
    return toSketchPaths(
      generator.path(shape, {
        disableMultiStroke: true,
        fill: theme.colors.shadow,
        fillStyle: "solid",
        roughness: theme.stroke.roughness,
        seed: spec.seed + 3,
        stroke: theme.colors.shadow,
        strokeWidth: theme.stroke.width
      }),
      1
    );
  }

  if (theme.shadow.kind === "hatch") {
    // Quelques coups de crayon sous la forme, comme une ombre portée griffonnée.
    // Sous une forme vide, l'ombre ne remonte presque pas : on la verrait à travers.
    const inside = spec.fill ? Math.max(3, Math.min(spec.height * 0.5, 14) - offset) : 3;
    const band = inside + offset;
    const shape = roundedRectD(origin + 3, origin + spec.height - inside, spec.width - 2, band, Math.min(spec.radius, band / 2));
    return toSketchPaths(
      generator.path(shape, {
        fill: theme.colors.shadow,
        fillStyle: "hachure",
        fillWeight: 0.8,
        hachureAngle: -52,
        hachureGap: 3.2,
        roughness: 1.4,
        seed: spec.seed + 3,
        stroke: "none"
      }),
      0.42
    );
  }

  return [];
}

function fillPaths(theme: DoodleTheme, spec: SurfaceSpec, color: string): SketchPath[] {
  const style = spec.fillStyle ?? theme.fill.style;
  const origin = SKETCH_BLEED;
  const { width, height, radius, seed } = spec;

  if (style === "solid") {
    const shape = roundedRectD(origin + theme.fill.offsetX, origin + theme.fill.offsetY, width, height, radius);
    if (Math.min(width, height) <= 28) {
      // Trop petit pour trembler : le raccord du tracé ferait une encoche visible (curseur d'interrupteur, case).
      return [{ d: shape, fill: color, opacity: 1, stroke: "none", strokeWidth: 0 }];
    }
    return toSketchPaths(
      generator.path(shape, { disableMultiStroke: true, fill: color, fillStyle: "solid", roughness: 0.4, seed, stroke: "none" }),
      1
    );
  }

  if (style === "hachure") {
    // En retrait du contour : les coups de crayon tremblent et ne doivent pas en sortir.
    const inset = Math.min(2.5, width / 6, height / 6);
    const shape = roundedRectD(origin + inset, origin + inset, width - inset * 2, height - inset * 2, Math.max(0, radius - inset));
    const base: Options = {
      fill: color,
      fillStyle: "hachure",
      fillWeight: theme.fill.weight,
      hachureAngle: theme.fill.angle,
      hachureGap: spec.pressed ? theme.fill.gap * 0.62 : theme.fill.gap,
      roughness: 0.9,
      seed,
      stroke: "none"
    };
    const layers = toSketchPaths(generator.path(shape, base), theme.fill.opacity);
    if (spec.pressed) {
      // Appuyé : on repasse dans l'autre sens, le crayon est plus chargé.
      layers.push(
        ...toSketchPaths(
          generator.path(shape, { ...base, hachureAngle: theme.fill.angle + 74, hachureGap: theme.fill.gap * 1.5, seed: seed + 11 }),
          theme.fill.opacity * 0.7
        )
      );
    }
    return layers;
  }

  if (style === "wash") {
    // Trois lavis superposés aux bords irréguliers : là où ils se recouvrent, le pigment fonce.
    const layers: SketchPath[] = [];
    const count = spec.pressed ? 4 : 3;
    for (let index = 0; index < count; index += 1) {
      const grow = index === 0 ? 2.5 : index === 1 ? 0.5 : -1.5;
      const shape = roundedRectD(origin - grow, origin - grow + index * 0.6, width + grow * 2, height + grow * 2, radius + grow);
      layers.push(
        ...toSketchPaths(
          generator.path(shape, {
            bowing: 2.2,
            disableMultiStroke: true,
            fill: color,
            fillStyle: "solid",
            roughness: 2 + index * 0.5,
            seed: seed + index * 17,
            stroke: "none"
          }),
          theme.fill.opacity
        )
      );
    }
    return layers;
  }

  if (style === "scrawl") {
    return scrawlPaths(theme, spec, color);
  }

  if (style === "scribble") {
    // Crayon de couleur : un voile frotté du plat de la mine, puis le va-et-vient serré de la pointe.
    // Le va-et-vient reste en retrait : il tremble, et ses pointes ne doivent pas percer le contour.
    const veil = roundedRectD(origin + 1, origin + 1, width - 2, height - 2, Math.max(0, radius - 1));
    const inset = Math.min(3.5, Math.min(width, height) * 0.12);
    const inner = roundedRectD(origin + inset, origin + inset, width - inset * 2, height - inset * 2, Math.max(0, radius - inset));
    const gap = spec.pressed ? theme.fill.gap * 0.62 : theme.fill.gap;
    // Chaque forme est coloriée à part : la main ne retrouve jamais tout à fait le même angle.
    const angle = theme.fill.angle + ((seed % 9) - 4) * 2;
    // Une grande surface se colorie d'une main plus légère qu'un bouton : le texte posé dessus reste lisible.
    const pressure = spec.pressed || Math.min(width, height) < 64 ? 1 : 0.74;
    const stroke: Options = {
      disableMultiStrokeFill: true,
      fill: color,
      fillStyle: "zigzag",
      fillWeight: theme.fill.weight,
      hachureAngle: angle,
      hachureGap: gap,
      // Sous 1 : à partir de 1, RoughJS saute parfois des lignes d'un pas entier et ses traits sortent de la forme.
      roughness: 0.95,
      seed: seed + 5,
      stroke: "none"
    };
    const layers = [
      ...toSketchPaths(
        generator.path(veil, { disableMultiStroke: true, fill: color, fillStyle: "solid", roughness: 0.8, seed, stroke: "none" }),
        theme.fill.opacity * (spec.pressed ? SCRIBBLE_VEIL.pressed : SCRIBBLE_VEIL.rest)
      ),
      ...toSketchPaths(generator.path(inner, stroke), theme.fill.opacity * pressure),
      // La main tourne un peu en revenant : un second passage plus lâche, qui fonce par endroits.
      // Traits simples et non en va-et-vient : à ce pas, les pointes du va-et-vient sortiraient de la forme.
      ...toSketchPaths(
        generator.path(inner, { ...stroke, fillStyle: "hachure", fillWeight: theme.fill.weight * 0.85, hachureAngle: angle + 13, hachureGap: gap * 2.6, seed: seed + 17 }),
        theme.fill.opacity * 0.5 * pressure
      )
    ];
    if (spec.pressed) {
      // Appuyé : on croise, la couleur est saturée.
      layers.push(
        ...toSketchPaths(
          generator.path(inner, { ...stroke, fillStyle: "hachure", hachureAngle: angle + 68, hachureGap: theme.fill.gap * 1.3, seed: seed + 31 }),
          theme.fill.opacity * 0.7
        )
      );
    }
    return layers;
  }

  // Craie : un voile frotté, puis des traits de craie par-dessus, en retrait pour ne pas sortir du contour.
  const shape = roundedRectD(origin + 1, origin + 1, width - 2, height - 2, Math.max(0, radius - 1));
  const inset = Math.min(3, width / 6, height / 6);
  const inner = roundedRectD(origin + inset, origin + inset, width - inset * 2, height - inset * 2, Math.max(0, radius - inset));
  return [
    ...toSketchPaths(
      generator.path(shape, { disableMultiStroke: true, fill: color, fillStyle: "solid", roughness: 0.9, seed, stroke: "none" }),
      spec.pressed ? 1 : theme.fill.opacity
    ),
    ...toSketchPaths(
      generator.path(inner, {
        fill: color,
        fillStyle: "hachure",
        fillWeight: theme.fill.weight,
        hachureAngle: theme.fill.angle,
        hachureGap: theme.fill.gap,
        roughness: 1,
        seed: seed + 5,
        stroke: "none"
      }),
      0.9
    )
  ];
}

/**
 * Gribouillis libre : un trait de crayon qui va et vient en penchant, sans contour pour le retenir.
 * Le texte du bouton s'écrit par-dessus. Pour qu'on y voie une main et pas une règle, elle s'y reprend
 * à plusieurs fois : chaque reprise a son penché, son appui et son rythme, et elles se chevauchent.
 */
function scrawlPaths(theme: DoodleTheme, spec: SurfaceSpec, color: string): SketchPath[] {
  const { width, height, seed } = spec;
  const random = randomFrom(seed + 101);
  const between = (min: number, max: number) => min + random() * (max - min);
  const weight = theme.fill.weight * SCRAWL.weight;
  // Une forme à peu près carrée (bouton d'icône, compteur) se gribouille en pastille : ronde, serrée, sans filer sur les côtés.
  const round = Math.max(0, Math.min(1, (1.8 - width / height) / 0.6));
  // Sur une petite forme, les traits se resserrent : quatre zigzags épars ne feraient pas une tache de couleur.
  const step = Math.min(theme.fill.gap * (spec.pressed ? SCRAWL.pressedStep : SCRAWL.step), Math.max(2.6, width / (8 + 3 * round)));

  const bursts = width < 64 ? 1 : width < 180 ? 2 : 3;
  const cuts = [0];
  for (let index = 1; index < bursts; index += 1) {
    cuts.push(width * (index / bursts + between(-0.08, 0.08)));
  }
  cuts.push(width);
  const overlap = Math.min(14, width * 0.09);

  const layers: SketchPath[] = [];
  for (let index = 0; index < bursts; index += 1) {
    layers.push(
      ...scrawlPass({
        color,
        enters: index === 0 && round < 0.5,
        from: index === 0 ? 0 : cuts[index] - overlap * between(0.5, 1.2),
        height,
        lean: between(0.7, 1.2),
        leaves: index === bursts - 1 && round < 0.5,
        opacity: theme.fill.opacity * between(0.8, 1),
        round,
        seed: seed + index * 13,
        step: step * between(0.86, 1.2),
        to: index === bursts - 1 ? width : cuts[index + 1] + overlap * between(0.3, 1),
        weight: weight * between(0.9, 1.1),
        width
      })
    );
  }
  // Un passage de plus, lâche et léger, qui ne va pas jusqu'aux bords : la couleur fonce là où il recroise les autres.
  layers.push(
    ...scrawlPass({
      color,
      enters: false,
      from: width * between(0.02, 0.12),
      height,
      lean: between(0.3, 0.62),
      leaves: false,
      opacity: theme.fill.opacity * 0.5,
      round,
      seed: seed + 17,
      step: step * between(1.9, 2.4),
      to: width * between(0.86, 0.98),
      weight: weight * 0.8,
      width
    })
  );
  if (spec.pressed) {
    // Appuyé : on repasse en penchant de l'autre côté.
    layers.push(
      ...scrawlPass({ color, enters: false, from: 0, height, lean: -0.7, leaves: false, opacity: theme.fill.opacity * 0.6, round, seed: seed + 31, step: step * 1.5, to: width, weight, width })
    );
  }
  return layers;
}

type ScrawlPass = {
  color: string;
  /** Le crayon se pose ici, un peu avant la forme. */
  enters: boolean;
  from: number;
  height: number;
  lean: number;
  /** Le crayon se lève ici, en filant un peu après la forme. */
  leaves: boolean;
  opacity: number;
  /** De 0 (bande, pour un bouton large) à 1 (pastille, pour une forme carrée) : les traits raccourcissent vers les côtés. */
  round: number;
  seed: number;
  step: number;
  to: number;
  weight: number;
  width: number;
};

function scrawlPass({ color, enters, from, height, lean, leaves, opacity, round, seed, step, to, weight, width }: ScrawlPass): SketchPath[] {
  const random = randomFrom(seed);
  const between = (min: number, max: number) => min + random() * (max - min);
  const bound = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
  const origin = SKETCH_BLEED;
  const top = origin;
  const bottom = origin + height;
  // Le haut de chaque trait part vers la droite : le gribouillis penche comme une écriture.
  // Sur une forme étroite il penche moins, sinon il ne resterait qu'une gerbe couchée au milieu.
  const slant = Math.min(height * 0.36, 14, width * 0.16) * lean;
  // De combien un trait peut s'arrêter avant le bord ou le dépasser.
  const reach = Math.min(5, Math.max(1.2, height * 0.1)) * (1 - round * 0.4);
  // Le penché, même quand il tourne, se loge dans la largeur de la forme : deux boutons voisins ne se gribouillent pas dessus.
  const half = Math.abs(slant) * 0.72;
  const start = origin + Math.max(0, from) + half;
  const end = Math.max(start + 1, origin + Math.min(width, to) - half);
  const count = Math.max(2, Math.round((end - start) / step));

  // Le rythme : la main accélère et ralentit, les traits se serrent puis s'écartent, et parfois elle revient sur ses pas.
  const stops = [0];
  let pace = 1;
  for (let index = 1; index <= count; index += 1) {
    pace = bound(pace + between(-0.42, 0.42), 0.5, 1.75);
    stops.push(stops[index - 1] + (index > 1 && random() < 0.1 ? -pace * 0.4 : pace));
  }
  const scale = (end - start) / Math.max(...stops);

  // Le poignet pivote : le penché tourne d'un bout à l'autre, et la ligne monte ou descend un peu.
  const fan = between(-0.32, 0.32);
  const tilt = between(-reach, reach) * 0.6;
  let high = 0;
  let low = 0;

  const points: [number, number][] = [];
  points.push(enters ? [origin - between(1.5, 3), bottom - height * between(0.3, 0.5)] : [start - half * 0.5, bottom - height * between(0.35, 0.6)]);
  for (let index = 0; index <= count; index += 1) {
    const along = (index / count - 0.5) * 2;
    const x = start + stops[index] * scale;
    const lift = slant * (1 + fan * along + between(-0.12, 0.12));
    // Les premiers et derniers traits sont plus courts : la main prend son élan, puis s'arrête.
    const edge = Math.min(index, count - index);
    const shy = (edge === 0 ? height * 0.2 : edge === 1 ? height * 0.08 : 0) * (1 - round);
    // En pastille, les traits suivent un rond : longs au milieu, courts sur les côtés.
    const curve = round * height * 0.5 * (1 - Math.sqrt(1 - (along * 0.82) ** 2));
    // La hauteur dérive d'un trait au suivant au lieu de sauter au hasard, et un trait sur dix s'arrête court.
    high = bound(high * 0.55 + between(-reach, reach * 0.85), -reach * 1.5, reach * 1.5);
    low = bound(low * 0.55 + between(-reach, reach * 0.85), -reach * 1.5, reach * 1.5);
    const short = edge > 1 && random() < 0.1 ? height * between(0.16, 0.32) : 0;
    const shortAtTop = random() < 0.5;
    const drift = tilt * along;
    points.push([x - lift / 2, bottom - curve - shy * between(0.4, 1) + bound(low + drift, -height, reach * 1.8) - (shortAtTop ? 0 : short)]);
    points.push([x + lift / 2, top + curve + shy * between(0.4, 1) - bound(high - drift, -height, reach * 1.8) + (shortAtTop ? short : 0)]);
  }
  points.push(leaves ? [origin + width + between(1.5, 3), top + height * between(0.3, 0.5)] : [end + half * 0.5, top + height * between(0.35, 0.6)]);

  const limit = SKETCH_BLEED - weight / 2 - 1.5;
  const bounded = points.map(([x, y]): [number, number] => [bound(x, origin - limit, origin + width + limit), bound(y, origin - limit, origin + height + limit)]);

  return toSketchPaths(generator.curve(bounded, { disableMultiStroke: true, roughness: 0.5, seed, stroke: color, strokeWidth: weight }), opacity);
}

/** Tirage reproductible : la même graine redonne le même gribouillis. */
function randomFrom(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export type UnderlineSpec = { width: number; seed: number; color: string };

/** Hauteur réservée au souligné, selon la manière du thème. */
export function underlineHeight(theme: DoodleTheme): number {
  return theme.underline === "brush" ? 14 : theme.underline === "double" ? 12 : 10;
}

export function underlinePaths(theme: DoodleTheme, spec: UnderlineSpec): SketchPath[] {
  const { width, seed, color } = spec;
  const left = SKETCH_BLEED;
  const right = SKETCH_BLEED + width;
  const middle = SKETCH_BLEED + underlineHeight(theme) / 2;

  if (theme.underline === "wave") {
    // Le souligné au stylo rouge, tracé à main levée sans règle.
    const points: [number, number][] = [];
    const step = 9;
    for (let x = left, index = 0; x <= right; x += step, index += 1) {
      points.push([x, middle + (index % 2 === 0 ? -1.6 : 1.6)]);
    }
    return toSketchPaths(generator.curve(points, { disableMultiStroke: true, roughness: 0.5, seed, stroke: color, strokeWidth: 1.8 }), 1);
  }

  if (theme.underline === "squiggle") {
    const points: [number, number][] = [
      [left, middle + 1],
      [left + width * 0.22, middle + 3],
      [left + width * 0.45, middle - 1],
      [left + width * 0.68, middle + 3],
      [right, middle - 2]
    ];
    return toSketchPaths(generator.curve(points, { disableMultiStroke: true, roughness: 0.4, seed, stroke: color, strokeWidth: 4.5 }), 1);
  }

  if (theme.underline === "brush") {
    return [
      ...toSketchPaths(generator.line(left + 2, middle, right - 2, middle - 1, { disableMultiStroke: true, roughness: 1.6, seed, stroke: color, strokeWidth: 9 }), 0.4),
      ...toSketchPaths(generator.line(left + 8, middle + 1, right - 10, middle + 1, { disableMultiStroke: true, roughness: 2, seed: seed + 7, stroke: color, strokeWidth: 6 }), 0.3)
    ];
  }

  if (theme.underline === "scratch") {
    // Trois coups de crayon, aller, retour, aller : aucun ne s'arrête au même endroit.
    return [
      ...toSketchPaths(generator.line(left, middle - 1.2, right - 3, middle - 2.4, { disableMultiStroke: true, roughness: 1, seed, stroke: color, strokeWidth: 2 }), 0.92),
      ...toSketchPaths(generator.line(right, middle + 0.4, left + 5, middle + 1.2, { disableMultiStroke: true, roughness: 1.2, seed: seed + 9, stroke: color, strokeWidth: 1.7 }), 0.68),
      ...toSketchPaths(generator.line(left + 9, middle + 3.2, left + width * 0.74, middle + 2.6, { disableMultiStroke: true, roughness: 1.3, seed: seed + 17, stroke: color, strokeWidth: 1.4 }), 0.5)
    ];
  }

  return [
    ...toSketchPaths(generator.line(left, middle - 2.5, right, middle - 4, { roughness: 1.2, seed, stroke: color, strokeWidth: 2 }), 1),
    ...toSketchPaths(generator.line(left + 4, middle + 3, left + width * 0.86, middle + 1.5, { roughness: 1.2, seed: seed + 9, stroke: color, strokeWidth: 1.6 }), 0.9)
  ];
}

/** Coche qui dépasse volontairement de sa case. */
export function checkPaths(theme: DoodleTheme, size: number, seed: number, color: string): SketchPath[] {
  const origin = SKETCH_BLEED;
  const points: [number, number][] = [
    [origin + size * 0.16, origin + size * 0.52],
    [origin + size * 0.42, origin + size * 0.82],
    [origin + size * 1.12, origin - size * 0.14]
  ];
  return toSketchPaths(
    generator.linearPath(points, {
      disableMultiStroke: !theme.stroke.doubled,
      roughness: theme.stroke.roughness * 0.8,
      seed,
      stroke: color,
      strokeWidth: theme.stroke.bold + 0.4
    }),
    1
  );
}

/** Boucle tracée d'un seul geste autour d'un élément choisi. */
export function loopPaths(theme: DoodleTheme, width: number, height: number, seed: number, color: string): SketchPath[] {
  const origin = SKETCH_BLEED;
  return toSketchPaths(
    generator.ellipse(origin + width / 2, origin + height / 2, width + 6, height + 4, {
      disableMultiStroke: false,
      roughness: 1.1,
      seed,
      stroke: color,
      strokeWidth: theme.stroke.width + 0.3
    }),
    1
  );
}

export function linePaths(theme: DoodleTheme, x1: number, y1: number, x2: number, y2: number, seed: number, color: string, strokeWidth?: number): SketchPath[] {
  return toSketchPaths(
    generator.line(x1, y1, x2, y2, {
      disableMultiStroke: !theme.stroke.doubled,
      roughness: theme.stroke.roughness,
      seed,
      stroke: color,
      strokeWidth: strokeWidth ?? theme.stroke.width
    }),
    1
  );
}

export type RulingPaths = { light: string; strong: string; margin: string };

/** Pas d'une ligne de cahier, en points. Quatre interlignes font un carreau Seyès. */
export const RULE_STEP = 8;

/**
 * Les lignes du papier, chacune en un seul tracé.
 * `seyes` : interlignes fins, lignes fortes tous les quatre, verticales et marge rouge.
 * `lined` : seulement les lignes fortes.
 */
export function rulingPaths(kind: "seyes" | "lined", width: number, height: number, marginX: number): RulingPaths {
  const cell = RULE_STEP * 4;
  const light: string[] = [];
  const strong: string[] = [];

  for (let y = cell, row = 4; y < height; y += kind === "seyes" ? RULE_STEP : cell, row += kind === "seyes" ? 1 : 4) {
    (row % 4 === 0 ? strong : light).push(`M 0 ${y} H ${width}`);
  }

  if (kind === "seyes") {
    for (let x = marginX + cell; x < width; x += cell) {
      strong.push(`M ${x} 0 V ${height}`);
    }
  }

  return {
    light: light.join(" "),
    margin: kind === "seyes" ? `M ${marginX} 0 V ${height}` : "",
    strong: strong.join(" ")
  };
}

/** Graine stable tirée d'un texte : deux boutons différents n'ont pas le même tremblé. */
export function seedFrom(text: string, salt = 0): number {
  let hash = 2166136261 ^ salt;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100000 + 1;
}

export function toSketchPaths(drawable: Drawable, opacity: number, dash?: number[]): SketchPath[] {
  return generator.toPaths(drawable).map((path) => ({
    d: compact(path.d),
    dash: path.stroke && path.stroke !== "none" && (!path.fill || path.fill === "none") ? dash : undefined,
    fill: path.fill ?? "none",
    opacity,
    stroke: path.stroke ?? "none",
    strokeWidth: path.strokeWidth ?? 0
  }));
}

/** Un dixième de point suffit : les tracés envoyés au SVG sont trois fois plus courts. */
function compact(d: string): string {
  return d.replace(/-?\d+\.\d+(e-?\d+)?/g, (value) => String(Math.round(Number(value) * 10) / 10));
}
