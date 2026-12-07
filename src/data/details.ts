/* Everything the product page says besides the name and the price */

type Model = { height: string; wears: string };

const MODELS = {
  f1: { height: "174 cm / 5′8″", wears: "S" },
  f1w: { height: "174 cm / 5′8″", wears: "28" },
  f2: { height: "177 cm / 5′9″", wears: "S" },
  m1: { height: "185 cm / 6′1″", wears: "M" },
  m1w: { height: "185 cm / 6′1″", wears: "32" },
  m2: { height: "189 cm / 6′2″", wears: "L" },
  m2w: { height: "189 cm / 6′2″", wears: "34" },
} satisfies Record<string, Model>;

type Detail = { points: string[]; model?: keyof typeof MODELS; care: keyof typeof CARE; pairs: string[]; fitNote?: string };

const CARE = {
  shell: [
    ["Wash", "30 °C, zips closed"],
    ["Dry", "Hang, then 10 minutes on low to wake the coating"],
    ["Avoid", "Fabric softener"],
  ],
  cotton: [
    ["Wash", "30 °C, inside out"],
    ["Dry", "Flat or on a line"],
    ["Iron", "Around the print, never over it"],
  ],
  nylon: [
    ["Wash", "30 °C, straps clipped together"],
    ["Dry", "On a line"],
    ["Avoid", "Bleach and the tumble dryer"],
  ],
  knit: [
    ["Wash", "By hand or on the wool cycle"],
    ["Dry", "Flat"],
    ["Loose threads", "Trim them, do not pull"],
  ],
  spot: [
    ["Clean", "With a damp cloth"],
    ["Dry", "Away from direct heat"],
    ["Avoid", "The washing machine"],
  ],
} as const;

export const DETAILS: Record<string, Detail> = {
  "shard-tee": { points: ["Reflective split mark across the back", "Boxy body, sleeves to the elbow", "Diagonal seam from shoulder to hem"], model: "f2", care: "cotton", pairs: ["harness-cargo", "split-cap", "utility-vest"] },
  "panel-longsleeve": { points: ["Bone flatlock seams over chest and arms", "Close fit that stretches both ways", "Lime hanger loop at the back of the neck"], model: "m1", care: "cotton", pairs: ["tech-short", "harness-cargo", "block-sling"], fitNote: "Close fit. Between two sizes, take the larger." },
  "mesh-layer-tee": { points: ["Open mesh body, solid stepped yoke", "Drawcord with a lime ring at the hem", "Wear over a top or on its own"], model: "f2", care: "nylon", pairs: ["curve-track", "thermal-top", "block-sling"] },
  "block-tee": { points: ["Acid washed, so no two match", "Raw edge on sleeves", "Nothing printed, inside or out"], model: "m2", care: "cotton", pairs: ["apron-trouser", "split-cap", "liner-jacket"] },
  "seam-hoodie": { points: ["Twelve panels, edges locked in bone overlock", "Angled chest zip", "Deep hood that holds its shape"], model: "m2", care: "cotton", pairs: ["curve-track", "split-cap", "block-tee"], fitNote: "Cropped and wide. Take your usual size." },
  "funnel-zip-hoodie": { points: ["Diagonal zip up to the nose", "Hood folds into the collar", "Bonded fleece, no lining needed"], model: "f1", care: "cotton", pairs: ["curve-track", "short-beanie", "shard-tee"] },
  "offset-sweat": { points: ["Split hem, one side longer", "Loopback cotton, soft inside", "Sleeves cut long to stack"], model: "m1", care: "cotton", pairs: ["tech-short", "harness-cargo", "split-cap"] },
  "split-shell": { points: ["Storm cape and taped two-way zip", "Oversized bellows pocket in front", "Reflective marks on the sleeve and the back", "Buckled vent that opens the back"], model: "f1", care: "shell", pairs: ["harness-cargo", "block-sling", "thermal-top"], fitNote: "Cut to fit a hoodie under it. Size down to wear it over a tee." },
  "storm-parka": { points: ["Knee length with a belted waist", "Zip vents open up to the belt", "Quilted lining, lime inside the hood", "Four bellows pockets"], model: "f1", care: "shell", pairs: ["thermal-top", "apron-trouser", "short-beanie"] },
  "utility-vest": { points: ["Four bellows pockets, one at full width", "Mesh back with a rail and a D-ring", "Two buckles on each side to set the width"], model: "m2", care: "nylon", pairs: ["panel-longsleeve", "harness-cargo", "split-cap"] },
  "liner-jacket": { points: ["Quilted on the diagonal", "Snap front with a lime inner edge", "Snaps into the Split Shell"], model: "f2", care: "nylon", pairs: ["split-shell", "curve-track", "block-tee"] },
  "harness-cargo": { points: ["Apron panel on the right leg", "Box pocket with a zip and a bellows", "Strap from hip to calf, clips off", "Elastic cuff with a drawcord"], model: "m1w", care: "nylon", pairs: ["split-shell", "block-sling", "shard-tee"], fitNote: "Sized by the waist in inches. The belt takes it in by one size." },
  "curve-track": { points: ["Legs cut on a bend", "Bone piping along the outer seam", "Zip at the ankle"], model: "f1w", care: "nylon", pairs: ["seam-hoodie", "split-cap", "mesh-layer-tee"], fitNote: "Sized by the waist in inches, with an elastic waistband." },
  "apron-trouser": { points: ["Two front panels that cross over", "Side buckle at the waist", "Wide leg, pleats at the front"], model: "m2w", care: "nylon", pairs: ["thermal-top", "storm-parka", "block-tee"], fitNote: "Sized by the waist in inches. The apron buckles over it." },
  "tech-short": { points: ["Zip vents on both thighs", "Clip belt included", "One cargo pocket, below the knee in length"], model: "m1w", care: "nylon", pairs: ["panel-longsleeve", "offset-sweat", "block-sling"], fitNote: "Sized by the waist in inches." },
  "thermal-top": { points: ["White overlock mapped over the muscles", "Funnel neck and thumb holes", "Brushed inside"], model: "f2", care: "cotton", pairs: ["storm-parka", "apron-trouser", "split-shell"], fitNote: "Second skin. Between two sizes, take the larger." },
  "ladder-knit": { points: ["Ladders in rows, front and back", "One row picked up in lime", "Frayed collar and hem"], model: "f1", care: "knit", pairs: ["apron-trouser", "short-beanie", "curve-track"] },
  "block-sling": { points: ["Opens one-handed on a lime cord", "Metal-core buckle, strap adjusts to 120 cm", "Holds a phone, a wallet and a paperback"], care: "spot", pairs: ["split-shell", "harness-cargo", "split-cap"] },
  "split-cap": { points: ["Brim cut in two", "Five panels of ripstop", "Clip closure, 55 to 61 cm"], care: "spot", pairs: ["seam-hoodie", "block-tee", "utility-vest"] },
  "short-beanie": { points: ["Deep rib, cuff turned once", "One size, stretches to 62 cm", "Lime bar tack on the cuff"], care: "knit", pairs: ["storm-parka", "funnel-zip-hoodie", "ladder-knit"] },
};

export const detailOf = (slug: string) => {
  const d = DETAILS[slug];
  return { ...d, care: CARE[d.care], model: d.model && MODELS[d.model] };
};

/* ── Size charts, centimetres, the piece lying flat ── */

export type Chart = { columns: string[]; rows: { size: string; values: number[] }[]; how: string };

const tops = (chest: number, length: number, sleeve: number): Chart => ({
  columns: ["Chest", "Length", "Sleeve"],
  rows: ["XS", "S", "M", "L", "XL"].map((size, i) => ({ size, values: [chest + i * 3, length + i * 2, sleeve + i * 1.5] })),
  how: "Chest is measured from armpit to armpit, sleeve from the shoulder seam, the piece lying flat.",
});

export const CHARTS: Record<string, Chart> = {
  tees: tops(52, 68, 24),
  hoodies: tops(56, 63, 58),
  outerwear: tops(58, 74, 61),
  layers: tops(42, 62, 60),
  bottoms: {
    columns: ["Waist", "Hip", "Inseam"],
    rows: ["28", "30", "32", "34", "36"].map((size, i) => ({ size, values: [36 + i * 2.5, 50 + i * 2.5, 76 + i] })),
    how: "Waist and hip are half of the way round, the piece lying flat.",
  },
};
