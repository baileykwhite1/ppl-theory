/* Tap-the-diagram questions.
   Each one points at a drawing already in data/diagrams.js, hides the part of the
   drawing that would give the answer away, and makes two or more regions tappable.
   Nothing here restates a fact: the answers are the captions on the diagrams
   themselves, which were drawn from the same primary sources as the articles.

   d        diagram id in window.DIAG
   hideY    hide every <text> at or below this y until the question is answered
   hideX    same, for every <text> at or right of this x
   regions  tappable rectangles in the diagram's own viewBox coordinates
   c        id of the region that is correct */
window.DIAGQ = [

  /* ---- PAPI: 640x250. Three light groups across the top, glidepath below. ---- */
  { d: 'papi', code: '010', hideY: 30,
    q: 'On final approach you see this PAPI. Tap the indication that means you are too low.',
    regions: [
      { id: 'high',  x: 38,  y: 16, w: 164, h: 88 },
      { id: 'slope', x: 238, y: 16, w: 164, h: 88 },
      { id: 'low',   x: 438, y: 16, w: 164, h: 88 }
    ],
    c: 'low',
    why: 'Four reds means you are below the slope. Two white and two red is the 3&deg; slope; four white means too high.',
    ref: 'All red, you are dead' },

  { d: 'papi', code: '010', hideY: 30,
    q: 'Tap the PAPI indication that shows you are on the correct 3&deg; approach slope.',
    regions: [
      { id: 'high',  x: 38,  y: 16, w: 164, h: 88 },
      { id: 'slope', x: 238, y: 16, w: 164, h: 88 },
      { id: 'low',   x: 438, y: 16, w: 164, h: 88 }
    ],
    c: 'slope',
    why: 'Two white and two red is the slope. Four white is high, four red is low.',
    ref: 'PAPI indications' },

  /* ---- Light signals: 640x304. Left column is the signal, the two meaning
     columns start at x=252 and are hidden until the question is answered. ---- */
  { d: 'lightsignals', code: '010', hideX: 252, hideY: 250,
    q: 'You are in flight. Tap the signal that means <b>aerodrome unsafe, do not land</b>.',
    regions: [
      { id: 'sg', x: 12, y: 27,  w: 238, h: 34 },
      { id: 'sr', x: 12, y: 61,  w: 238, h: 34 },
      { id: 'fg', x: 12, y: 95,  w: 238, h: 34 },
      { id: 'fr', x: 12, y: 129, w: 238, h: 34 },
      { id: 'fw', x: 12, y: 163, w: 238, h: 34 },
      { id: 'py', x: 12, y: 197, w: 238, h: 43 }
    ],
    c: 'fr',
    why: 'A series of red flashes to an aircraft in flight means the aerodrome is unsafe and you must not land. A <i>steady</i> red tells you to give way and keep circling.',
    ref: 'Aerodrome light signals' },

  { d: 'lightsignals', code: '010', hideX: 252, hideY: 250,
    q: 'You are in flight. Tap the signal that means <b>give way to other aircraft and continue circling</b>.',
    regions: [
      { id: 'sg', x: 12, y: 27,  w: 238, h: 34 },
      { id: 'sr', x: 12, y: 61,  w: 238, h: 34 },
      { id: 'fg', x: 12, y: 95,  w: 238, h: 34 },
      { id: 'fr', x: 12, y: 129, w: 238, h: 34 },
      { id: 'fw', x: 12, y: 163, w: 238, h: 34 },
      { id: 'py', x: 12, y: 197, w: 238, h: 43 }
    ],
    c: 'sr',
    why: 'Steady red in flight: give way and continue circling. On the ground the same signal means stop.',
    ref: 'Aerodrome light signals' },

  { d: 'lightsignals', code: '010', hideX: 252, hideY: 250,
    q: 'You are on the ground. Tap the signal that means <b>cleared to taxi</b>.',
    regions: [
      { id: 'sg', x: 12, y: 27,  w: 238, h: 34 },
      { id: 'sr', x: 12, y: 61,  w: 238, h: 34 },
      { id: 'fg', x: 12, y: 95,  w: 238, h: 34 },
      { id: 'fr', x: 12, y: 129, w: 238, h: 34 },
      { id: 'fw', x: 12, y: 163, w: 238, h: 34 },
      { id: 'py', x: 12, y: 197, w: 238, h: 43 }
    ],
    c: 'fg',
    why: 'Green flashes on the ground means cleared to taxi. The same signal in flight means return for landing.',
    ref: 'Aerodrome light signals' },

  { d: 'lightsignals', code: '010', hideX: 252, hideY: 250,
    q: 'Tap the signal that means <b>do not land for the time being</b>, whatever you were told before.',
    regions: [
      { id: 'sg', x: 12, y: 27,  w: 238, h: 34 },
      { id: 'sr', x: 12, y: 61,  w: 238, h: 34 },
      { id: 'fg', x: 12, y: 95,  w: 238, h: 34 },
      { id: 'fr', x: 12, y: 129, w: 238, h: 34 },
      { id: 'fw', x: 12, y: 163, w: 238, h: 34 },
      { id: 'py', x: 12, y: 197, w: 238, h: 43 }
    ],
    c: 'py',
    why: 'The red pyrotechnic overrides any previous instruction: do not land for the time being.',
    ref: 'Aerodrome light signals' },

  /* ---- Signals square: 640x346. Four columns, two rows. Every meaning sits
     below y=110 in its cell, so one rule hides them all. ---- */
  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that means <b>landing is prohibited and the aerodrome is unsafe</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'two',
    why: 'Two yellow diagonals on a red square: landing prohibited, and the prohibition is likely to be prolonged. <i>One</i> diagonal means special precautions, not a prohibition.',
    ref: 'The signals square' },

  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that means <b>glider flying is in progress</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'cross',
    why: 'A double white cross means glider flying is in progress.',
    ref: 'The signals square' },

  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that means <b>a right-hand circuit is in force</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'arrow',
    why: 'A red and yellow arrow laid clockwise means right-hand circuits are in force.',
    ref: 'The signals square' },

  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that means <b>land, take off and taxi on runways and taxiways only</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'db',
    why: 'The plain white dumb-bell. Add black bars across the ends and ground movement is no longer confined to the paved surfaces.',
    ref: 'The signals square' },

  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that marks the <b>air traffic services reporting office</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'cee',
    why: 'A black letter C on a yellow board marks the reporting office.',
    ref: 'The signals square' },

  { d: 'signalsquare', code: '070', hideY: 110,
    q: 'Tap the signal that tells you the direction to <b>land and take off along</b>.',
    regions: [
      { id: 'db',    x: 14,  y: 34,  w: 153, h: 148 },
      { id: 'bars',  x: 167, y: 34,  w: 153, h: 148 },
      { id: 'one',   x: 320, y: 34,  w: 153, h: 148 },
      { id: 'two',   x: 473, y: 34,  w: 153, h: 148 },
      { id: 'cross', x: 14,  y: 182, w: 153, h: 148 },
      { id: 'tee',   x: 167, y: 182, w: 153, h: 148 },
      { id: 'arrow', x: 320, y: 182, w: 153, h: 148 },
      { id: 'cee',   x: 473, y: 182, w: 153, h: 148 }
    ],
    c: 'tee',
    why: 'The landing T: land and take off along the shaft, towards the crossarm.',
    ref: 'The signals square' }
];
