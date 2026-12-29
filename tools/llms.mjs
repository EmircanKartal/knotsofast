// Writes the seven lessons as plain text for AI assistants and text readers: site/llms.txt. Run it after a lesson changes.
import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { knots } from '../site/lessons.js'; import { needs, ui } from '../site/words.js';
const marks = new Proxy({}, { get: () => 0 }), level = ui.en.levels;
export const text = `# knot so fast

> A free 3D guide that teaches beginners seven fishing knots, one step at a time, in English and Turkish. Every knot shows its level and how much of the line's strength it keeps.

- Website: https://knotsofast.emircankartal.com/
- Source code (MIT): https://github.com/EmircanKartal/knotsofast

Add a knot's id to the address to open its lesson, for example https://knotsofast.emircankartal.com/#uni

Strength numbers come from published pull tests, and the two groups (hook knots, and knots that join two lines) were tested differently. Results depend on the line and on how neatly the knot is tied.

${knots.map(k => `## ${k.name} (#${k.id})

${needs[k.id].en[0]}. ${needs[k.id].en[1]}. ${k.use}

- Level: ${level[k.level]}
- Strength kept: ${ui.en.range(...k.strength)}${k.guess ? ' (estimate)' : ''}. ${k.proof}

${k.steps(marks).map((s, i) => `${i + 1}. ${s.title}. ${s.text}`).join('\n')}
`).join('\n')}`;
if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('../site/llms.txt', import.meta.url), text);
