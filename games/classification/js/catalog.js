/* ============================================================
   catalog.js — Classification game image catalog

   One entry per background image. The three quiz answers are
   derived directly from the Subaru Gallery metadata the user
   supplied (the instrument that took each image):

     band        → Q1  "Optical" vs "Infrared"
                    HSC / Suprime-Cam / FOCAS      = optical
                    HiCIAO / IRCS / MOIRCS / AO188 = infrared
     type        → Q2  object type (galaxy, exoplanet, …)
     instrument  → Q3  instrument label (correct answer)

   Q2 and Q3 are two-choice: the engine shows the correct value
   plus ONE random wrong value pulled from the pools below, so
   adding categories here needs no engine change.

   img: path to the background photo. Every picture lives in the
   shared /assets/star-pic/<group>/<id>.jpg library so it is
   reachable from any page and grouped by object family. The group
   is derived from each entry's `type` (see CL_TYPE_GROUP below), so
   adding an entry needs no path — just drop <id>.jpg in the matching
   group folder. Missing files degrade gracefully — the round is
   skipped.
   ============================================================ */

// Canonical labels (also the pools for random wrong answers)
const CL_BANDS = ['Optical', 'Infrared'];

const CL_TYPES = {
  galaxy:     'Galaxy',            // generic — field/survey images & mixed pairs
  // TODO: interactivng
  galaxyE:    'Elliptical Galaxy',
  galaxyS:    'Spiral Galaxy',
  galaxyIrr:  'Irregular Galaxy',
  exoplanet:  'Exoplanet',
  comet:      'Comet',
  nebula:     'Star-forming region',   // HII regions, young stars being born
  pnebula:    'Planetary Nebula',      // a Sun-like star's gently blown-off shell
  snr:        'Supernova remnant',     // wreckage of a giant star that exploded
  cluster:    'Star Cluster',
  planet:     'Planet',
  star:       'Star',
  disk:       'Protoplanetary Disk',
};

// Galaxy-family keys, used by the engine to avoid contradictory
// answer pairs (e.g. the generic "Galaxy" opposite "Spiral Galaxy").
const CL_GALAXY_SUBTYPES = ['galaxyE', 'galaxyS', 'galaxyIrr'];
const CL_GALAXY_KEYS = ['galaxy', ...CL_GALAXY_SUBTYPES];

const CL_INSTRUMENTS = {
  hsc:          'HSC',
  'hiciao+ao188':'HiCIAO + AO188',
  hiciao:       'HiCIAO',
  'ircs+ao188': 'IRCS + AO188',
  'ircs+ao36':  'IRCS + AO36',
  ircs:         'IRCS',
  moircs:       'MOIRCS',
  focas:        'FOCAS',
};

/* Each item:
   id         unique slug (also the image filename stem)
   name       shown on the result/award screen
   img        path to the background image
   band       'Optical' | 'Infrared'        (Q1 answer)
   type       key of CL_TYPES               (Q2 answer)
   instr      key of CL_INSTRUMENTS         (Q3 answer)
   url        Subaru Gallery / result page (credit + "learn more")
*/
const CL_CATALOG = [
  // ── HSC galaxies (optical) ──────────────────────────────
  // Galaxy type keys: galaxyS (spiral), galaxyE (elliptical/lenticular),
  // galaxyIrr (irregular/dwarf). Generic 'galaxy' is kept for survey
  // fields and mixed-type interacting pairs that have no single answer.
  { id:'ngc7783',      name:'Interacting Galaxies Arp 323 (NGC 7783)', band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'ngc7332-7339', name:'Edge-on Galaxy Pair NGC 7332 & NGC 7339', band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'ngc4996',      name:'Lenticular Galaxy NGC 4996',              band:'Optical',  type:'galaxyE',   instr:'hsc' },
  { id:'m77',          name:'Active Galaxy M77',                       band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc3504-3512', name:'Galaxy Pair NGC 3504 & NGC 3512',         band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc4045',      name:'Spiral Galaxy NGC 4045',                  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'m82',          name:'Starburst Galaxy M82',                    band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'ngc7458',      name:'Elliptical Galaxy NGC 7458',              band:'Optical',  type:'galaxyE',   instr:'hsc' },
  { id:'ngc941',       name:'Intermediate Spiral Galaxy NGC 941',      band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc4273',      name:'Barred Spiral Galaxy NGC 4274 & Others',  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ic1010',       name:'Barred Spiral Galaxy IC 1010',            band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc5301',      name:'Spiral Galaxy NGC 5301',                  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc5211',      name:'Spiral Galaxy NGC 5211',                  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc7537-7541', name:'Spiral Galaxy NGC 7537 & NGC 7541',       band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc958',       name:'Spiral Galaxy NGC 958',                   band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc748',       name:'Spiral Galaxy NGC 748',                   band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc4030',      name:'Spiral Galaxy NGC 4030',                  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'cosmos',       name:'Deep Imaging of the COSMOS Field',        band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'sdssj0232',    name:'SDSS J0232.8-0323',                       band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'ngc474',       name:'Interacting Galaxy NGC 474',              band:'Optical',  type:'galaxyE',   instr:'hsc' },
  { id:'ngc5257-5258', name:'Interacting Galaxies NGC 5257 & NGC 5258',band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc4123',      name:'Barred Spiral Galaxy NGC 4123',           band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc660',       name:'Polar Ring Galaxy NGC 660',               band:'Optical',  type:'galaxy',    instr:'hsc' },
  { id:'ngc5366',      name:'Interacting Galaxies NGC 5366 & PGC 49574',band:'Optical', type:'galaxy',    instr:'hsc' },
  { id:'ngc521',       name:'Spiral Galaxy NGC 521',                   band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc3312-3314', name:'Jellyfish Galaxies NGC 3312 & NGC 3314',  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc4631-4656', name:'Whale Galaxy (NGC 4631) & Hockey Stick',  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  // { id:'jo204',        name:'Jellyfish Galaxy JO204',                  band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ugc9326-9327', name:'Jellyfish Galaxy UGC 9326 & UGC 9327',    band:'Optical',  type:'galaxyS',   instr:'hsc' },
  { id:'ngc6822',      name:'Irregular Galaxy NGC 6822',               band:'Optical',  type:'galaxyIrr', instr:'hsc' },
  // { id:'kkr25',        name:'Dwarf Galaxy KKR 25',                     band:'Optical',  type:'galaxyIrr', instr:'hsc' },

  // ── HSC — other object types (optical) ──────────────────
  { id:'palomar3',     name:'Globular Cluster Palomar 3',              band:'Optical',  type:'cluster',instr:'hsc' },
  { id:'c2012s1',      name:'Comet ISON (C/2012 S1)',                  band:'Optical',  type:'comet',  instr:'hsc' },
  { id:'m42',          name:'Orion Nebula (M42)',                      band:'Optical',  type:'nebula', instr:'hsc' },
  // TODO: infrarerd m42

  // ── FOCAS (optical) ─────────────────────────────────────
  { id:'c2013r1',      name:'Comet Lovejoy (C/2013 R1)',               band:'Optical',  type:'comet',   instr:'focas' },
  { id:'m5',           name:'Globular Cluster M5',                     band:'Optical',  type:'cluster', instr:'focas' },

  // ── MOIRCS (infrared) ───────────────────────────────────
  { id:'sh2-209',      name:'Star-forming Region Sh 2-209',            band:'Infrared', type:'nebula',  instr:'moircs' },
  { id:'hh211',        name:'Protostellar Jet HH 211',                 band:'Infrared', type:'nebula',  instr:'moircs' },
  { id:'ngc7293',      name:'Helix Nebula (NGC 7293)',                 band:'Infrared', type:'pnebula', instr:'moircs' },
  { id:'ngc3521',      name:'Spiral Galaxy NGC 3521',                  band:'Infrared', type:'galaxyS', instr:'moircs' },

  // ── IRCS / IRCS + AO (infrared) ─────────────────────────
  { id:'jupiter-ganymede', name:'Jupiter and Ganymede',               band:'Infrared', type:'planet', instr:'ircs+ao188' },
  { id:'mars',         name:'Mars in Near-Infrared (IRCS)',            band:'Infrared', type:'planet',  instr:'ircs' },
  { id:'m17-so1',      name:'Silhouette Young Stellar Object M17-SO1', band:'Infrared', type:'nebula',  instr:'ircs+ao36' },

  // ── HiCIAO / HiCIAO + AO188 (infrared) ──────────────────
  { id:'gj504b',       name:'Exoplanet GJ 504 b — "Second Jupiter"',   band:'Infrared', type:'exoplanet', instr:'hiciao+ao188' },
  { id:'super-jupiter',name:'"Super-Jupiter" around Kappa Andromedae', band:'Infrared', type:'exoplanet', instr:'hiciao+ao188' },
  { id:'hatp7',        name:'Stellar Companion of HAT-P-7',            band:'Infrared', type:'star',      instr:'hiciao' }, //TODO: remove
  { id:'fuori',        name:'FU Ori Outbursts',                        band:'Infrared', type:'star',      instr:'hiciao' },
  { id:'pds70',        name:'Giant Gap in Protoplanetary Disk of PDS 70', band:'Infrared', type:'disk',   instr:'hiciao' },
  { id:'hr4796',       name:'Dust Ring around HR 4796',                band:'Infrared', type:'disk',      instr:'hiciao' },

  // ── Two-question rounds (no listed Subaru instrument) ───
  // Omit `instr` to drop the instrument question: the round asks only
  // the image (band) and the object type.
  { id:'crab',         name:'Crab Nebula (M1)',                        band:'Optical',  type:'snr' },
];

/* ── Image resolution ───────────────────────────────────────
   Pictures are organised by object family in the shared library:
     ../../assets/star-pic/<group>/<id>.jpg
   The group is looked up from each entry's `type`. A handful of
   files were added to the library under a different name (before
   this game existed); those are listed in CL_IMG_OVERRIDES and win.
*/
const CL_STAR_PIC = '../../assets/star-pic';

// type key → shared-library group folder
const CL_TYPE_GROUP = {
  galaxy:    'galaxy',
  galaxyE:   'galaxy',
  galaxyS:   'galaxy',
  galaxyIrr: 'galaxy',
  exoplanet: 'exoplanet',
  comet:     'comet',
  nebula:    'nebula',
  pnebula:   'nebula',
  snr:       'nebula',
  cluster:   'cluster',
  planet:    'solar-system',
  star:      'star',
  disk:      'protoplanetary-disk',
};

// Entries whose library file is named differently from their id.
const CL_IMG_OVERRIDES = {
  c2012s1:        'comet/ison.jpg',
  crab:           'nebula/crab-nebula.jpg',
  'ngc5257-5258': 'galaxy/ngc5257.jpg',
  m42:            'nebula/orion.jpg',
};

CL_CATALOG.forEach(o => {
  const rel = CL_IMG_OVERRIDES[o.id] || `${CL_TYPE_GROUP[o.type]}/${o.id}.jpg`;
  o.img = `${CL_STAR_PIC}/${rel}`;
});
