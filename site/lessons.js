// What each knot is for, how hard and how strong it is, and the steps.
// Step fields: title, text, at (place on the knot's timeline), view (what the camera looks at), and optional extras.
// Timeline: 0 to 1 the line is being threaded, 1 to 2 the knot is pulled tight.
export const sources = {
  fs: ['Field & Stream pull tests', 'https://www.fieldandstream.com/stories/fishing/all-fishing/tie-the-strongest-fishing-knots'],
  line: ['Line Laboratory, 40 lb mono to hook', 'https://linelaboratory.com/portfolio/knot-testing-whats-the-best-mono-to-hook-knot/'],
  igfa: ['Sport Fishing, on the IGFA test machine', 'https://sportfishingmag.com/?p=45256'],
  igfa2: ['The same IGFA results, knot by knot', 'https://fishing.info/techniques/knots/surgeons-knot/'],
  snell: ['Tom Rowland, the snell pull test', 'https://www.tomrowlandpodcast.com/episodes/tom-rowland-the-snell-knot-breaks-at-93-is-it-still-worth-it-tom-rowland-podcast'],
  guide: ['Fishing Knot Guide strength chart', 'https://knots.fish/guides/fishing-knot-strength-chart/'],
  guide2: ['Fishing knot strength database', 'https://fishingknots.com/knot-strength-database'],
  steps: ['Turns, uses and common mistakes', 'https://fishing.info/techniques/knots/'],
};
const wet = (at, view) => ({ title: 'Wet the knot', text: 'Dip it in water before you tighten it. A dry knot heats up as it closes, and heat weakens the line.', at, view, wet: true });

export const knots = [
  {
    id: 'clinch', cutAt: .9, name: 'Improved clinch', level: 1, ground: '#ffd84d', use: 'Ties your line to a hook, a lure or a swivel. Most people learn this one first.',
    strength: [75, 96], proof: '96% on nylon when tied with great care, 75% on fluorocarbon. It slips on braid, so use another knot there.',
    steps: m => [
      { title: 'Thread the hook', text: 'Push the end of the line through the eye. Leave about a hand’s length to work with.', at: m.eye, view: [1.2, 6.4, -.5], both: true },
      { title: 'Wrap it five times', text: 'Turn the end around the main line, moving away from the hook.', at: m.wraps, view: [1.8, 7, -.35] },
      { title: 'Go through the small gap', text: 'Bring the end back down and push it through the gap right above the eye.', at: m.small, view: [1.6, 6.8, .55] },
      { title: 'Go through the big loop', text: 'You just made a new, bigger loop. Pass the end through that one too.', at: 1, view: [1.7, 6.8, .3] },
      wet(1, [1.7, 6.4, .3]),
      { title: 'Pull the main line', text: 'Pull slowly and steadily. The turns slide down and stack up against the eye.', at: 2, view: [.9, 4.4, -.3], slow: 3.2 },
      { title: 'Trim the end', text: 'Cut the end, but leave a short stub.', at: 2, cut: true, view: [.7, 3.6, -.3] },
    ],
  },
  {
    id: 'palomar', cutY: 1.7, name: 'Palomar', level: 1, ground: '#93d3f2', use: 'Ties your line to a hook or lure. Few steps, nothing to count, and it also holds on braid.',
    strength: [82, 89], proof: '89% on nylon and 82% on fluorocarbon. On thin braid it held 63%, about the same as the best braid knot in that test.',
    steps: m => [
      { title: 'Fold the line, thread the fold', text: 'Double about 15 cm of line and push the folded end through the eye.', at: m.eye, view: [.9, 6, -.5], both: true },
      { title: 'Start a simple knot', text: 'Bring the fold up and around the doubled line, as if you were tying a shoe.', at: m.over, view: [1.5, 6.4, -.3] },
      { title: 'Pull the fold through', text: 'Bring it through the loop you just made. Keep it loose and let the hook hang.', at: 1, view: [1.2, 6.6, -.2] },
      { title: 'Pass the hook through the fold', text: 'Open the fold, take it under the whole hook and bring it up behind.', frame: m.passed, view: [-.7, 9, -.6], slow: 4 },
      wet(null, [.9, 6.2, -.6]),
      { title: 'Pull both lines', text: 'Hold the hook and pull the two lines together until the knot sits on the eye.', at: 2, view: [.9, 4.2, -.45], slow: 3.2 },
      { title: 'Trim the end', text: 'Cut the short line close to the knot, but leave a small stub.', at: 2, cut: true, view: [.9, 3.8, -.45] },
    ],
  },
  {
    id: 'uni', cutAt: .9, name: 'Uni', level: 1, ground: '#f7b4c8', use: 'Ties your line to almost anything with a ring. Learn it once and you know half of the double uni too.',
    strength: [81, 81], proof: '81% on 40 lb nylon, level with the Palomar in the same test.',
    steps: m => [
      { title: 'Thread the hook', text: 'Push the end through the eye and lay it back along the main line.', at: m.eye, view: [1.9, 7.4, -.3], both: true },
      { title: 'Make a loop', text: 'Turn the end back towards the hook, so that an open loop hangs beside the line.', at: m.loop, view: [2.1, 7.6, -.15] },
      { title: 'Wrap it five times', text: 'Go around both lines and through the loop each time. On braid, use about ten turns.', at: 1, view: [2.1, 7.6, -.15], slow: 3.4 },
      wet(1, [2.1, 6.8, -.15]),
      { title: 'Pull the end', text: 'Pull only the short end, until the turns close up into a neat coil.', at: 1.6, view: [1.9, 5.8, -.25], slow: 2.6 },
      { title: 'Slide it down', text: 'Now pull the main line. The knot slides along until it touches the eye.', at: 2, view: [1, 4.6, -.3] },
      { title: 'Trim the end', text: 'Cut the end, but leave a short stub.', at: 2, cut: true, view: [.9, 3.9, -.3] },
    ],
  },
  {
    id: 'surgeon', cutY: 2, name: 'Surgeon’s loop', level: 1, ground: '#8fe0b4', noHook: true, use: 'Makes a strong loop at the end of your line, to clip on a leader or a rig. The quickest one here.',
    strength: [85, 95], guess: true, proof: 'This is what knot guides say. There is no published pull test behind it that we could find, so treat it as a rough figure.',
    steps: m => [
      { title: 'Fold the line', text: 'Double the end of your line. The fold will become the finished loop.', at: m.double, view: [2.7, 5.6, 0, .5], both: true },
      { title: 'Make a circle', text: 'Bend the doubled line around until it crosses itself.', at: m.loop, view: [1, 6, 0, .8] },
      { title: 'Go through once', text: 'Pass the fold through the circle, like the start of a shoelace knot.', at: m.once, view: [1, 6, 0, .8] },
      { title: 'Go through again', text: 'Pass it through the same circle a second time. This second pass is what makes it hold.', at: 1, view: [.1, 7.4, 0, .8] },
      wet(null, [0, 7.6, 0, .6]),
      { title: 'Pull the loop open', text: 'Hold both lines at the top and pull the loop down, until the knot is small and firm.', at: 2, view: [-.4, 6.6, .3, .5], slow: 3.2 },
      { title: 'Trim the end', text: 'Cut the short line beside the knot, but leave a small stub.', at: 2, cut: true, view: [-.4, 6.2, .3, .5] },
    ],
  },
  {
    id: 'snell', turn: .245, cutAt: .9, name: 'Snell', level: 2, ground: '#ffc8a4', use: 'Wraps the hook’s shank instead of only its eye, so the pull runs straight along the hook. Popular for bait.',
    strength: [45, 93], proof: 'Tests disagree a lot: 93% in one and 45% in another. Test yours before you trust it with a big fish.',
    steps: m => [
      { title: 'Lay the line on the shank', text: 'Push the end through the eye and lay it along the straight part of the hook.', at: m.eye, view: [-1, 6.4, -.6], both: true },
      { title: 'Make a loop', text: 'Turn the end back up towards the eye, so that a loop hangs beside the hook.', at: m.loop, view: [-1.2, 6.4, -.3, -.4] },
      { title: 'Wrap it six times', text: 'Go around the shank and the line together, through the loop each time, towards the bend.', at: 1, view: [-1.2, 6.2, -.3, -.4], slow: 3.6 },
      wet(1, [-1.2, 6, -.3, -.4]),
      { title: 'Pull both ends', text: 'Hold the turns in place. Pull the short end first and then the main line, until the coil grips the shank.', at: 2, view: [-1, 5, -.4], slow: 3.2 },
      { title: 'Trim the end', text: 'Cut the end, but leave a short stub.', at: 2, cut: true, view: [-1, 4.6, -.4] },
    ],
  },
  {
    id: 'doubleuni', cutAt: .9, name: 'Double uni', level: 2, ground: '#c9b8ff', noHook: true, use: 'Joins two lines, for example your main line and a leader. It is two uni knots that lock together.',
    strength: [47, 56], proof: 'Measured from braid to a leader on a lab machine, where most joins score low. A blood knot or FG tested stronger.',
    steps: m => [
      { title: 'Lay the two lines side by side', text: 'Let them overlap by about 15 cm, with the ends pointing in opposite directions.', at: m.over, view: [0, 9.6, 0], both: true, two: true },
      { title: 'Make a loop on each side', text: 'Turn each end back, so that a loop sits beside the lines. You can do one side at a time.', at: m.loop, view: [0, 9.8, 0] },
      { title: 'Wrap each end', text: 'Go around both lines and through the loop, four or five times. Use more turns on braid.', at: 1, view: [0, 9.6, 0], slow: 3.6 },
      wet(1, [0, 9.2, 0]),
      { title: 'Pull the lines apart', text: 'Close both coils with the short ends. Then pull the two main lines, and the knots slide together.', at: 2, view: [0, 5.6, .15], slow: 3.4 },
      { title: 'Trim both ends', text: 'Cut both short ends, but leave small stubs.', at: 2, cut: true, view: [0, 4.6, .15] },
    ],
  },
  {
    id: 'fg', cutAt: .93, leaderCut: 1.0, name: 'FG', level: 3, ground: '#ff9c8f', noHook: true, use: 'Joins thin braid to a thick leader. It is so slim that it slides through the rod’s rings. Learn it last.',
    strength: [73, 76], proof: 'The best FG knots on the same lab machine as the double uni. Four people tied it there and got from 49% to 73%, so practice counts.',
    steps: m => [
      { title: 'Keep the braid tight', text: 'Hold the thin braid tight in both directions and lay the thick leader across it.', frame: 0, view: [-.2, 8.4, -.15], both: true },
      { title: 'Weave over and under', text: 'Pass the leader over the braid, then under it. Each pass lays the braid on the other side.', frame: Math.round(m.woven * .3), view: [-.2, 6.4, -.15], slow: 3.2 },
      { title: 'Keep weaving', text: 'Make 12 to 15 pairs of passes and never let the braid go slack. The picture shows fewer.', frame: m.woven, view: [0, 6.4, -.15], slow: 4 },
      { title: 'Lock it with two hitches', text: 'Take the short braid around both lines and through its own loop. Do it twice.', frame: m.hitched, view: [1.2, 6.2, -.15], slow: 3.6 },
      wet(null, [.6, 6, -.15]),
      { title: 'Pull very hard', text: 'Pull the braid and the leader apart. The weave bites into the leader and its colour darkens.', frame: m.snug, view: [.3, 5.4, -.15], slow: 2.4 },
      { title: 'Trim both short ends', text: 'Cut the leader close to the weave, and then the short braid.', at: 2, cut: true, view: [.2, 5, -.15] },
    ],
  },
];
