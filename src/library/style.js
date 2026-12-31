// The look of the channel: palette and shared SVG filters. One file today; it becomes the channel profile in phase 3 (docs/PLAN.md).
// Caption and end-card typography is the CSS in short.html.
var LIB = { stagings: {}, cast: {}, poses: {}, motions: {}, props: {} };
var INK = '#1B2030', PAPER = '#FBF6EE', NAVY = '#22304A', CORAL = '#D9654B', MUST = '#E3B55A', TEAL = '#3F7F74', BG = '#F1E8DA';
var COLORS = { ink: INK, paper: PAPER, navy: NAVY, coral: CORAL, mustard: MUST, teal: TEAL };
var DEFS = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .1 0"/></filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity=".14"/></filter>`;
