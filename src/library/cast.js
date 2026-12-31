// Cast: the people a video can use. A script maps its roles to these in its top-level "cast" list.
// look: what fig() in rig.js draws. blink: [period s, phase s]. talk: [rate, phase] of the mouth. clap: rate.
// The rhythms differ per person so that nobody moves in step with anybody else.
var HAIRS = {
  wavy: 'M68,-286 C80,-372 52,-406 2,-406 C-44,-406 -84,-396 -100,-360 C-80,-368 -66,-360 -62,-342 C-36,-364 22,-366 46,-344 C52,-326 52,-306 54,-286Z',
  bobBack: 'M-60,-340 C-64,-404 70,-414 82,-330 L92,-190 L30,-190 L30,-340Z',
  bobFront: 'M-66,-330 C-74,-400 -20,-412 12,-410 C62,-408 86,-372 84,-300 L60,-300 C58,-330 44,-352 20,-356 C-14,-362 -46,-352 -66,-330Z',
  bald: 'M62,-334 C78,-322 78,-290 66,-272 L50,-276 L50,-334Z',
  curls: [[-58, -362, 28], [-22, -384, 32], [22, -386, 32], [58, -366, 30], [78, -330, 28], [80, -292, 24], [-76, -338, 20]]
};
LIB.cast = {
  // talk and clap of teal-wavy and clap of navy-beard are not used in the pilot: values chosen to differ from the others, never seen yet
  'teal-wavy': { look: { skin: '#F2CBA8', skinS: '#DDA982', hair: '#3A2A22', hairFront: HAIRS.wavy, top: TEAL, topS: '#2F665D', legs: NAVY, sweat: 1 }, blink: [3.1, 0], talk: [21, .5], clap: 21 },
  'coral-bob': { look: { skin: '#F6D7BE', skinS: '#E0B596', hair: '#8A4B2A', hairBack: HAIRS.bobBack, hairFront: HAIRS.bobFront, top: CORAL, topS: '#BC4F37', glasses: 1 }, blink: [3.7, 1], talk: [22, 0], clap: 20 },
  'navy-beard': { look: { skin: '#C99264', skinS: '#AB7448', hair: '#55493F', hairFront: HAIRS.bald, beard: 1, top: NAVY, topS: '#18233A', kind: 'blazer' }, blink: [4.3, 2], talk: [19, 1], clap: 23 },
  'mustard-curls': { look: { skin: '#93603F', skinS: '#774829', hair: '#1F1A1A', hairFront: HAIRS.curls, top: MUST, topS: '#C99B3F' }, blink: [3.3, .5], talk: [24, 2], clap: 22 }
};
