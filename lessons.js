/* The drawing lessons. All artwork here is original.

   HOW TO ADD A LESSON
   Copy one block below, change it, and it appears on the home screen.
   The paper is 1000 wide and 1000 tall; 0,0 is the top left corner.
   - id:    a short unique word. Don't change it later: saved work uses it.
   - path:  which shelf it sits on, from PATHS in app.js
   - level: 1 easy, 2 a little harder, 3 big challenge
   - bg:    color of the card on the home screen
   - steps: each step is what to say, then the lines to draw. A plain word
            such as 'Shading' between steps starts a new part of the lesson
            What to say can also be two texts, ['short', 'longer']: Pip teaches
            with the longer one, and the short one is the child's reminder
   - of:    optional, the id of the cute drawing this is the realistic version of
   - yours: an idea for making the picture their own, used when coloring
   - fills: colors of the finished example, painted under the lines.
            A 3 at the end of one means it belongs to the Pattern part

   Lines are SVG paths using only capital M, L, C, Q and Z. Helpers:
   oval(x, y, halfWidth, halfHeight)   circle(x, y, radius)
   dot(x, y, halfWidth, halfHeight)    a filled-in oval, for eyes
   ~ in front of a path makes it a thin pencil line
   both(path)                          the path plus its mirror image
   flip(path)                          only the mirror image */

const r1 = n => Math.round(n * 10) / 10;
function oval(x, y, a, b) {
  const k = .5523, p = [x, y - b, x + a * k, y - b, x + a, y - b * k, x + a, y, x + a, y + b * k, x + a * k, y + b, x, y + b,
    x - a * k, y + b, x - a, y + b * k, x - a, y, x - a, y - b * k, x - a * k, y - b, x, y - b].map(r1);
  return `M${p[0]} ${p[1]} C${p.slice(2, 8).join(' ')} C${p.slice(8, 14).join(' ')} C${p.slice(14, 20).join(' ')} C${p.slice(20).join(' ')} Z`;
}
const circle = (x, y, r) => oval(x, y, r, r);
const dot = (x, y, a, b = a) => '*' + oval(x, y, a, b);
function flip(d) {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, n => i++ % 2 ? n : r1(1000 - n));
}
const both = d => [d, flip(d)];

/* Pencil shading: slanted lines across a ball, leaving its lit side empty.
   litR and litAt set the size of the lit side and how far it sits up and left. */
function shade(x, y, r, litR, litAt, gap) {
  const out = [], q = Math.SQRT1_2;
  const seg = (t, a, b) => out.push(`~M${r1(x + (t - a) * q)} ${r1(y + (t + a) * q)} L${r1(x + (t - b) * q)} ${r1(y + (t + b) * q)}`);
  for (let t = -r * .3; t < r - 6; t += gap) {
    const h = Math.sqrt(r * r - t * t) - 5, k = litR * litR - (t - litAt) ** 2, lit = k > 0 ? Math.sqrt(k) : 0;
    if (h - lit < 12) continue;
    if (lit) { seg(t, h, lit); seg(t, -lit, -h); } else seg(t, h, -h);
  }
  return out;
}

/* Fill any closed path with slanted pencil lines, `gap` apart. */
function hatch(d, gap, angle = 50) {
  const n = d.match(/[MLCQ]|-?\d+(\.\d+)?/g), pts = []; let i = 0, cmd, x = 0, y = 0;
  while (i < n.length) {
    if (/[MLCQ]/.test(n[i])) cmd = n[i++];
    const k = { M: 1, L: 1, Q: 2, C: 3 }[cmd], c = [[x, y]];
    for (let j = 0; j < k; j++) c.push([+n[i++], +n[i++]]);
    for (let s = 1, m = k > 1 ? 16 : 1; s <= m; s++) {     // de Casteljau: walk along the curve
      let q = k > 1 ? c : [c[1]];
      while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * s / m, q[j][1] + (b[1] - q[j][1]) * s / m]);
      pts.push(q[0]);
    }
    [x, y] = c[k];
  }
  const a = -angle * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), out = [];
  const flat = pts.map(([u, v]) => [u * C + v * S, v * C - u * S]), vs = flat.map(q => q[1]);
  for (let v = Math.min(...vs) + gap / 2; v < Math.max(...vs); v += gap) {
    const hit = flat.flatMap(([ax, ay], j) => { const [bx, by] = flat[(j + 1) % flat.length]; return (ay > v) !== (by > v) ? [ax + (v - ay) / (by - ay) * (bx - ax)] : []; }).sort((m, o) => m - o);
    for (let j = 0; j + 1 < hit.length; j += 2) if (hit[j + 1] - hit[j] > 14) {
      const [u, w] = [hit[j] + 3, hit[j + 1] - 3];
      out.push(`~M${r1(u * C - v * S)} ${r1(u * S + v * C)} L${r1(w * C - v * S)} ${r1(w * S + v * C)}`);
    }
  }
  return out;
}

/* Turkey feathers: points at an angle around the middle of its body. */
const FAN = [-162, -138, -114, -90, -66, -42, -18];
const polar = (r, a) => `${r1(500 + r * Math.cos(a * Math.PI / 180))} ${r1(620 + r * Math.sin(a * Math.PI / 180))}`;
const plume = a => `M${polar(173, a - 11)} C${polar(330, a - 14)} ${polar(450, a - 10)} ${polar(440, a)} C${polar(450, a + 10)} ${polar(330, a + 14)} ${polar(173, a + 11)}`;

/* Scales for the realistic fish, between two places along its body. */
function scales(from, to) {
  const out = [];
  for (let x = from, c = 0; x < to; x += 32, c++) for (let y = 390 + (c % 2) * 16; y < 620; y += 32) {
    const top = 392 + Math.max(0, x - 480) ** 2 / 1050, low = 628 - Math.max(0, x - 480) ** 2 / 850;
    if (y < top + 14 || y > low - 14 || (x < 540 && y > 505)) continue;
    out.push(`~M${x} ${y - 12} Q${x + 20} ${y} ${x} ${y + 12}`);
  }
  return out;
}

const LESSONS = [
{ id: 'strawberry', name: 'Strawberry', path: 'sketch', level: 1, bg: '#ffc4c0',
  yours: 'Red is classic, but what would a magic strawberry look like?',
  steps: [
    'Outline',
    [['Draw one side of the strawberry.',
      'A strawberry is really a soft, round triangle. Start near the top, swing out wide, then slide down to a point. We’ll leave a gap up there for the leaves.'], 'M363 278 C270 290 232 370 240 450 C252 620 400 800 500 850'],
    [['Draw the other side.',
      'Now the same thing on the other side. Finish right where the first line ended. A bit wonky? Perfect, so are real strawberries.'], 'M637 278 C730 290 768 370 760 450 C748 620 600 800 500 850'],
    [['Add three leaves hanging down.',
      'Leaves start in the middle and end in a point, like a stretched-out drop. Let’s hang three of them over the fruit.'], both('M500 300 C440 290 350 330 310 400 C400 410 470 370 500 300'), 'M500 300 C460 340 470 410 500 450 C530 410 540 340 500 300'],
    [['Add two leaves on top, and a stem.',
      'Two more leaves, reaching up this time. Then two bendy lines, close together, for the stem. Bend it whichever way you like.'], both('M500 300 C450 230 380 220 320 240 C360 290 430 310 500 300'), 'M488 268 C486 220 500 180 540 145 L562 162 C525 195 512 230 512 268'],
    'Shading',
    [['Shade the side away from the light.',
      'Let’s say the sun is up here on the left. The far side gets less light, so we fill it with soft, slanted lines. Light hand, don’t press!'], hatch('M757 400 C765 600 600 800 500 850 C465 835 425 800 388 755 C500 750 650 630 757 400', 30)],
    [['Make the edge darker.',
      'Same lines again, closer together, just along the edge. Dark edges trick our eyes into seeing something round.'], hatch('M758 480 C735 630 600 800 500 850 C485 842 470 832 455 818 C560 780 690 650 758 480', 16)],
    [['Add leaf lines, and a shadow.',
      'One thin line down each leaf. Then a few flat lines under the strawberry. That’s its shadow, and it stops the strawberry from floating away.'], both('~M490 312 Q400 345 335 392'), '~M500 315 L500 430', both('~M485 292 Q410 270 345 246'), hatch('M470 868 C520 850 760 850 800 872 C770 895 540 900 470 868', 13, 8)],
    'Pattern',
    [['Draw rows of seeds.',
      'Seed time! Tiny drops, in rows. Let the rows bend a little, because they wrap around the fruit.'], [[330, 480], [420, 470], [580, 470], [670, 480], [370, 560], [460, 545], [545, 545], [630, 560]].map(([x, y]) => '~' + oval(x, y, 9, 15))],
    [['Add more seeds.',
      'A few more, lower down. Near the sides, make them skinny. There we are seeing them from the side. Nobody will count them, so stop when you like it.'], [[415, 640], [500, 630], [585, 640], [460, 715], [540, 715], [500, 785]].map(([x, y]) => '~' + oval(x, y, 8, 13)), [[285, 420], [715, 420], [300, 565], [700, 565]].map(([x, y]) => '~' + oval(x, y, 5, 12))],
    [['Put a small curve over each seed.',
      'Each seed sits in its own little dent. One small curve on top of a seed, and it looks tucked into bed.'], [[330, 480], [420, 470], [580, 470], [670, 480], [370, 560], [460, 545], [545, 545], [630, 560], [415, 640], [500, 630], [585, 640]].map(([x, y]) => `~M${x - 17} ${y - 12} Q${x} ${y - 34} ${x + 17} ${y - 12}`)]
  ],
  fills: [['M470 868 C520 850 760 850 800 872 C770 895 540 900 470 868 Z', '#dba39f'],
    ['M500 290 L363 278 C270 290 232 370 240 450 C252 620 400 800 500 850 C600 800 748 620 760 450 C768 370 730 290 637 278 Z', '#e23b4e'],
    ['M363 290 C290 300 255 375 262 450 C274 600 390 740 470 780 C600 700 690 500 640 300 Z', '#f0586a'], [oval(330, 400, 38, 60), '#ff8d98'],
    [[...both('M500 300 C440 290 350 330 310 400 C400 410 470 370 500 300 Z'), 'M500 300 C460 340 470 410 500 450 C530 410 540 340 500 300 Z'].join(' '), '#5dbb63'],
    [both('M500 300 C450 230 380 220 320 240 C360 290 430 310 500 300 Z').join(' '), '#7ccf7a'], ['M488 268 C486 220 500 180 540 145 L562 162 C525 195 512 230 512 268 Z', '#5dbb63'],
    [[[330, 480], [420, 470], [580, 470], [670, 480], [370, 560], [460, 545], [545, 545], [630, 560], [415, 640], [500, 630], [585, 640], [460, 715], [540, 715], [500, 785]].map(([x, y]) => oval(x, y, 8, 14)).join(' '), '#ffe08a']] },

{ id: 'whale', name: 'Whale', path: 'sketch', level: 2, bg: '#9fd8ee',
  yours: 'What color would a deep-sea whale be?',
  steps: [
    'Outline',
    [['Draw the whale’s back.',
      'Whales are huge, but this one is just a few curves. Start at the nose, go up and over, then slide down toward the tail. One long, slow line.'], 'M130 520 C150 380 330 320 520 360 C660 390 740 450 820 440'],
    [['Draw the tummy.',
      'Back to the nose. This time we go down and around, like a big bowl, and come up near the tail. Leave a small gap there.'], 'M130 520 C130 630 260 680 440 680 C620 680 780 600 870 480'],
    [['Add the tail.',
      'From the gap, the tail opens into two parts, like two leaves on a stem. Whale tails lie flat, so we see it tipped to one side.'], 'M820 440 C850 400 830 340 755 295 C830 270 890 300 893 360 C900 310 930 265 975 262 C980 360 930 440 870 480'],
    [['Add a flipper, then erase the line inside it.',
      'The flipper is a long leaf, pointing down and back. The tummy line runs right through it, so grab your eraser and rub out that little bit.'], 'M450 590 C440 680 480 760 565 790 C590 730 570 650 530 580'],
    [['Draw the mouth and the eye.',
      'The mouth starts at the nose and turns up at the end. Put a small eye just past it. A tiny eye makes the whale look enormous.'], 'M130 520 C220 560 300 555 365 505', dot(405, 480, 12, 14), 'M380 462 Q405 442 432 462'],
    [['Add the water spout.',
      'Whales breathe through the top of their head. Whoosh! Two curls, one each way. Make them as tall as you dare.'], 'M335 335 C335 265 300 235 262 250 C240 262 250 290 270 285', 'M352 335 C352 250 395 215 435 235 C455 250 440 278 422 270'],
    'Shading',
    [['Shade along the back.',
      'Many whales are dark on top and light underneath. So we shade the back with slanted lines, and leave the tummy white.'], hatch('M150 470 C200 370 360 335 520 360 C660 390 740 450 820 440 C740 495 620 475 500 440 C380 408 240 415 150 470', 22)],
    [['Shade the tail and flipper.',
      'Same slanted lines on the tail. On the flipper, only shade the back half. The front half catches the light.'], hatch('M820 440 C850 400 840 345 790 305 C850 300 885 330 893 360 C905 390 890 440 855 470', 20), hatch('M500 680 C520 720 540 760 565 790 C590 730 570 650 530 580 C505 600 495 640 500 680', 18)],
    [['Make the top darker.',
      'One more layer along the very top, and press a bit harder now. Dark on top, fading to light.'], hatch('M175 430 C240 345 380 335 520 360 C620 380 690 420 750 438 C650 440 580 415 500 400 C380 375 260 385 175 430', 13)],
    'Pattern',
    [['Draw long lines under the chin.',
      'These long folds let a whale’s throat stretch when it takes a giant gulp. Start near the mouth, and follow the curve of the tummy.'], 'M142 560 C230 605 330 615 425 600', 'M165 600 C250 640 340 648 432 634', 'M210 638 C290 662 360 668 440 660'],
    [['Add some spots.',
      'Little round spots on the side. Some big, some small, wherever you like. No two whales have the same skin.'], circle(560, 480, 14), circle(610, 510, 9), circle(650, 480, 12), circle(585, 545, 8), circle(700, 510, 8)],
    [['Fill the sea around it.',
      'Last bit, and this one is all yours. Waves, bubbles, a tiny fish friend. What else is down there?'], 'M90 780 Q130 750 170 780 Q210 810 250 780', 'M690 740 Q730 710 770 740 Q810 770 850 740', 'M280 860 Q320 830 360 860 Q400 890 440 860', circle(640, 800, 16), circle(680, 850, 10)]
  ],
  fills: [['M450 590 C440 680 480 760 565 790 C590 730 570 650 530 580 Z', '#3f7fb5'],
    ['M820 440 C850 400 830 340 755 295 C830 270 890 300 893 360 C900 310 930 265 975 262 C980 360 930 440 870 480 C780 600 620 680 440 680 C260 680 130 630 130 520 C150 380 330 320 520 360 C660 390 740 450 820 440 Z', '#5b9fd3'],
    ['M130 520 C220 560 300 555 365 505 C420 560 450 580 560 575 C680 560 780 530 850 505 C760 610 620 680 440 680 C260 680 130 630 130 520 Z', '#dcecf5'],
    ['M450 590 C440 680 480 760 565 790 C590 730 570 650 530 580 Z', '#4a8cc2']] },

{ id: 'bird', name: 'Little bird', path: 'sketch', level: 3, bg: '#cfe3a6',
  yours: 'Real birds come in every color. Pick your favorites!',
  steps: [
    'Outline',
    [['Draw the head and back.',
      'Start at the front of the face. Go up and around for the head, then slide down for the back. Think of a playground slide.'], 'M270 330 C300 225 430 205 490 290 C560 370 690 420 760 560'],
    [['Draw the round chest.',
      'Go back to the face, just below where we began. Swing out for a big, puffed-up chest, then come up toward the tail. This bird had seconds at breakfast.'], 'M275 372 C255 430 250 500 290 580 C340 700 520 740 660 640'],
    [['Add a beak and an eye.',
      'The beak is a tiny sideways triangle that fills the gap in the face. Then a round eye, close behind it.'], 'M270 330 L190 358 L275 372', 'M190 358 L262 352', dot(352, 312, 17, 19)],
    [['Add the tail.',
      'Two long lines from the end of the back, and a short one to close them. The tail keeps the bird balanced, so make it nice and long.'], 'M760 560 C810 620 870 690 930 740 L870 785 C800 740 730 690 660 640'],
    [['Draw the folded wing.',
      'A folded wing is just a big leaf shape. Start at the shoulder, and end in a point that rests on the tail.'], 'M470 420 C560 400 690 490 790 640 C680 665 520 640 470 540 C450 500 450 450 470 420 Z'],
    [['Add legs and a branch.',
      'Two skinny legs, straight down. Little bumps for the toes, wrapped around a branch. Real branches are bumpy, so shaky lines are a bonus.'], 'M430 692 L420 780', 'M505 700 L505 785', 'M390 802 Q420 768 450 804', 'M475 806 Q505 772 535 811', 'M90 815 Q240 795 390 802', 'M450 804 L475 806', 'M535 811 Q720 825 890 865', 'M90 865 Q480 830 880 912'],
    'Shading',
    [['Shade under the chest.',
      'The light comes from above, so it gets darker underneath. Fill the bottom of the chest with soft, slanted lines.'], hatch('M282 560 C340 700 520 740 660 640 C560 665 410 655 282 560', 18)],
    [['Shade the wing.',
      'Now the wing. Start at the bottom edge and let the lines fade out as you go up. It should start to lift off the body.'], hatch('M470 535 C520 640 680 665 790 640 C750 580 710 530 670 495 C680 560 570 590 470 535', 20)],
    [['Shade the head and tail.',
      'A few soft lines on top of the head, and along the tail. Shorter lines make smoother feathers.'], hatch('M300 270 C350 215 440 220 490 290 C450 275 370 262 300 270', 14), hatch('M760 565 C810 622 870 690 930 740 L895 766 C840 710 780 650 720 600', 18)],
    'Pattern',
    [['Draw rows of small feathers.',
      'Small feathers sit at the shoulder, like tiles on a roof. Draw little bumps in a row, then a second row underneath.'], 'M480 450 Q500 482 525 452 Q545 485 575 460', 'M480 495 Q505 528 530 498 Q555 532 585 502 Q605 535 635 510'],
    [['Draw the long feathers.',
      'The feathers for flying are long. Pull a few lines from the middle of the wing to its tip, and two more down the tail.'], 'M530 560 C620 590 710 625 780 636', 'M590 545 C660 565 730 605 783 636', 'M790 650 L905 758', 'M740 650 L888 772'],
    [['Add fluff to the chest.',
      'Quick, tiny lines on the chest. Tap, tap, tap. That’s fluff! Add as much as you like.'], '~M320 440 L312 462', '~M365 430 L358 452', '~M410 445 L402 467', '~M300 495 L296 517', '~M345 490 L340 512', '~M390 500 L384 522', '~M430 515 L426 537', '~M325 550 L325 572', '~M370 555 L370 577', '~M415 570 L416 592'],
    [['Decorate the branch.',
      'Your bird needs somewhere nice to sit. I’m adding two leaves. You could draw berries, a nest, or a friend.'], 'M200 800 C185 735 130 705 80 715 C92 765 140 795 200 800 Z', 'M200 800 Q150 750 100 725', 'M730 828 C745 770 700 755 690 750 C670 790 690 815 730 828 Z']
  ],
  fills: [['M90 815 Q480 780 890 865 L880 912 Q480 830 90 865 Z', '#a9774f'], ['M760 560 C810 620 870 690 930 740 L870 785 C800 740 730 690 660 640 Z', '#7a5a45'],
    ['M270 330 C300 225 430 205 490 290 C560 370 690 420 760 560 L660 640 C520 740 340 700 290 580 C250 500 255 430 275 372 Z', '#96705a'],
    ['M270 340 C330 350 420 380 460 450 C450 560 480 640 560 690 C440 715 330 670 290 580 C250 500 255 430 275 372 Z', '#f28a4b'],
    ['M300 600 C350 690 520 735 660 640 C560 640 400 640 300 600 Z', '#fbe3cb'], ['M270 330 L190 358 L275 372 Z', '#ffc04a'],
    ['M470 420 C560 400 690 490 790 640 C680 665 520 640 470 540 C450 500 450 450 470 420 Z', '#7a5a45'],
    ['M200 800 C185 735 130 705 80 715 C92 765 140 795 200 800 Z M730 828 C745 770 700 755 690 750 C670 790 690 815 730 828 Z', '#6cc36c']] },

{ id: 'shapes', name: 'Shape house', path: 'skills', level: 1, bg: '#a8dcff',
  yours: 'Who lives in your house? Draw them!',
  steps: [
    [['Draw a circle.',
      'Here’s a secret: nearly everything you draw is made of simple shapes. Let’s prove it. Start with a circle up in the corner.'], circle(230, 230, 100)],
    [['Add lines all around it.',
      'Short lines, all the way around, not quite touching. And just like that, our circle is a sun!'], 'M230 95 L230 50', 'M326 134 L357 103', 'M365 230 L410 230', 'M326 326 L357 357', 'M230 365 L230 410', 'M134 326 L103 357', 'M95 230 L50 230', 'M134 134 L103 103'],
    [['Draw a big square.',
      'Next, a big square. Go across, down, back, and up to where you started. Slow lines come out straighter than fast ones.'], 'M430 480 L770 480 L770 820 L430 820 Z'],
    [['Put a triangle on top.',
      'A triangle sits on top, a little wider than the square. Look at that, it’s a house!'], 'M380 480 L600 270 L820 480 Z'],
    [['Add a door and windows.',
      'Rectangles make good doors, and small squares make good windows. Two windows for me. How many rooms does your house have?'], 'M550 820 L550 660 L650 660 L650 820', 'M465 530 L535 530 L535 600 L465 600 Z', 'M665 530 L735 530 L735 600 L665 600 Z'],
    [['Draw a tree.',
      'A tall oval on top of a thin rectangle. That’s all a tree needs. Draw a whole forest if you feel like it.'], oval(210, 590, 110, 130), 'M190 719 L190 820 L230 820 L230 719'],
    [['Draw the ground.',
      'One long line along the bottom, so nothing floats away. You just made a whole picture out of shapes!'], 'M50 820 L190 820', 'M230 820 L430 820', 'M770 820 L950 820']
  ],
  fills: [[circle(230, 230, 100), '#ffd24d'], ['M430 480 L770 480 L770 820 L430 820 Z', '#ffe7c2'], ['M380 480 L600 270 L820 480 Z', '#f0506e'],
    ['M550 820 L550 660 L650 660 L650 820 Z', '#b0754a'], ['M465 530 L535 530 L535 600 L465 600 Z M665 530 L735 530 L735 600 L665 600 Z', '#6cc7f5'],
    ['M190 700 L190 820 L230 820 L230 700 Z', '#b0754a'], [oval(210, 590, 110, 130), '#6cc36c']] },

{ id: 'ball', name: 'Shade a ball', path: 'skills', level: 2, bg: '#ffd98a',
  yours: 'Is it a beach ball, a planet, or something else?',
  steps: [
    [['Draw a big circle.',
      'Let’s start with a big circle. Go round slowly, and turn your paper if it helps. Right now it looks flat, like a coin. We’ll fix that.'], circle(500, 430, 260)],
    [['Draw a small oval for the shine.',
      'Pretend there’s a lamp up here on the left. Where the light hits, it’s so bright that we leave a white spot. Mark it with a small oval.'], oval(395, 325, 52, 40)],
    [['Shade the far side.',
      'The light can’t reach the other side, so it gets darker. Fill it with soft, slanted lines that all lean the same way.'], shade(500, 430, 260, 235, -115, 34)],
    [['Make the edge darker.',
      'Go over just the edge again, with lines closer together. Dark at the edge, light near the lamp. That’s the whole trick!'], shade(500, 430, 260, 252, -45, 17)],
    [['Add a shadow on the ground.',
      'Last, a flat oval underneath for the shadow. Now it’s a real ball! What kind is yours? Add stripes or spots if you like.'], oval(560, 730, 230, 36), 'M400 722 L720 722', 'M385 738 L735 738']
  ],
  fills: [[oval(560, 730, 230, 36), '#cbb48c'], [circle(500, 430, 260), '#d63a55'], [circle(478, 408, 228), '#ea5068'], [circle(452, 382, 185), '#f56f80'], [circle(425, 355, 125), '#ff97a0'], [oval(395, 325, 52, 40), '#fff']] },

{ id: 'apple', name: 'Shade an apple', path: 'skills', level: 3, bg: '#c5e8a0',
  yours: 'Is somebody living in it? A little worm, maybe?',
  steps: [
    [['Draw a round apple.',
      'Start at the dip on top. Go out and around, down to the bottom, and back up the other side. Real apples are lumpy, so yours can be too.'], 'M500 300 C440 240 270 250 260 450 C255 650 400 810 500 755 C600 810 745 650 740 450 C730 250 560 240 500 300 Z'],
    [['Add a stem and a leaf.',
      'A bendy stem grows out of the dip. Then one leaf, pointed at both ends, with a line down the middle. Want two leaves? Go for it.'], 'M500 300 Q488 220 535 150', 'M508 235 C555 165 660 165 700 205 C655 270 560 280 508 235 Z', 'M508 235 Q600 215 700 205'],
    [['Draw a tall oval for the shine.',
      'Just like the ball, our lamp is up on the left. Draw a tall, thin oval there and keep it white. That makes the apple look shiny.'], oval(345, 430, 28, 60)],
    [['Shade the dark side.',
      'Now soft, slanted lines on the side away from the light. Make them lean the same way, like grass in the wind.'], shade(500, 515, 235, 222, -90, 30)],
    [['Make the edge darker.',
      'A second layer, only near the edge. If your hand gets tired, shake it out. Artists do that all the time.'], shade(500, 515, 235, 230, -35, 16)],
    [['Add a shadow underneath.',
      'A flat oval under the apple, so it sits on something. There! It looks good enough to eat. Please don’t eat the paper.'], oval(550, 800, 210, 28)]
  ],
  fills: [[oval(550, 800, 210, 28), '#97b776'], ['M500 300 C440 240 270 250 260 450 C255 650 400 810 500 755 C600 810 745 650 740 450 C730 250 560 240 500 300 Z', '#cf3048'],
    [oval(475, 490, 196, 205), '#e8485c'], [oval(440, 465, 145, 155), '#f36a78'], [oval(345, 430, 28, 60), '#fff'], ['M508 235 C555 165 660 165 700 205 C655 270 560 280 508 235 Z', '#5dbb63']] },

{ id: 'cat', name: 'Cat', path: 'animals', level: 1, bg: '#ffb4a2',
  yours: 'Could your cat use a hat?',
  steps: [
    [['Draw a wide oval for the head.',
      'Let’s start with the head. It’s wider than it is tall, like a squashed ball. Leave some room above it, because ears are coming.'], oval(500, 380, 230, 185)],
    [['Add two pointy ears.',
      'Each ear is a triangle with no bottom. Start on the head, go up to a point, and come back down. Cats hear everything, so make them nice and big.'], both('M318 267 L305 110 L440 201')],
    [['Draw the eyes and nose.',
      'Two tall ovals for the eyes, with a good gap between them. Then a tiny triangle nose, a little lower, right in the middle.'], both(dot(415, 370, 22, 32)), '*M478 428 Q500 420 522 428 Q514 455 500 460 Q486 455 478 428 Z'],
    [['Add a mouth and whiskers.',
      'From the nose, two little hooks, one each way. That’s the smile. Then long whiskers, starting on the cheeks. Try to pull them quickly.'], both('M500 460 Q496 498 452 486'), both('M330 415 L190 392'), both('M332 450 L200 470')],
    [['Draw the body.',
      'The cat is sitting, so the body is narrow at the top and wide at the bottom, like a pear. Start under the chin on each side.'], 'M375 536 C290 640 260 780 300 890 L700 890 C740 780 710 640 625 536'],
    [['Draw two front paws.',
      'Two upside-down U shapes at the bottom, side by side. Paws are easy. Claws are tucked in, thankfully.'], 'M405 890 C405 800 495 800 495 890', 'M505 890 C505 800 595 800 595 890'],
    [['Add a tail and stripes.',
      'The tail curls up from one side. Then a few short stripes on the head. Or spots! Or no marks at all. It’s your cat.'], 'M712 850 C860 870 910 710 830 630 C795 595 755 620 785 655 C835 710 800 775 717 772', 'M500 200 L500 262', both('M452 208 L460 256')]
  ],
  fills: [['M712 850 C860 870 910 710 830 630 C795 595 755 620 785 655 C835 710 800 775 717 772 Z', '#f79a3e'],
    ['M375 536 C290 640 260 780 300 890 L700 890 C740 780 710 640 625 536 Z', '#f79a3e'],
    ['M405 890 C405 800 495 800 495 890 Z M505 890 C505 800 595 800 595 890 Z', '#fff1dc'],
    [both('M318 267 L305 110 L440 201 Z').join(' '), '#f79a3e'], [oval(500, 380, 230, 185), '#ffae57'], [oval(500, 480, 105, 62), '#fff1dc']] },

{ id: 'fish', name: 'Fish', path: 'animals', level: 1, bg: '#8fdcf2',
  yours: 'Stripes, dots, zigzags? Your fish, your rules!',
  steps: [
    'Outline',
    [['Draw a lemon shape.',
      'A fish body is a lot like a lemon. One curve over the top, one curve underneath, and they meet in a point at each end.'], 'M190 490 C290 270 620 270 730 480 C620 700 290 700 190 490 Z'],
    [['Add a wide tail.',
      'Start small where the lemon ends, then open out wide, like a fan. Close it with a line that bends in.'], 'M728 476 C790 400 850 345 900 330 C865 430 865 540 900 640 C850 625 790 560 728 484'],
    [['Draw a big round eye.',
      'One circle near the front, and a dark dot inside. Leave a bit of white around the dot. It makes the fish look wide awake.'], circle(335, 440, 44), dot(345, 445, 20)],
    [['Add a mouth and a face line.',
      'A small smile near the tip. Then one long curve, from top to bottom, just behind the eye. That’s where the face ends.'], 'M222 540 Q275 570 312 536', 'M448 334 Q510 485 448 637'],
    [['Add two fins.',
      'One fin on top and one below. Mine are round. Yours can be pointy, wavy or enormous. The fish will swim just fine.'], 'M430 328 C450 200 590 200 640 372', 'M450 640 C470 740 560 745 590 626'],
    'Shading',
    [['Shade under the tummy.',
      'Sunlight comes from above the water, so the bottom of the fish is darker. Soft, slanted lines along the tummy, following the curve.'], hatch('M274 591 C413 691 642 656 730 480 C660 570 560 610 450 610 C390 612 330 605 274 591', 18)],
    [['Shade the tail and bottom fin.',
      'Same lines on the lower half of the tail, and on the fin underneath. Press lightly. You can always add more.'], hatch('M735 490 C790 560 850 625 900 640 C880 590 872 550 868 500 Z', 18), hatch('M450 640 C470 740 560 745 590 626 C540 645 490 650 450 640', 18)],
    'Pattern',
    [['Add some scales.',
      'Little curves, all facing the same way, like letter Cs turned around. Just a few will do. Our eyes fill in the rest.'], 'M540 395 Q580 425 540 455', 'M540 475 Q580 505 540 535', 'M620 435 Q660 465 620 495', 'M620 515 Q655 540 622 565', 'M540 555 Q576 580 542 605'],
    [['Blow some bubbles!',
      'Bubbles go up, so start near the mouth and climb. Big ones, small ones, as many as you like.'], circle(150, 340, 26), circle(105, 245, 18), circle(165, 160, 36)]
  ],
  fills: [['M728 480 C790 400 850 345 900 330 C865 430 865 540 900 640 C850 625 790 560 728 480 Z', '#ff7f6b'],
    ['M430 328 C450 200 590 200 640 372 L640 420 L430 420 Z M450 640 C470 740 560 745 590 626 L590 560 L450 560 Z', '#ff7f6b'],
    ['M190 490 C290 270 620 270 730 480 C620 700 290 700 190 490 Z', '#ffd24d'],
    ['M190 490 C255 350 390 315 448 334 Q510 485 448 637 C370 660 250 620 190 490 Z', '#ffb03a'],
    [circle(335, 440, 44), '#fff'], [[circle(150, 340, 26), circle(105, 245, 18), circle(165, 160, 36)].join(' '), '#d8f4fc']] },

{ id: 'cupcake', name: 'Cupcake', path: 'cute', level: 1, bg: '#ffc2dd',
  yours: 'What flavor is yours?',
  steps: [
    [['Draw the paper cup.',
      'Start with the cup. The top is wider than the bottom, so the sides lean in a little as they go down.'], 'M290 560 L355 880 L645 880 L710 560 Z'],
    [['Draw a cloud of frosting.',
      'The frosting is a puffy cloud. Start at one edge of the cup, bump, bump, bump over the top, and land on the other edge.'], 'M290 560 C210 540 210 430 310 425 C290 330 390 285 440 320 C460 250 540 250 560 320 C610 285 710 330 690 425 C790 430 790 540 710 560'],
    [['Put a cherry on top.',
      'A round cherry, right at the top, with a thin stem that bends. Not a cherry person? Put anything you like up there.'], circle(500, 218, 52), 'M508 168 Q525 110 590 95'],
    [['Draw stripes on the cup.',
      'Two lines down the cup, leaning in just like the sides do. That makes it look like folded paper.'], both('M390 562 L425 878')],
    [['Add a face.',
      'Two small eyes and a smile, right in the middle. Suddenly our cupcake is somebody! Sleepy, silly or grumpy also works.'], both(dot(445, 680, 15, 20)), 'M468 720 Q500 755 532 720'],
    [['Add sprinkles.',
      'Short little lines, pointing every which way. Messy is exactly right here. You can’t have too many sprinkles.'], 'M330 480 L360 500', 'M430 395 L455 370', 'M560 390 L585 412', 'M640 470 L665 450', 'M490 480 L520 465', 'M405 510 L435 515', 'M575 510 L600 495']
  ],
  fills: [['M290 560 L355 880 L645 880 L710 560 Z', '#7fd6c8'], ['M390 562 L425 878 L575 878 L610 562 Z', '#a9e8dd'],
    ['M290 560 C210 540 210 430 310 425 C290 330 390 285 440 320 C460 250 540 250 560 320 C610 285 710 330 690 425 C790 430 790 540 710 560 Z', '#ff8fbd'],
    [circle(500, 218, 52), '#e8394f']] },

{ id: 'icecream', name: 'Ice cream', path: 'cute', level: 1, bg: '#b9ecdf',
  yours: 'Pick your two favorite flavors!',
  steps: [
    [['Draw a pointy cone.',
      'Two long lines that meet at the bottom, like a big letter V. Leave plenty of room above, because we’re not stopping at one scoop.'], 'M360 512 L500 910 L640 512'],
    [['Draw a drippy scoop.',
      'Go up and over in a big dome. Then come back along the bottom with wavy drips. It’s melting, so let’s be quick!'], 'M330 500 C300 300 700 300 670 500 C640 545 610 480 570 515 C540 545 500 490 460 515 C420 545 380 480 330 500 Z'],
    [['Add another scoop.',
      'One more dome, sitting on the first one. It starts and ends on the scoop below. Want a third? I won’t tell anybody.'], 'M372 388 C370 190 630 190 628 388'],
    [['Draw the waffle lines.',
      'Two slanted lines one way, then two the other way, so they cross. The gaps in between look like little diamonds.'], both('M384 580 L572 706'), both('M419 680 L537 806')],
    [['Add a tiny face.',
      'Two eyes and a small curved smile on the bottom scoop. Keep them close together. Close together looks extra cute.'], both(dot(445, 418, 14, 19)), 'M475 446 Q500 470 525 446'],
    [['Add a topping.',
      'I’m putting a heart at the very top, and a few sprinkles. You could add a cherry, a cookie or a tiny flag.'], 'M500 238 C420 185 455 115 500 155 C545 115 580 185 500 238 Z', 'M430 305 L450 328', 'M545 285 L570 300', 'M490 325 L515 312']
  ],
  fills: [['M360 512 L500 910 L640 512 Z', '#eeb56b'], ['M372 420 C370 190 630 190 628 420 Z', '#fff0c9'], ['M330 500 C300 300 700 300 670 500 C640 545 610 480 570 515 C540 545 500 490 460 515 C420 545 380 480 330 500 Z', '#ff9cc4'],
    ['M500 238 C420 185 455 115 500 155 C545 115 580 185 500 238 Z', '#e8394f']] },

{ id: 'mushroom', name: 'Mushroom', path: 'cute', level: 1, bg: '#ffb9a8',
  yours: 'Who lives under this mushroom?',
  steps: [
    [['Draw a wide cap.',
      'Start with the cap. It’s like a big umbrella: high and round on top, and nearly flat along the bottom.'], 'M180 500 C190 170 810 170 820 500 C820 565 180 565 180 500 Z'],
    [['Draw a chubby stem.',
      'The stem starts under the cap and gets wider on the way down. Round off the bottom, like a sack of flour.'], 'M385 548 C395 650 365 740 345 800 C335 885 665 885 655 800 C635 740 605 650 615 548'],
    [['Add round spots.',
      'Circles all over the cap. Some big, some small, wherever you like. Stars or hearts would look great too.'], circle(370, 370, 56), circle(585, 325, 44), circle(700, 445, 38), circle(505, 465, 30), circle(265, 475, 24)],
    [['Draw a sleepy face.',
      'Two little curves for closed eyes, and a tiny smile. Shhh! Our mushroom is taking a nap.'], both('M428 680 Q448 702 468 680'), 'M482 722 Q500 738 518 722'],
    [['Add tall grass.',
      'Grass is just quick lines that start at the bottom and bend at the top. A few on each side. Add a snail if you want company.'], 'M150 860 Q165 800 140 750', 'M180 860 Q190 790 225 740', 'M215 860 Q225 820 265 795', 'M850 860 Q835 800 860 750', 'M820 860 Q810 790 775 740', 'M785 860 Q775 820 735 795']
  ],
  fills: [['M385 548 C395 650 365 740 345 800 C335 885 665 885 655 800 C635 740 605 650 615 548 Z', '#fff1dc'], ['M180 500 C190 170 810 170 820 500 C820 565 180 565 180 500 Z', '#e8485c'],
    [[circle(370, 370, 56), circle(585, 325, 44), circle(700, 445, 38), circle(505, 465, 30), circle(265, 475, 24)].join(' '), '#fff'], [both(oval(415, 722, 24, 15)).join(' '), '#ffc0c0']] },

{ id: 'rocket', name: 'Rocket', path: 'adventure', level: 1, bg: '#a9b8ff',
  yours: 'Where is your rocket going?',
  steps: [
    [['Draw a tall, pointy rocket.',
      'Start at the very tip. Curve out and down on one side, then do the same on the other. Join them with a flat line at the bottom.'], 'M500 100 C640 230 660 480 610 700 L390 700 C340 480 360 230 500 100 Z'],
    [['Add two curved lines.',
      'One curve near the top for the nose cone, and one near the bottom. Curved lines make the rocket look round, not flat.'], 'M397 260 Q500 310 603 260', 'M376 625 Q500 660 624 625'],
    [['Draw a round window.',
      'A circle inside a circle. That’s a thick window, so the astronaut stays nice and safe. Want to draw somebody looking out?'], circle(500, 420, 72), circle(500, 420, 48)],
    [['Add two fins.',
      'The fins start halfway down the side, swing out, and come back in near the bottom. Do one side, then its twin.'], both('M363 510 C270 570 230 680 240 800 L390 700')],
    [['Draw the fire.',
      'Whoosh! One big pointy flame, and a smaller one inside it. Fire never holds still, so any wiggly shape works.'], 'M425 702 C390 800 450 830 500 920 C550 830 610 800 575 702', 'M465 702 C450 770 480 790 500 830 C520 790 550 770 535 702'],
    [['Fill the sky.',
      'Stars, big and small. I made mine with four points. Add planets, moons, or a very surprised alien.'], 'M190 190 L205 235 L250 250 L205 265 L190 310 L175 265 L130 250 L175 235 Z', 'M800 300 L818 352 L870 370 L818 388 L800 440 L782 388 L730 370 L782 352 Z', circle(270, 420, 12), circle(730, 170, 14), circle(850, 600, 12)]
  ],
  fills: [['M425 702 C390 800 450 830 500 920 C550 830 610 800 575 702 Z', '#ff8a3c'], ['M465 702 C450 770 480 790 500 830 C520 790 550 770 535 702 Z', '#ffd84d'],
    [both('M363 510 C270 570 230 680 240 800 L390 700 Z').join(' '), '#f0506e'],
    ['M500 100 C640 230 660 480 610 700 L390 700 C340 480 360 230 500 100 Z', '#fff'], ['M500 100 C560 155 588 210 603 260 Q500 310 397 260 C412 210 440 155 500 100 Z', '#f0506e'],
    ['M376 625 Q500 660 624 625 L610 700 L390 700 Z', '#f0506e'], [circle(500, 420, 72), '#ffd84d'], [circle(500, 420, 48), '#6cc7f5'],
    ['M190 190 L205 235 L250 250 L205 265 L190 310 L175 265 L130 250 L175 235 Z M800 300 L818 352 L870 370 L818 388 L800 440 L782 388 L730 370 L782 352 Z', '#ffd84d']] },

{ id: 'butterfly', name: 'Butterfly', path: 'animals', level: 2, bg: '#d5b8ff',
  yours: 'Try colors no butterfly has ever had!',
  steps: [
    [['Draw the head and body.',
      'A small circle, and under it a long, thin body that ends in a point. We start in the middle, so both sides have the same space.'], circle(500, 290, 55), 'M476 340 C450 460 460 640 500 720 C540 640 550 460 524 340'],
    [['Add two curly feelers.',
      'Start at the top of the head, go up and out, and finish with a little curl. One left, one right.'], both('M478 240 C460 160 400 120 355 145 C325 165 345 205 375 190')],
    [['Draw two big wings.',
      'The top wings are like giant flower petals. Start at the body, swing up and out, and come back. Then try to match it on the other side.'], both('M465 430 C390 220 130 170 120 350 C115 500 300 570 460 530')],
    [['Add two smaller wings.',
      'The bottom wings are smaller and hang down. If your two sides don’t match, no problem. Butterflies flap, so they never look even anyway.'], both('M462 545 C330 560 200 640 250 770 C305 880 460 780 482 660')],
    [['Add a tiny face.',
      'Two dots and a little curve. It’s a very small face, so use the very tip of your pencil.'], both(dot(480, 285, 7, 11)), 'M482 308 Q500 325 518 308'],
    [['Decorate the wings.',
      'Here’s the fun part. I’m drawing circles. You can pick any shape you like. Just draw the same thing on both sides.'], both(oval(250, 370, 65, 60)), both(circle(365, 450, 26)), both(circle(345, 700, 38))],
    [['Add stripes on the body.',
      'A few short lines across the body, and our butterfly is ready to fly.'], 'M462 450 L538 450', 'M460 520 L540 520', 'M467 590 L533 590']
  ],
  fills: [[both('M465 430 C390 220 130 170 120 350 C115 500 300 570 460 530 Z').join(' '), '#ff8c5a'], [both('M462 545 C330 560 200 640 250 770 C305 880 460 780 482 660 Z').join(' '), '#ffb84d'],
    [both(oval(250, 370, 65, 60)).join(' '), '#ffe08a'], [both(circle(365, 450, 26)).join(' '), '#fff'], [both(circle(345, 700, 38)).join(' '), '#ff8c5a'],
    ['M476 340 C450 460 460 640 500 720 C540 640 550 460 524 340 Z', '#7a5bd0'], [circle(500, 290, 55), '#ffe3cc']] },

{ id: 'bunny', name: 'Bunny', path: 'animals', level: 2, bg: '#bfe8a8',
  yours: 'What is your bunny’s name? Write it underneath!',
  steps: [
    [['Draw a round head.',
      'We’ll start with the head, a wide circle. Leave lots of paper above it. You’ll see why in a second!'], oval(500, 420, 190, 160)],
    [['Add two long ears.',
      'Up, up, up, around, and back down. Two tall ears, a bit wider in the middle. One can flop over if you like that better.'], both('M405 281 C320 60 440 10 484 260')],
    [['Draw the inside of the ears.',
      'The same shape again, just smaller, inside each ear. That’s the soft, pink part.'], both('M425 262 C375 120 430 90 458 248')],
    [['Draw the eyes and nose.',
      'Two tall ovals for the eyes. Then a small, wide nose between them, a little lower down.'], both(dot(425, 405, 20, 28)), dot(500, 445, 20, 14)],
    [['Add a mouth and whiskers.',
      'Two little hooks under the nose, then two whiskers on each cheek. Bunnies wiggle their noses all day long, you know.'], both('M500 459 Q496 494 460 484'), both('M365 445 L265 432'), both('M368 472 L275 488')],
    [['Draw the body.',
      'The body is like a big egg, tucked under the head. Start under the cheeks and curve out. Stop before the bottom, to leave room for feet.'], 'M405 560 C290 630 270 770 322 862', 'M595 560 C710 630 730 770 678 862', 'M478 884 L522 884'],
    [['Add two big feet.',
      'Two long ovals, lying on their sides. Bunnies have huge feet. It’s how they jump so far.'], both(oval(395, 890, 92, 46))],
    [['Draw arms and a heart.',
      'Two bent lines for the arms, and a heart in the middle. Your bunny could hold a carrot, a book or a balloon instead.'], both('M372 620 C350 720 400 760 452 728'), 'M500 790 C400 720 440 640 500 685 C560 640 600 720 500 790 Z']
  ],
  fills: [['M405 560 C290 630 270 770 322 862 L395 890 L605 890 L678 862 C730 770 710 630 595 560 Z', '#f6e6d8'],
    [both('M405 281 C320 60 440 10 484 260 Z').join(' '), '#f6e6d8'], [both('M425 262 C375 120 430 90 458 248 Z').join(' '), '#ffb3c4'], [oval(500, 420, 190, 160), '#fdf3ea'],
    [both(oval(395, 890, 92, 46)).join(' '), '#fdf3ea'], [both(oval(375, 455, 32, 20)).join(' '), '#ffc9d4'], ['M500 790 C400 720 440 640 500 685 C560 640 600 720 500 790 Z', '#f0506e']] },

{ id: 'puppy', name: 'Puppy', path: 'animals', level: 2, bg: '#ffd98a',
  yours: 'What is written on the tag?',
  steps: [
    [['Draw the head.',
      'Round and wide on top, then a bit narrower toward the chin. A little like an egg standing on its small end.'], 'M330 320 C330 160 670 160 670 320 C670 470 600 540 500 540 C400 540 330 470 330 320 Z'],
    [['Add two floppy ears.',
      'The ears start at the top of the head and flop down the sides. They’re long and round at the end, like socks.'], both('M368 247 C270 190 195 310 220 430 C236 505 315 480 338 385')],
    [['Draw the eyes and nose.',
      'Two tall eyes. Then a big, wide nose right in the middle. A puppy’s nose is its superpower, so don’t make it too small.'], both(dot(425, 325, 21, 28)), dot(500, 395, 38, 26)],
    [['Add a smile and tongue.',
      'A short line down from the nose, then a curve each way. Under that, a tongue hanging out. It’s one happy puppy.'], 'M500 421 L500 452', both('M500 452 Q462 492 425 455'), 'M474 474 C468 535 532 535 526 474'],
    [['Draw a collar and tag.',
      'One curved line under the chin, and a small circle hanging from the middle. The curve shows us that the neck is round.'], 'M400 522 Q500 610 600 522', circle(500, 594, 28)],
    [['Draw the body.',
      'Start at the collar on each side and go down, getting wider. Then one flat line across the bottom. Good dog. Sit!'], 'M385 508 C320 620 300 770 320 890 L680 890 C700 770 680 620 615 508'],
    [['Add paws and a tail.',
      'Two upside-down U shapes for the paws. Then a pointy, curved tail on one side. Add little wiggle lines if it’s wagging.'], 'M400 890 C400 800 495 800 495 890', 'M505 890 C505 800 600 800 600 890', 'M690 800 C800 780 850 690 815 610 C780 660 740 700 684 712'],
    [['Add a patch.',
      'I’m drawing one big patch around an eye. You can put patches anywhere, or cover the whole puppy in spots.'], 'M515 325 C515 240 640 235 640 330 C640 405 540 400 515 325 Z']
  ],
  fills: [['M690 800 C800 780 850 690 815 610 C780 660 740 700 684 712 Z', '#c98a55'], ['M385 508 C320 620 300 770 320 890 L680 890 C700 770 680 620 615 508 Z', '#f0c794'],
    ['M400 890 C400 800 495 800 495 890 Z M505 890 C505 800 600 800 600 890 Z', '#fff4e3'],
    ['M385 508 L400 522 Q500 610 600 522 L615 508 Q500 570 385 508 Z', '#4aa8e0'],
    ['M330 320 C330 160 670 160 670 320 C670 470 600 540 500 540 C400 540 330 470 330 320 Z', '#f9dcb2'],
    [both('M368 247 C270 190 195 310 220 430 C236 505 315 480 338 385 C325 330 335 285 368 247 Z').join(' '), '#a9693c'], ['M515 325 C515 240 640 235 640 330 C640 405 540 400 515 325 Z', '#c98a55'],
    ['M474 474 C468 535 532 535 526 474 Q513 466 500 452 Q487 466 474 474 Z', '#ff8b98'], [circle(500, 594, 28), '#ffd24d']] },

{ id: 'turtle', name: 'Turtle', path: 'animals', level: 2, bg: '#9fe3cf',
  yours: 'Give every piece of the shell its own color!',
  steps: [
    'Outline',
    [['Draw a big dome.',
      'The shell is half a circle, like a hill. Start on one side, go up and over, and come down on the other. Don’t start too close to the edge of your paper.'], 'M230 600 C240 320 640 320 660 600'],
    [['Add a band under the shell.',
      'Right below it, a long, thin shape with round ends, like a stick of gum. It sticks out a bit on both sides.'], 'M230 600 C175 600 175 660 230 660 L660 660 C715 660 715 600 660 600 Z'],
    [['Draw the head and neck.',
      'The neck comes out by the shell, goes up, around for a round head, and back down. He’s peeking out to see what you’re doing.'], 'M642 520 C700 500 690 390 780 375 C880 360 915 460 875 530 C840 590 770 580 703 625'],
    [['Add legs and a tail.',
      'Two short, chunky legs, and a tiny pointed tail at the back. No need to rush. He never does.'], 'M270 660 C255 780 270 800 330 800 C390 800 395 770 385 660', 'M510 660 C500 770 510 800 570 800 C630 800 640 770 625 660', 'M196 634 L95 690 L216 660'],
    [['Add an eye and a smile.',
      'One eye near the front of the face, and a little smile under it. We see him from the side, so one eye is enough.'], dot(805, 445, 15, 21), 'M815 510 Q850 520 872 490'],
    'Shading',
    [['Shade one side of the shell.',
      'The sun is up on the left again. So the other side of the shell gets soft, slanted lines, and suddenly it’s round!'], hatch('M556 432 C620 480 655 540 660 600 L430 600 C520 590 570 530 556 432', 18)],
    [['Shade the legs and neck.',
      'A few lines down the back of each leg, and under the chin. The shell blocks the light there.'], hatch('M340 662 L385 660 C395 770 390 800 330 800 C360 780 350 720 340 662', 15), hatch('M580 662 L625 660 C640 770 630 800 570 800 C600 780 590 720 580 662', 15), hatch('M703 625 C770 580 840 590 875 530 C820 562 760 560 685 585', 14)],
    'Pattern',
    [['Draw a shape on the shell.',
      'A shape with six sides, right in the middle of the shell. Bees use this shape too! It doesn’t have to be perfect.'], 'M385 440 L505 440 L560 520 L510 598 L380 598 L330 520 Z'],
    [['Join the corners to the edge.',
      'Short lines from the corners out to the edge of the shell. Now you have empty spaces. Fill them with any pattern you like!'], 'M385 440 L352 419', 'M505 440 L540 420', 'M330 520 L252 510', 'M560 520 L638 510']
  ],
  fills: [['M270 640 C255 780 270 800 330 800 C390 800 395 770 385 640 Z M510 640 C500 770 510 800 570 800 C630 800 640 770 625 640 Z M196 634 L95 690 L216 660 Z', '#8ccf5f'],
    ['M642 520 C700 500 690 390 780 375 C880 360 915 460 875 530 C840 590 770 580 703 625 L640 620 Z', '#8ccf5f'],
    ['M230 600 C240 320 640 320 660 600 Z', '#3f9e75'], ['M385 440 L505 440 L560 520 L510 598 L380 598 L330 520 Z', '#6cc394'],
    ['M230 600 C175 600 175 660 230 660 L660 660 C715 660 715 600 660 600 Z', '#ffd98a']] },

{ id: 'owl', name: 'Owl', path: 'birds', level: 2, bg: '#c4b7f0',
  yours: 'What time is it? Add a moon or a sun!',
  steps: [
    'Outline',
    [['Draw a big egg shape.',
      'Owls are mostly fluff, so the body is one big egg. A little narrower at the top, wide and round at the bottom.'], 'M500 190 C300 190 260 390 270 560 C280 740 380 830 500 830 C620 830 720 740 730 560 C740 390 700 190 500 190 Z'],
    [['Add two ear tufts.',
      'Two pointy triangles on top. They look like ears, but they’re just feathers. An owl’s real ears are hidden.'], both('M345 245 L290 125 L440 197')],
    [['Draw two huge eyes.',
      'Two big circles, nearly touching. Owls need giant eyes to see at night, so really go for it.'], both(circle(407, 380, 88))],
    [['Add the dark dots and beak.',
      'A big dark dot in each eye. I put mine a bit toward the middle. Move them and your owl looks somewhere else! Then a small triangle beak.'], both(dot(420, 385, 38)), 'M468 455 L532 455 L500 520 Z'],
    [['Draw the wings.',
      'One wing on each side, folded. Start near the middle of the body, swing out, and come back in near the bottom.'], both('M270 500 C170 600 200 750 335 757 C320 690 300 600 270 500')],
    [['Give the owl a branch.',
      'Two long curved lines for the branch, and small ovals for the toes, holding on. Leaves, a moon, a second owl? You choose.'], 'M80 880 Q250 850 397 846', 'M487 843 L513 843', 'M603 846 Q750 850 920 880', 'M80 940 Q500 885 920 940', both(oval(420, 850, 22, 32)), both(oval(465, 852, 22, 32))],
    'Shading',
    [['Shade the bottom of the owl.',
      'The moon is shining from above, so it’s darkest down by the toes. Fill the bottom of the egg with soft, slanted lines.'], hatch('M335 757 C380 812 440 830 500 830 C560 830 620 812 665 757 C600 780 550 785 500 785 C450 785 400 780 335 757', 15)],
    [['Shade the wings.',
      'A few lines at the bottom of each wing. See how the wings start to sit on top of the body?'], hatch('M228 640 C215 700 260 752 335 757 C322 700 312 660 302 620 C290 650 260 660 228 640', 16).flatMap(both)],
    'Pattern',
    [['Draw feathers on the tummy.',
      'Little scallops in a row, like smiles holding hands. Then a second row. Keep going if you want an extra fluffy owl.'], 'M400 580 Q425 625 450 580 Q475 625 500 580 Q525 625 550 580 Q575 625 600 580', 'M425 660 Q450 705 475 660 Q500 705 525 660 Q550 705 575 660']
  ],
  fills: [['M80 880 Q500 805 920 880 L920 940 Q500 885 80 940 Z', '#9a6a45'], [both('M345 245 L290 125 L440 197 Z').join(' '), '#8a5a3c'],
    ['M500 190 C300 190 260 390 270 560 C280 740 380 830 500 830 C620 830 720 740 730 560 C740 390 700 190 500 190 Z', '#b98058'], [oval(500, 650, 150, 150), '#f3d9b5'],
    [both('M270 500 C170 600 200 750 335 757 C320 690 300 600 270 500 Z').join(' '), '#8a5a3c'], [both(circle(407, 380, 88)).join(' '), '#fff6df'], ['M468 455 L532 455 L500 520 Z', '#ffb03a'],
    [[...both(oval(420, 850, 22, 32)), ...both(oval(465, 852, 22, 32))].join(' '), '#ffb03a']] },

{ id: 'unicorn', name: 'Unicorn', path: 'adventure', level: 3, bg: '#ffc9ec',
  yours: 'How many colors can you fit in the mane?',
  steps: [
    [['Draw the head.',
      'Wide and round at the top, a bit narrower on the way down, and round again at the bottom. Leave space above for something special.'], 'M350 380 C350 220 650 220 650 380 C650 450 625 490 620 540 C610 640 390 640 380 540 C375 490 350 450 350 380 Z'],
    [['Add the horn.',
      'Here it is! Two long lines that start on top of the head and meet in a point. Make it as tall as you like. Taller means more magic.'], 'M462 263 L500 60 L538 263'],
    [['Draw two ears.',
      'One ear on each side of the horn. They’re like leaves: round at the sides, with a point at the top.'], both('M372 312 C310 260 305 180 330 145 C390 165 425 215 432 270')],
    [['Draw eyes with lashes.',
      'Two tall eyes, set wide apart. Then two quick little lines on the outside of each one for lashes.'], both(dot(425, 420, 23, 33)), both('M404 400 L372 384'), both('M401 420 L368 416')],
    [['Add the nose and smile.',
      'One curve across the face, like a hill. Under it, two small dots to breathe through, and a gentle smile.'], 'M383 520 Q500 455 617 520', both(dot(458, 548, 9, 12)), 'M462 580 Q500 606 538 580'],
    [['Draw a bouncy mane.',
      'Three big, bouncy bumps down each side, like clouds. Wavy, curly, braided? It’s your unicorn, so you’re the hairdresser.'], both('M349 350 C240 340 215 440 270 490 C190 520 190 620 262 645 C215 710 265 775 330 755 C400 740 415 670 392 583')],
    [['Draw the shoulders and legs.',
      'The shoulders come out from under the mane. Then straight down for two front legs, and one line across the bottom.'], both('M338 753 C315 810 310 870 318 935 L440 935 C445 880 440 840 428 800'), 'M440 935 L560 935'],
    [['Add horn lines and stars.',
      'Small curved lines on the horn make it look twisted. Then sprinkle some magic around. I’m drawing stars.'], 'M473 205 Q500 222 527 205', 'M483 150 Q500 164 517 150', both('M150 260 L163 300 L205 313 L163 326 L150 366 L137 326 L95 313 L137 300 Z')]
  ],
  fills: [['M392 583 C415 670 400 740 330 755 C315 810 310 870 318 935 L682 935 C690 870 685 810 670 755 C600 740 585 670 608 583 Z', '#fff'],
    [both('M349 350 C240 340 215 440 270 490 C190 520 190 620 262 645 C215 710 265 775 330 755 C400 740 415 670 392 583 L380 540 L350 420 Z').join(' '), '#b58cf0'],
    [both('M349 350 C240 340 215 440 270 490 C300 510 350 500 372 480 L350 420 Z').join(' '), '#ff8fc7'], [both('M262 645 C215 710 265 775 330 755 C400 740 415 670 392 583 C360 640 310 655 262 645 Z').join(' '), '#6fcdf0'],
    [both('M372 312 C310 260 305 180 330 145 C390 165 425 215 432 270 Z').join(' '), '#ffd3e8'],
    ['M350 380 C350 220 650 220 650 380 C650 450 625 490 620 540 C610 640 390 640 380 540 C375 490 350 450 350 380 Z', '#fff'],
    ['M383 520 Q500 455 617 520 C625 640 375 640 383 520 Z', '#ffe0ee'], ['M462 263 L500 60 L538 263 Z', '#ffd24d'],
    [both('M150 260 L163 300 L205 313 L163 326 L150 366 L137 326 L95 313 L137 300 Z').join(' '), '#ffd24d']] },

{ id: 'dinosaur', name: 'Dinosaur', path: 'adventure', level: 3, bg: '#ffe27a',
  yours: 'Nobody knows what color dinosaurs really were. You decide!',
  steps: [
    'Outline',
    [['Draw a rounded head.',
      'This dinosaur has a very long neck, so start high up on the page. The head is round, a bit longer at the front.'], 'M650 260 C630 130 800 110 855 180 C905 245 860 310 765 305'],
    [['Draw the neck, back and tail.',
      'One long ride! Down the neck, over the back like a hill, and out to the tip of the tail. Take a breath and go slowly.'], 'M650 260 C645 370 610 420 530 425 C400 400 290 450 240 550 C200 620 140 650 60 640'],
    [['Draw the front of the neck.',
      'From under the chin, one line down the front of the neck to the chest. A long neck was handy for reaching leaves.'], 'M765 305 C740 420 770 540 700 640'],
    [['Add four strong legs.',
      'Two thick legs in front of us, like tree trunks. The other two are on the far side, so we only see a little bit of them.'], 'M700 640 L705 850 L600 850 L595 720', 'M405 720 L400 850 L295 850 L290 690', 'M595 722 L575 722 L575 820 L600 820', 'M405 722 L425 722 L425 820 L401 820'],
    [['Draw the tummy and tail.',
      'A round line between the legs for the tummy. Then join the tip of the tail to the back leg. Now he’s all closed up.'], 'M575 722 Q500 745 425 722', 'M60 640 C140 720 230 720 290 690'],
    [['Draw the face.',
      'One eye, one tiny dot for the nose, and a big smile. Don’t worry, this one only eats salad.'], dot(765, 200, 15, 20), dot(848, 212, 6, 7), 'M785 262 Q835 278 868 242'],
    [['Add plates along the back.',
      'Triangles, all the way down the back. Mine are pointy. Yours can be round, or huge, or tiny.'], 'M640 345 L560 330 L596 407', 'M560 424 L500 345 L470 420', 'M440 422 L370 355 L355 447', 'M330 460 L245 420 L262 517', 'M235 560 L150 545 L190 612'],
    'Shading',
    [['Shade the tummy and tail.',
      'It’s darkest underneath, where the sun can’t get in. Slanted lines under the tail, along the tummy, and down the front of the neck.'], hatch('M400 690 Q500 715 590 690 L575 722 Q500 745 425 722 Z', 13), hatch('M60 640 C140 720 230 720 290 690 C240 690 160 685 60 640', 14), hatch('M765 305 C740 420 770 540 700 640 C722 540 705 420 730 300', 18)],
    [['Shade the legs.',
      'Shade one side of each big leg. The two legs at the back are in shadow, so fill those in all the way.'], hatch('M665 700 L700 640 L705 850 L670 850 Z', 17), hatch('M370 730 L405 720 L400 850 L365 850 Z', 17), hatch('M577 722 L595 722 L600 820 L577 820 Z', 10), hatch('M405 722 L423 722 L423 820 L401 820 Z', 10)],
    'Pattern',
    [['Add spots and toes.',
      'Circles on the back, and little bumps for toes. Maybe yours had stripes or feathers? Nobody was there to check!'], circle(400, 530, 32), circle(490, 500, 22), circle(480, 600, 28), circle(580, 540, 26), 'M625 850 Q640 822 655 850 Q670 822 685 850', 'M315 850 Q330 822 345 850 Q360 822 375 850']
  ],
  fills: [['M640 345 L560 330 L596 407 Z M560 424 L500 345 L470 420 Z M440 422 L370 355 L355 447 Z M330 460 L245 420 L262 517 Z M235 560 L150 545 L190 612 Z', '#ff8c5a'],
    ['M575 700 L575 820 L620 820 L620 700 Z M380 700 L380 820 L425 820 L425 700 Z', '#4ea65e'],
    ['M650 260 C630 130 800 110 855 180 C905 245 860 310 765 305 C740 420 770 540 700 640 L705 850 L600 850 L595 722 L575 722 Q500 745 425 722 L405 722 L400 850 L295 850 L290 690 C230 720 140 720 60 640 C140 650 200 620 240 550 C290 450 400 400 530 425 C610 420 645 370 650 260 Z', '#7ccf7a'],
    [[circle(400, 530, 32), circle(490, 500, 22), circle(480, 600, 28), circle(580, 540, 26)].join(' '), '#4ea65e']] },

{ id: 'castle', name: 'Castle', path: 'adventure', level: 3, bg: '#a8dcff',
  yours: 'Who is waving from the window?',
  steps: [
    [['Draw two tall towers.',
      'Two tall rectangles, with a wide space between them. That space is where the rest of the castle goes.'], both('M150 890 L150 420 L330 420 L330 890 Z')],
    [['Add pointy roofs.',
      'A triangle on each tower, a little wider than the tower itself. The rain slides right off.'], both('M115 420 L240 210 L365 420 Z')],
    [['Draw the wall.',
      'Between the towers: up, across, down, across, like square teeth. Guards used to hide behind the high parts.'], 'M330 600 L330 550 L379 550 L379 600 L427 600 L427 550 L476 550 L476 600 L524 600 L524 550 L573 550 L573 600 L621 600 L621 550 L670 550 L670 600', 'M330 890 L670 890'],
    [['Add a middle tower.',
      'This tower stands behind the wall, so we only see the top of it. Two lines up, one across, and a tall roof.'], 'M427 550 L427 370 L573 370 L573 550', 'M395 370 L500 150 L605 370 Z'],
    [['Draw a big door.',
      'Straight sides and a round top. Two lines down it for the planks, and a dot for the handle. Knock, knock!'], 'M420 890 L420 770 C420 660 580 660 580 770 L580 890', 'M473 890 L473 695', 'M527 890 L527 695', dot(552, 800, 8)],
    [['Add windows.',
      'A tall window in each tower, round at the top. And one circle in the middle. Add more if your castle has a lot of guests.'], both('M212 580 L212 520 C212 480 268 480 268 520 L268 580 Z'), circle(500, 445, 32)],
    [['Fly some flags.',
      'A thin line up from each roof, and a small triangle at the top. What’s the sign of your kingdom? Put it on the flags.'], both('M240 210 L240 110 L170 137 L240 165'), 'M500 150 L500 50 L575 77 L500 105'],
    [['Add a few bricks.',
      'Just a few little rectangles, here and there. We don’t need to draw every brick. A few tell the whole story.'], both('M180 680 L235 680 L235 712 L180 712 Z'), both('M245 770 L300 770 L300 802 L245 802 Z'), both('M355 660 L400 660 L400 690 L355 690 Z')]
  ],
  fills: [['M427 590 L427 370 L573 370 L573 590 Z', '#e6d6f5'], ['M330 600 L330 550 L379 550 L379 600 L427 600 L427 550 L476 550 L476 600 L524 600 L524 550 L573 550 L573 600 L621 600 L621 550 L670 550 L670 890 L330 890 Z', '#d9c3ef'],
    [both('M150 890 L150 420 L330 420 L330 890 Z').join(' '), '#efe3fa'], [both('M115 420 L240 210 L365 420 Z').join(' ') + ' M395 370 L500 150 L605 370 Z', '#ff7fae'],
    ['M420 890 L420 770 C420 660 580 660 580 770 L580 890 Z', '#b0754a'], [both('M212 580 L212 520 C212 480 268 480 268 520 L268 580 Z').join(' ') + ' ' + circle(500, 445, 32), '#5fb7ea'],
    [both('M240 210 L240 110 L170 137 L240 165 Z').join(' ') + ' M500 150 L500 50 L575 77 L500 105 Z', '#ffc93c'], [[...both('M180 680 L235 680 L235 712 L180 712 Z'), ...both('M245 770 L300 770 L300 802 L245 802 Z'), ...both('M355 660 L400 660 L400 690 L355 690 Z')].join(' '), '#c6abe2']] },

/* ---------- birds ---------- */
{ id: 'hummingbird', name: 'Hummingbird', path: 'birds', level: 2, bg: '#bfe9d0',
  yours: 'Real ones sparkle green, blue and pink. Mix them all!',
  steps: [
    'Outline',
    [['Draw the head and back.', 'Start at the beak, go up over a small round head, then make one long slope down for the back.'], 'M665 315 C650 240 560 230 520 290 C470 360 380 470 330 640'],
    [['Draw the round tummy.', 'Start under the beak. Puff the chest out, then curve in toward the tail.'], 'M668 340 C670 440 620 560 500 620 C450 645 400 655 370 660'],
    [['Add a long beak and an eye.', 'The beak is almost as long as the body. It works like a straw holder for a very long tongue.'], 'M665 315 L840 268 L668 340', dot(612, 312, 14, 17)],
    [['Draw the big wing.', 'One wide leaf shape, reaching up and back. Hummingbird wings beat about fifty times a second!'], 'M505 312 C440 200 300 110 130 90 C150 230 260 400 445 394'],
    [['Peek the other wing out behind.', 'We only see the top of it, because the first wing is in front.'], 'M530 277 C520 180 440 80 350 40 C335 80 332 115 337 155'],
    [['Draw the tail.', 'A few pointy feathers, like a little fan.'], 'M330 640 L240 800 L290 785 L312 830 L348 785 L370 660'],
    [['Give it a flower.', 'A tall oval for the opening, then two lines that come together behind it. Snack time!'], oval(860, 268, 20, 62), 'M867 208 L955 256', 'M867 328 L955 280'],
    'Shading',
    [['Shade under the tummy.', 'The light comes from above, so the bottom of the body is darker.'], hatch('M640 480 C600 570 540 605 500 620 C450 645 400 655 370 660 L345 620 C450 610 560 570 640 480', 14)],
    [['Shade the back wing.', 'A few lines here push it behind the front wing.'], hatch('M530 277 C520 180 440 80 350 40 C335 80 332 115 337 155 C420 200 470 250 505 300', 17)],
    'Pattern',
    [['Add long wing feathers.', 'Lines that start at the shoulder and spread out, like fingers.'], 'M478 340 Q340 240 185 130', 'M470 358 Q330 290 200 215', 'M460 376 Q360 345 270 300'],
    [['Add throat and chest feathers.', 'A curve for the bright throat patch, then small smiles below it.'], 'M560 262 C560 340 600 395 662 402', 'M480 440 Q500 465 520 440 Q540 465 560 440 Q580 465 600 440', 'M440 510 Q460 535 480 510 Q500 535 520 510 Q540 535 560 510']
  ],
  fills: [['M530 277 C520 180 440 80 350 40 C335 80 332 115 337 155 C420 200 470 250 505 312 Z', '#7fc7b4'], ['M330 640 L240 800 L290 785 L312 830 L348 785 L370 660 Z', '#2f7f86'],
    ['M665 315 C650 240 560 230 520 290 C470 360 380 470 330 640 L370 660 C400 655 450 645 500 620 C620 560 670 440 668 340 Z', '#43b581'], ['M668 340 C670 440 620 560 500 620 C450 645 400 655 370 660 C480 590 540 480 600 390 Z', '#eaf5e4'],
    ['M560 262 C560 340 600 395 662 402 L668 340 L665 315 C655 260 600 235 560 262 Z', '#e8447a'], ['M560 262 C600 235 655 260 665 315 L600 345 C575 320 562 290 560 262 Z', '#43b581'], ['M505 312 C440 200 300 110 130 90 C150 230 260 400 445 394 Z', '#a5e0cf'],
    ['M867 208 L955 256 L955 280 L867 328 Z', '#ff8fc0'], [oval(860, 268, 20, 62), '#e63f78'], ['M665 315 L840 268 L668 340 Z', '#5a4a66']] },

{ id: 'flamingo', name: 'Flamingo', path: 'birds', level: 2, bg: '#b9e8ec',
  yours: 'Flamingos turn pink from the food they eat. What color would yours be?',
  steps: [
    'Outline',
    [['Draw the fluffy body.', 'Like a big leaf lying on its side. Leave the left end open. The neck goes there.'], 'M345 452 C430 390 560 390 650 450 C720 500 780 520 830 505 C790 600 680 650 560 640 C470 635 400 610 345 565'],
    [['Draw the bendy neck.', 'Two lines that travel together, like a road shaped like an S.'], 'M345 452 C315 440 305 415 318 390 C350 330 440 270 398 185', 'M345 565 C250 560 220 450 258 370 C290 310 370 270 335 215'],
    [['Draw the head.', 'A small round bump over the top, and a short curve below.'], 'M398 185 C385 120 300 110 270 160', 'M335 215 C310 225 285 218 268 205'],
    [['Add the beak and eye.', 'The beak bends down like a banana. That shape helps it scoop food upside down!'], 'M270 160 C220 165 190 200 190 252 C215 257 240 235 268 205', 'M212 188 Q222 212 238 230', dot(322, 165, 11, 14)],
    [['Draw one long leg.', 'Two straight lines, then a flat foot. Long legs are for wading.'], 'M540 641 L540 900', 'M566 641 L566 900', 'M540 900 L465 928 L590 928 L566 900'],
    [['Tuck up the other leg.', 'It bends in the middle, like a sideways V. Standing on one leg is a flamingo rest.'], 'M622 637 L668 724 L566 760', 'M650 630 L706 736 L566 786'],
    [['Draw the wing.', 'One big scoop across the body, coming to a point near the tail.'], 'M420 475 C450 590 620 610 755 535 C690 530 640 500 600 465'],
    'Shading',
    [['Shade under the body.', 'Follow the belly with soft slanted lines.'], hatch('M360 575 C400 610 470 635 560 640 C680 650 770 600 810 540 C740 610 560 630 420 560 L345 555', 14)],
    [['Shade the side of the neck.', 'Just a few lines on the left. Now it looks round, like a tube.'], hatch('M335 565 C250 560 220 450 258 370 C270 345 300 320 320 300 C290 350 270 390 275 440 C280 500 300 540 345 555', 15)],
    'Pattern',
    [['Add wing feathers.', 'Small smiles in rows. They can be messy. Feathers are messy!'], 'M455 490 Q475 520 500 490 Q525 520 550 490 Q575 520 600 490', 'M490 535 Q515 565 540 535 Q565 565 590 535 Q615 565 640 535'],
    [['Draw rings of water.', 'Long flat curves around the foot. Now your flamingo is in a lake.'], 'M330 925 Q390 905 445 915', 'M610 915 Q690 905 745 930', 'M390 965 Q530 990 680 965']
  ],
  fills: [['M540 641 L540 900 L465 928 L590 928 L566 900 L566 641 Z', '#ff9d8a'], ['M622 637 L668 724 L566 760 L566 786 L706 736 L650 630 Z', '#ff9d8a'],
    ['M345 452 C430 390 560 390 650 450 C720 500 780 520 830 505 C790 600 680 650 560 640 C470 635 400 610 345 565 C250 560 220 450 258 370 C290 310 370 270 335 215 C310 225 285 218 268 205 L270 160 C300 110 385 120 398 185 C440 270 350 330 318 390 C305 415 315 440 345 452 Z', '#ff8fb5'],
    ['M420 475 C450 590 620 610 755 535 C690 530 640 500 600 465 C540 430 470 440 420 475 Z', '#ff6c9d'], ['M270 160 C220 165 190 200 190 252 C215 257 240 235 268 205 Z', '#fff1dc'], ['M212 188 C196 208 190 230 190 252 C208 256 224 246 238 230 Q222 212 212 188 Z', '#4a3a55']] },

/* ---------- more animals ---------- */
{ id: 'panda', name: 'Panda face', path: 'animals', level: 1, bg: '#c9ecb4',
  yours: 'Give your panda a bow, a hat, or some bamboo to munch.',
  steps: [
    'Outline',
    [['Draw a big wide circle.', 'Wider than it is tall, like a squished ball. Panda cheeks are huge!'], oval(500, 520, 330, 290)],
    [['Add two round ears.', 'One bump on each side of the top. Both the same size, if you can.'], both('M232 351 C130 300 150 140 260 140 C330 140 365 200 350 262')],
    [['Draw two eye patches.', 'Tilted beans, leaning out at the bottom. They make every panda look a little sleepy.'], both('M405 425 C455 435 462 495 432 545 C400 595 320 600 300 550 C285 500 345 415 405 425 Z')],
    [['Put an eye in each patch.', 'A circle, with a dot inside. Leave a white ring so the eye shows up in the dark patch.'], both(circle(388, 495, 34)), both(dot(392, 495, 17))],
    [['Add the nose and smile.', 'A wide oval nose, a short line down, then two little smiles side by side.'], dot(500, 590, 40, 26), 'M500 616 L500 648', 'M435 645 Q467 692 500 648 Q533 692 565 645'],
    'Shading',
    [['Fill the ears and patches.', 'Lots of lines, close together. This is the dark fur that makes it a panda.'], hatch('M232 351 C130 300 150 140 260 140 C330 140 365 200 350 262 C300 280 260 310 232 351', 13).flatMap(both), hatch('M300 550 C290 510 320 460 350 440 L352 510 L395 535 L432 545 C400 595 320 600 300 550', 13).flatMap(both)],
    [['Shade under the chin.', 'A thin moon of shading along the bottom. Now the face is round like a ball.'], hatch('M230 690 C300 780 400 810 500 810 C600 810 700 780 770 690 C690 755 600 775 500 775 C400 775 310 755 230 690', 14)],
    'Pattern',
    [['Add soft fur.', 'Tiny quick flicks on the forehead and the cheeks. Fur grows out from the nose.'], 'M470 270 L478 305', 'M500 262 L500 302', 'M530 270 L522 305', both('M205 545 L240 550'), both('M210 585 L245 582'), both('M222 625 L255 614')]
  ],
  fills: [[both('M232 351 C130 300 150 140 260 140 C330 140 365 200 350 262 Z').join(' '), '#5d566b'], [oval(500, 520, 330, 290), '#ffffff'], [both(oval(275, 625, 42, 26)).join(' '), '#ffc1cf'],
    [both('M405 425 C455 435 462 495 432 545 C400 595 320 600 300 550 C285 500 345 415 405 425 Z').join(' '), '#5d566b'], [both(circle(388, 495, 34)).join(' '), '#ffffff']] },

{ id: 'frog', name: 'Frog', path: 'animals', level: 1, bg: '#ffe08a',
  yours: 'Frogs come in green, blue, red and even gold. Pick yours!',
  steps: [
    'Outline',
    [['Draw a wide head.', 'Like a potato lying down. Frogs have wide heads because they have wide mouths.'], 'M250 430 C250 330 350 300 500 300 C650 300 750 330 750 430 C750 540 640 590 500 590 C360 590 250 540 250 430 Z'],
    [['Add two eye bumps on top.', 'Two hills. Frogs can hide under water with only their eyes peeking out.'], both('M299 338 C270 215 440 195 440 303')],
    [['Draw the eyes.', 'A circle in each bump, then a big dark dot.'], both(circle(370, 284, 38)), both(dot(374, 284, 20))],
    [['Add a giant smile.', 'All the way across! Then two tiny dots above it for the nose.'], 'M330 465 Q500 575 670 465', both(dot(472, 400, 7))],
    [['Draw the body.', 'Two curves down from the head, like holding a big ball.'], both('M345 563 C300 660 310 780 370 850')],
    [['Draw the back legs.', 'A round hill on each side. Those are folded up jumping legs, ready to go.'], both('M322 640 C190 630 150 790 235 855'), both('M235 855 Q150 850 130 885 Q180 910 235 888 Q300 910 370 850')],
    [['Draw the front feet.', 'Two arms, then three round toes each.'], both('M455 690 Q450 780 470 850'), both('M370 850 Q375 890 408 872 Q425 902 445 872 Q478 890 470 850'), 'M470 850 L530 850'],
    'Shading',
    [['Shade under the head.', 'The head makes a shadow on the body. Slanted lines, just below the chin.'], hatch('M345 563 C390 585 440 590 500 590 C560 590 610 585 655 563 L668 600 C600 635 400 635 332 600', 14)],
    [['Shade the back legs.', 'Darker near the ground, empty at the top.'], hatch('M190 740 C180 790 200 830 235 855 L330 850 L318 790 C270 810 220 790 190 740', 15).flatMap(both)],
    'Pattern',
    [['Add spots.', 'Circles and blobs, any size. No two frogs match.'], oval(500, 340, 26, 14), both(oval(285, 420, 16, 22)), both(oval(235, 715, 26, 20)), both(oval(275, 765, 14, 12))],
    [['Add a round tummy line.', 'One curve across the chest, and a few small ones below it.'], 'M455 700 Q500 725 545 700', 'M462 750 Q500 772 538 750', 'M466 800 Q500 820 534 800']
  ],
  fills: [[both('M322 640 C190 630 150 790 235 855 Q150 850 130 885 Q180 910 235 888 Q300 910 370 850 Z').join(' '), '#5cb85f'], ['M345 563 C300 660 310 780 370 850 Q375 890 408 872 Q425 902 445 872 Q478 890 470 850 L530 850 Q522 890 555 872 Q575 902 592 872 Q625 890 630 850 C690 780 700 660 655 563 Z', '#7bcf72'],
    ['M455 690 Q450 780 470 850 L530 850 Q550 780 545 690 C540 640 460 640 455 690 Z', '#eaf7c4'], [both('M299 338 C270 215 440 195 440 303 Z').join(' '), '#7bcf72'], ['M250 430 C250 330 350 300 500 300 C650 300 750 330 750 430 C750 540 640 590 500 590 C360 590 250 540 250 430 Z', '#7bcf72'],
    [both(circle(370, 284, 38)).join(' '), '#ffffff'], [both(oval(305, 485, 30, 18)).join(' '), '#ffb3a5']] },

/* ---------- Christmas ---------- */
{ id: 'stocking', name: 'Christmas stocking', path: 'christmas', level: 1, bg: '#bfe3f5',
  yours: 'Write your name on the top! What is hiding inside?',
  steps: [
    'Outline',
    [['Draw the fluffy top.', 'A long pillow with round ends. Leave some room above it for presents.'], 'M330 190 L650 190 C685 190 685 300 650 300 L330 300 C295 300 295 190 330 190 Z'],
    [['Draw the sock.', 'Straight down, out to the toe, around, and back up. Like a big letter J, turned around.'], 'M350 300 L350 590 C350 650 230 670 190 750 C150 850 250 910 350 880 C480 840 630 770 630 650 L630 300'],
    [['Add the toe and heel.', 'One curve near the toe and one at the back. These are the patches that keep it from wearing out.'], 'M232 700 C305 720 335 800 305 887', 'M630 590 C540 590 495 680 539 795'],
    [['Hang it up.', 'A small loop at the corner. Now it can hang by the fireplace.'], 'M640 190 C660 110 735 140 668 208'],
    [['Fill it with treats.', 'A candy cane and a present, poking out of the top. Or draw what you wish for!'], 'M385 190 L385 115 C385 35 505 35 505 115 L468 115 C468 80 422 80 422 115 L422 190', 'M530 190 L530 115 L615 115 L615 190', 'M572 115 L572 190'],
    'Shading',
    [['Shade the bottom edge.', 'Follow the bottom of the foot with soft slanted lines.'], hatch('M195 800 C200 890 280 900 350 880 C480 840 630 770 630 650 C600 740 500 790 380 830 C300 855 230 850 195 800', 15)],
    [['Shade under the fluffy top.', 'The top sticks out, so it makes a small shadow on the sock.'], hatch('M350 300 L630 300 L630 335 L350 335', 14)],
    'Pattern',
    [['Add stripes and a zigzag.', 'Two straight lines, then a zigzag between two more. Any pattern works here.'], 'M350 380 L630 380', 'M350 420 L630 420', 'M350 510 L397 465 L443 510 L490 465 L537 510 L583 465 L630 510', 'M350 550 L630 550'],
    [['Stripe the candy cane.', 'Short slanted lines all the way along.'], 'M385 160 L422 140', 'M385 120 L422 108', 'M402 72 L432 92', 'M445 56 L446 88', 'M490 76 L460 97']
  ],
  fills: [['M350 300 L350 590 C350 650 230 670 190 750 C150 850 250 910 350 880 C480 840 630 770 630 650 L630 300 Z', '#e0405a'], ['M232 700 C305 720 335 800 305 887 C240 890 160 840 190 750 Q202 722 232 700 Z', '#3fa268'], ['M630 590 C540 590 495 680 539 795 C595 760 630 710 630 650 Z', '#3fa268'],
    ['M350 380 L630 380 L630 420 L350 420 Z', '#ffffff'], ['M385 190 L385 115 C385 35 505 35 505 115 L468 115 C468 80 422 80 422 115 L422 190 Z', '#ff9eae'], ['M530 190 L530 115 L615 115 L615 190 Z', '#ffd24d'], ['M330 190 L650 190 C685 190 685 300 650 300 L330 300 C295 300 295 190 330 190 Z', '#ffffff']] },

{ id: 'tree', name: 'Christmas tree', path: 'christmas', level: 1, bg: '#ffd1d6',
  yours: 'Every light can be a different color.',
  steps: [
    'Outline',
    [['Draw a star.', 'Five points, near the top of the page. A wobbly star still shines!'], 'M500 40 L522 92 L578 96 L535 132 L549 187 L500 157 L451 187 L465 132 L422 96 L478 92 Z'],
    [['Draw the top branches.', 'A triangle with a bumpy bottom, like a skirt.'], 'M494 162 L370 360 Q402 388 435 362 Q467 390 500 362 Q533 390 565 362 Q598 388 630 360 L506 162'],
    [['Draw the middle branches.', 'The same shape, a bit wider. It starts under the first one.'], 'M415 375 L290 560 Q332 592 374 562 Q416 592 458 562 Q500 592 542 562 Q584 592 626 562 Q668 592 710 560 L585 375'],
    [['Draw the bottom branches.', 'The widest one. Look, it’s a tree!'], 'M345 577 L210 760 Q258 797 307 763 Q355 797 403 763 Q452 797 500 763 Q548 797 597 763 Q645 797 693 763 Q742 797 790 760 L655 577'],
    [['Add the trunk and presents.', 'A short trunk, and a box on each side. Put a ribbon down the middle.'], 'M445 782 L445 930', 'M555 782 L555 930', 'M445 930 L555 930', 'M260 830 L400 830 L400 930 L260 930 Z', 'M330 830 L330 930', 'M600 815 L750 815 L750 930 L600 930 Z', 'M675 815 L675 930'],
    'Shading',
    [['Shade one side of the tree.', 'Pretend the light comes from the left. Shade the right edge of every layer.'], hatch('M545 225 L630 360 Q598 388 565 362 C575 320 565 270 545 225', 14), hatch('M610 412 L710 560 Q668 592 626 562 C645 510 635 460 610 412', 15), hatch('M685 618 L790 760 Q742 797 693 763 C715 720 710 670 685 618', 15)],
    [['Shade the trunk.', 'It’s dark up under the branches.'], hatch('M445 785 L555 785 L555 850 L445 850', 14)],
    'Pattern',
    [['Hang the lights.', 'One droopy curve across each layer, like a jump rope.'], 'M426 270 Q500 325 574 270', 'M350 470 Q500 540 650 470', 'M276 670 Q500 750 724 670'],
    [['Add ornaments.', 'Circles all over. Big, small, as many as you want.'], circle(462, 335, 16), circle(542, 338, 16), circle(400, 525, 20), circle(500, 440, 18), circle(595, 528, 20), circle(330, 725, 22), circle(445, 645, 20), circle(565, 650, 20), circle(500, 745, 14), circle(665, 728, 22)]
  ],
  fills: [['M445 770 L555 770 L555 930 L445 930 Z', '#a06b45'], ['M335 555 L345 577 L210 760 Q258 797 307 763 Q355 797 403 763 Q452 797 500 763 Q548 797 597 763 Q645 797 693 763 Q742 797 790 760 L655 577 L665 555 Z', '#3f9b62'], ['M405 355 L415 375 L290 560 Q332 592 374 562 Q416 592 458 562 Q500 592 542 562 Q584 592 626 562 Q668 592 710 560 L585 375 L595 355 Z', '#4cae70'],
    ['M500 155 L370 360 Q402 388 435 362 Q467 390 500 362 Q533 390 565 362 Q598 388 630 360 Z', '#5cc080'], ['M500 40 L522 92 L578 96 L535 132 L549 187 L500 157 L451 187 L465 132 L422 96 L478 92 Z', '#ffd24d'], ['M260 830 L400 830 L400 930 L260 930 Z', '#7cc4f0'], ['M600 815 L750 815 L750 930 L600 930 Z', '#c39bf0']] },

{ id: 'snowman', name: 'Snowman', path: 'christmas', level: 2, bg: '#a9d4f2',
  yours: 'Snow isn’t just white. Try light blue in the shadows.',
  steps: [
    'Outline',
    [['Draw the hat brim.', 'A long flat smile with thick ends. The whole snowman hangs down from here.'], 'M350 195 Q500 255 650 195 Q642 163 610 172 Q500 215 390 172 Q358 163 350 195 Z'],
    [['Draw the tall hat.', 'Two lines up, a curve across the top, and a band above the brim.'], 'M410 180 L400 50 Q500 22 600 50 L590 180', 'M407 128 Q500 165 593 128'],
    [['Draw the round face.', 'Just the two sides. The hat and the scarf hide the rest.'], both('M375 208 C345 265 355 320 408 360')],
    [['Wrap a scarf around.', 'A curved band under the face, then one end hanging down.'], 'M408 360 Q500 430 592 360 L606 405 Q500 475 394 405 Z', 'M515 439 L548 575 L605 562 L570 425'],
    [['Draw the middle snowball.', 'Two round sides and a curve at the bottom.'], both('M394 405 C295 450 300 610 415 640'), 'M415 640 Q500 668 585 640'],
    [['Draw the biggest snowball.', 'The one at the bottom holds everything up, so make it wide.'], 'M385 628 C215 670 215 920 395 930 L605 930 C785 920 785 670 615 628'],
    [['Give your snowman a face.', 'Two dark dots, a carrot nose, and a smile.'], both(dot(450, 282, 14)), 'M490 300 L588 318 L494 332 Z', 'M445 342 Q500 385 555 342'],
    [['Add stick arms and buttons.', 'A long line with two little twigs, on each side. Then three buttons.'], both('M318 505 L165 400'), both('M218 436 L195 350'), both('M218 436 L140 442'), dot(465, 520, 13), dot(465, 590, 13), dot(500, 730, 14)],
    'Shading',
    [['Shade the snowballs.', 'Follow the bottom of each ball, a bit more on the right.'], hatch('M300 850 C330 915 370 928 395 930 L605 930 C700 925 750 840 735 760 C690 860 560 900 440 890 C380 885 330 875 300 850', 16), hatch('M360 610 Q385 634 415 640 Q500 668 585 640 C650 620 680 560 678 520 C655 580 600 620 520 625 C460 628 400 625 360 610', 14)],
    [['Shade the hat.', 'Dark on the right side. Black hats still have a light side.'], hatch('M540 32 Q575 38 600 50 L590 180 L545 195', 13)],
    'Pattern',
    [['Decorate the scarf.', 'Stripes across, and a fringe at the end.'], 'M440 380 L430 425', 'M500 395 L500 440', 'M560 380 L572 422', 'M528 490 L586 477', 'M538 532 L596 520', 'M556 575 L560 600', 'M576 570 L581 595', 'M598 565 L604 590'],
    [['Let it snow.', 'Dots all over the sky. Big ones look close, small ones look far away.'], dot(130, 150, 12), dot(250, 260, 8), dot(220, 90, 8), dot(780, 110, 12), dot(870, 230, 8), dot(730, 260, 8), dot(110, 620, 9), dot(890, 640, 12)]
  ],
  fills: [['M385 628 C215 670 215 920 395 930 L605 930 C785 920 785 670 615 628 Z', '#ffffff'], ['M394 405 C295 450 300 610 415 640 Q500 668 585 640 C700 610 705 450 606 405 Z', '#ffffff'], ['M375 208 C345 265 355 320 408 360 Q500 430 592 360 C645 320 655 265 625 208 Z', '#ffffff'],
    ['M410 180 L400 50 Q500 22 600 50 L590 180 Z', '#5a4a72'], ['M407 128 Q500 165 593 128 L590 185 Q500 215 410 185 Z', '#e0405a'], ['M350 195 Q500 255 650 195 Q642 163 610 172 Q500 215 390 172 Q358 163 350 195 Z', '#5a4a72'], ['M515 439 L548 575 L605 562 L570 425 Z', '#e0405a'], ['M408 360 Q500 430 592 360 L606 405 Q500 475 394 405 Z', '#f05d72'], ['M490 300 L588 318 L494 332 Z', '#ff9440']] },

/* ---------- Halloween ---------- */
{ id: 'pumpkin', name: 'Jack-o’-lantern', path: 'halloween', level: 1, bg: '#b9a7ec',
  yours: 'Make the eyes glow yellow, like there is a candle inside.',
  steps: [
    'Outline',
    [['Draw a wide, bumpy pumpkin.', 'Wider than it is tall, with small dents at the top and bottom.'], 'M500 345 C440 300 360 320 330 350 C180 310 100 450 100 590 C100 760 220 870 350 830 C400 870 460 860 500 840 C540 860 600 870 650 830 C780 870 900 760 900 590 C900 450 820 310 670 350 C640 320 560 300 500 345 Z'],
    [['Add a curly stem.', 'Two lines that bend the same way, with a flat end.'], 'M455 318 C465 270 445 225 405 200 L470 170 C520 205 540 260 545 318'],
    [['Draw triangle eyes and a nose.', 'Two big triangles and one little one. Scary or silly? Tilt them to decide.'], both('M300 545 L360 425 L430 545 Z'), 'M470 595 L500 545 L530 595 Z'],
    [['Draw a big grin.', 'One curve for the top and a deeper one for the bottom, like half a watermelon.'], 'M250 615 Q500 705 750 615 Q700 785 500 785 Q300 785 250 615 Z'],
    [['Add three teeth.', 'Little squares. Two hang from the top and one stands on the bottom.'], both('M370 648 L370 692 L420 698 L420 656'), 'M470 783 L470 735 L530 735 L530 783'],
    'Shading',
    [['Draw the ribs.', 'Curved lines at the top and bottom, in the dents. They stop when they reach the face.'], both('M440 325 Q410 360 402 405'), both('M330 350 Q270 400 250 470'), both('M350 830 Q318 812 300 785')],
    [['Shade the bottom.', 'Slanted lines along the bottom make it look heavy and round.'], hatch('M125 690 C160 810 250 860 350 830 C400 870 460 860 500 840 C540 860 600 870 650 830 C750 860 840 810 875 690 C830 780 740 810 650 800 C550 835 450 835 350 800 C260 810 170 780 125 690', 16)],
    'Pattern',
    [['Add a vine and a leaf.', 'A curly line like a pig’s tail, and a leaf with a line in the middle.'], 'M545 300 C620 250 640 180 700 200 C750 220 720 270 690 250 C665 230 700 190 750 180', 'M400 290 C340 300 280 270 260 210 C330 200 390 230 412 268', 'M400 290 Q340 250 285 226']
  ],
  fills: [['M455 350 C465 270 445 225 405 200 L470 170 C520 205 540 260 545 350 Z', '#6aa84f'], ['M400 290 C340 300 280 270 260 210 C330 200 390 230 412 268 Z', '#7cc36a', 3], ['M500 345 C440 300 360 320 330 350 C180 310 100 450 100 590 C100 760 220 870 350 830 C400 870 460 860 500 840 C540 860 600 870 650 830 C780 870 900 760 900 590 C900 450 820 310 670 350 C640 320 560 300 500 345 Z', '#ff9440'],
    [both('M300 545 L360 425 L430 545 Z').join(' ') + ' M470 595 L500 545 L530 595 Z M250 615 Q500 705 750 615 Q700 785 500 785 Q300 785 250 615 Z', '#ffe27a'], [both('M370 648 L370 692 L420 698 L420 656 Z').join(' ') + ' M470 783 L470 735 L530 735 L530 783 Z', '#ff9440']] },

{ id: 'ghost', name: 'Friendly ghost', path: 'halloween', level: 1, bg: '#f7b267',
  yours: 'Who says ghosts are white? Try mint, pink or glow in the dark green.',
  steps: [
    'Outline',
    [['Draw a tall hill.', 'Up, around and down. Leave the bottom open.'], 'M250 800 L270 420 C270 260 340 130 500 130 C660 130 730 260 730 420 L750 800'],
    [['Add a wavy bottom.', 'Five bumps, like a row of smiles.'], 'M250 800 Q300 865 350 800 Q400 865 450 800 Q500 865 550 800 Q600 865 650 800 Q700 865 750 800'],
    [['Draw big eyes and a mouth.', 'Two tall ovals and a round mouth. This ghost is saying boo!'], both(dot(425, 365, 32, 48)), dot(500, 490, 36, 46)],
    [['Add little arms.', 'Two small loops, reaching out for candy.'], both('M335 520 C300 625 380 655 415 570')],
    'Shading',
    [['Shade the right side.', 'Long soft lines down one side. The other side stays bright.'], hatch('M690 260 C725 320 730 380 730 420 L750 800 Q725 832 700 832 C715 640 715 420 690 260', 16)],
    [['Add folds.', 'A few lines going up from the bumps, like a bed sheet.'], 'M350 800 L362 690', 'M450 800 L455 720', 'M550 800 L548 700', 'M650 800 L640 710'],
    'Pattern',
    [['Fill the sky.', 'A bat on each side and a few stars. A bat is two wings and two pointy ears.'], both('M80 270 Q110 225 145 255 L155 232 L168 250 L181 232 L191 255 Q226 225 256 270 Q225 262 205 292 Q168 272 131 292 Q111 262 80 270 Z'), both('M150 480 L150 530'), both('M125 505 L175 505'), both('M95 690 L95 730'), both('M75 710 L115 710')]
  ],
  fills: [['M250 800 L270 420 C270 260 340 130 500 130 C660 130 730 260 730 420 L750 800 Q700 865 650 800 Q600 865 550 800 Q500 865 450 800 Q400 865 350 800 Q300 865 250 800 Z', '#ffffff'], [both(oval(365, 455, 32, 20)).join(' '), '#ffc1cf'],
    [both('M80 270 Q110 225 145 255 L155 232 L168 250 L181 232 L191 255 Q226 225 256 270 Q225 262 205 292 Q168 272 131 292 Q111 262 80 270 Z').join(' '), '#6d5a8f', 3]] },

/* ---------- Thanksgiving ---------- */
{ id: 'turkey', name: 'Turkey', path: 'thanksgiving', level: 2, bg: '#ffdf9e',
  yours: 'Make every feather a different color. You could write what you’re thankful for on them.',
  steps: [
    'Outline',
    [['Draw a round body.', 'One circle, a bit below the middle. The feathers need all that space on top.'], circle(500, 620, 170)],
    [['Draw a big fan of feathers.', 'Start with the one in the middle. Then add three on each side, like flower petals.'], FAN.map(a => plume(a))],
    [['Add the eyes and beak.', 'Two dots, and a small triangle pointing down.'], both(dot(460, 555, 15, 18)), 'M468 592 L532 592 L500 640 Z'],
    [['Add the wattle.', 'That’s the wobbly red part that hangs by the beak. Yes, it really has a name!'], 'M524 606 C575 640 560 712 532 706 C508 700 522 660 510 628'],
    [['Draw the wings.', 'One curve on each side, like arms on hips.'], both('M345 555 C420 590 425 690 368 726')],
    [['Give it feet.', 'A line down and three toes, twice.'], both('M445 782 L445 855'), both('M445 855 L405 890'), both('M445 855 L445 898'), both('M445 855 L485 890')],
    'Shading',
    [['Shade the bottom of the body.', 'A moon shape of soft lines, down low.'], hatch('M345 690 C380 770 440 790 500 790 C560 790 620 770 655 690 C610 735 560 750 500 750 C440 750 390 735 345 690', 14)],
    [['Shade between the feathers.', 'A few lines close to the body. The feathers fade into the dark there.'], FAN.flatMap(a => [-6, 0, 6].map(b => `~M${polar(182, a + b)} L${polar(b ? 225 : 245, a + b * .9)}`))],
    'Pattern',
    [['Decorate every feather.', 'A line down the middle and a V near the tip. Then make up your own.'], FAN.flatMap(a => [`M${polar(265, a)} L${polar(385, a)}`, `M${polar(355, a - 6)} L${polar(325, a)} L${polar(355, a + 6)}`])],
    [['Add tummy feathers.', 'Small smiles in two rows.'], 'M440 700 Q455 722 470 700 Q485 722 500 700', 'M440 740 Q460 762 480 740 Q500 762 520 740 Q540 762 560 740']
  ],
  fills: [...FAN.map((a, i) => [plume(a) + ' Z', ['#e8604c', '#f59a3e', '#ffcf4d', '#d9486a', '#ffcf4d', '#f59a3e', '#e8604c'][i]]), [circle(500, 620, 170), '#a56a43'], ['M468 592 L532 592 L500 640 Z', '#ffb03a'], ['M524 606 C575 640 560 712 532 706 C508 700 522 660 510 628 Z', '#e8394f']] },

{ id: 'pie', name: 'Pumpkin pie', path: 'thanksgiving', level: 1, bg: '#cfe8c9',
  yours: 'Orange pie, golden crust, and whatever topping you like best.',
  steps: [
    'Outline',
    [['Draw a pointy slice.', 'Two long lines that start at one point on the left, like an open mouth.'], 'M180 590 L600 330', 'M180 590 L830 540'],
    [['Add a puffy crust.', 'Bumps from one end to the other. The crust holds the pie together.'], 'M600 330 C610 270 690 270 700 325 C750 290 810 330 790 385 C850 380 890 440 850 480 C890 500 880 560 830 540'],
    [['Make it thick.', 'A line down from each end, and one across the bottom.'], 'M180 590 L200 705 L812 672 L830 540'],
    [['Add whipped cream.', 'A fluffy cloud with a swirl on top. More cream is always allowed.'], 'M480 510 C450 470 490 430 520 440 C515 400 560 395 575 365 C600 395 640 405 625 440 C670 435 690 490 650 510 Q565 540 480 510 Z', 'M520 440 Q570 470 625 440'],
    [['Draw a plate.', 'One long curve underneath. It peeks out on both sides.'], 'M190 645 C40 690 90 815 500 815 C920 815 960 690 836 625'],
    [['Give your pie a face.', 'Two dots and a small smile on the side.'], dot(440, 628, 12, 15), dot(550, 622, 12, 15), 'M470 645 Q497 675 522 642'],
    'Shading',
    [['Shade under the pie.', 'The slice makes a shadow on the plate.'], hatch('M200 705 L812 672 L790 725 C600 770 350 765 215 740', 16)],
    [['Shade the cream.', 'Just a little, on the right side.'], hatch('M625 440 C670 435 690 490 650 510 Q610 522 580 522 C620 500 635 470 625 440', 13)],
    'Pattern',
    [['Add crust lines.', 'One short curve on each bump, like fork marks.'], 'M625 318 Q648 300 668 318', 'M715 345 Q742 330 762 352', 'M790 415 Q820 410 832 435', 'M815 500 Q845 498 850 520'],
    [['Sprinkle some cinnamon.', 'Tiny dots all over the top.'], dot(330, 555, 6), dot(390, 515, 6), dot(420, 555, 6), dot(290, 570, 5), dot(480, 555, 6), dot(710, 440, 6), dot(740, 500, 6), dot(690, 390, 6), dot(660, 535, 5), dot(780, 455, 6)]
  ],
  fills: [['M190 645 C40 690 90 815 500 815 C920 815 960 690 836 625 L812 672 L200 705 Z', '#ffffff'], ['M180 590 L600 330 L830 540 Z', '#f0913f'], ['M600 330 C610 270 690 270 700 325 C750 290 810 330 790 385 C850 380 890 440 850 480 C890 500 880 560 830 540 Z', '#e0a865'], ['M180 590 L200 705 L812 672 L830 540 Z', '#ffab5c'],
    ['M480 510 C450 470 490 430 520 440 C515 400 560 395 575 365 C600 395 640 405 625 440 C670 435 690 490 650 510 Q565 540 480 510 Z', '#fffaf0']] },

/* ---------- the owl again, drawn the realistic way. `of` puts it behind the Cute or Realistic choice ---------- */
{ id: 'owl-real', of: 'owl', name: 'Realistic owl', path: 'birds', level: 3, bg: '#c4b7f0',
  yours: 'Real owls hide in the trees. Try browns, tans and grays, one layer over another.',
  steps: [
    'Outline',
    [['Draw the top of the head.', 'A wide, low arch. A real owl’s head is almost as wide as its shoulders.'], 'M345 430 C295 350 310 205 500 205 C690 205 705 350 655 430'],
    [['Draw the long wings.', 'From the head, slope out and then down to a point on each side. This is the outside of the owl.'], both('M345 430 C250 490 235 690 335 862'), both('M335 862 C395 780 402 620 362 500')],
    [['Add ear tufts.', 'They lean outward and curve a little, like horns made of feathers.'], both('M348 268 C318 225 300 165 303 105 C370 128 425 165 448 210')],
    [['Draw the face.', 'Two big curves that almost make a heart. This dish shape catches tiny sounds.'], both('M500 285 C440 235 350 275 358 360 C365 440 450 462 492 425')],
    [['Draw the eyes.', 'A circle, a dark dot inside, and a heavy lid cutting across the top. The lid makes the owl look serious.'], both(circle(428, 345, 40)), both(dot(432, 345, 22)), both('M380 318 Q430 296 476 338')],
    [['Add the hooked beak.', 'Narrow, and pointing down. Most of it hides in the feathers.'], 'M482 378 C490 364 510 364 518 378 C522 406 512 432 500 446 C488 432 478 406 482 378 Z'],
    [['Draw the belly and branch.', 'A curve between the wings, then strong toes wrapped around a branch.'], 'M377 790 C420 852 580 852 623 790', both(oval(420, 878, 15, 36)), both(oval(452, 882, 15, 36)), 'M60 895 Q220 878 402 880', 'M470 882 L530 882', 'M598 880 Q780 878 940 895', 'M60 960 Q500 930 940 960'],
    'Shading',
    [['Shade around the face.', 'Dark next to the beak and under the brows. The face sinks in and the eyes pop out.'], hatch('M500 285 C470 265 440 258 415 262 C450 285 480 320 492 365 L500 365', 11).flatMap(both), hatch('M368 395 C385 440 450 455 490 428 L482 405 C450 420 400 420 368 395', 11).flatMap(both)],
    [['Shade under the chin.', 'The head sticks out over the chest, so there’s a deep shadow here.'], hatch('M362 455 C400 480 600 480 638 455 L638 510 C590 535 410 535 362 510', 12)],
    [['Shade the wings.', 'Darkest along the outside edge. Press lightly, then go over it again.'], hatch('M285 520 C255 630 275 760 335 862 C350 840 362 815 372 790 C315 730 290 620 285 520', 12).flatMap(both)],
    'Pattern',
    [['Draw chest feathers.', 'Rows of small V shapes. Keep them small at the top and bigger as you go down.'], [0, 1, 2, 3, 4, 5].flatMap(r => Array.from({ length: 4 + r % 2 }, (_, i) => { const x = 500 + (i - (3 + r % 2) / 2) * 52, y = 545 + r * 46, s = 11 + r; return `~M${r1(x - s)} ${y} Q${r1(x - 3)} ${y + 8} ${r1(x)} ${y + 24} Q${r1(x + 3)} ${y + 8} ${r1(x + s)} ${y}`; }))],
    [['Add long wing feathers.', 'Curved lines that all point down to the tip of the wing.'], both('M300 560 C290 650 305 750 338 820'), both('M335 540 C325 640 330 730 350 790'), both('M364 560 C360 620 362 680 368 730')],
    [['Feather the face and tufts.', 'Quick flicks that spread out from each eye, like rays of the sun.'], [150, 175, 200, 225, 250, 110, 130].flatMap(a => both(`~M${r1(428 + 48 * Math.cos(a * Math.PI / 180))} ${r1(345 + 48 * Math.sin(a * Math.PI / 180))} L${r1(428 + 66 * Math.cos(a * Math.PI / 180))} ${r1(345 + 66 * Math.sin(a * Math.PI / 180))}`)), both('~M330 145 L372 225'), both('~M350 150 L398 215'), '~M470 225 L476 252', '~M500 220 L500 250', '~M530 225 L524 252'],
    [['Add bark.', 'Wobbly lines along the branch, and a knot.'], '~M90 925 Q200 905 340 915', '~M130 942 Q240 930 330 936', '~M660 912 Q780 905 900 925', '~M690 934 Q800 928 880 942', oval(760, 918, 20, 9)]
  ],
  fills: [['M60 895 Q500 865 940 895 L940 960 Q500 930 60 960 Z', '#8b6a4f'], [both('M348 268 C318 225 300 165 303 105 C370 128 425 165 448 210 Z').join(' '), '#6f5440'], ['M345 430 C295 350 310 205 500 205 C690 205 705 350 655 430 C730 490 760 690 665 862 L623 790 C580 852 420 852 377 790 L335 862 C235 690 250 490 345 430 Z', '#94755a'],
    ['M362 500 C402 620 395 760 377 790 C420 852 580 852 623 790 C605 760 598 620 638 500 C600 470 400 470 362 500 Z', '#dcc6a4'], [both('M500 285 C440 235 350 275 358 360 C365 440 450 462 492 425 L500 425 Z').join(' '), '#c9a77f'], ['M430 462 Q500 440 570 462 Q500 510 430 462 Z', '#f6ecdb'],
    [both(circle(428, 345, 40)).join(' '), '#ffc02e'], ['M482 378 C490 364 510 364 518 378 C522 406 512 432 500 446 C488 432 478 406 482 378 Z', '#4b4350'], [[...both(oval(420, 878, 15, 36)), ...both(oval(452, 882, 15, 36))].join(' '), '#d8b98f']] },

/* ---------- bonus drawings, picked as rewards ---------- */
{ id: 'hero-face', name: 'Hero face', path: 'heroes', level: 2, bg: '#ffb38a',
  yours: 'Change the hair and the eyes and you have a whole new hero.',
  steps: [
    'Outline',
    [['Draw the face.', 'Cartoon heroes have a wide forehead and a pointy chin. Come down one side, make the point, and go back up.'], 'M300 430 C300 600 370 730 500 800 C630 730 700 600 700 430'],
    [['Draw spiky hair bangs.', 'Big zigzags across the forehead, like upside-down mountains.'], 'M300 430 L345 350 L385 465 L440 340 L490 460 L545 335 L600 465 L650 355 L700 430'],
    [['Draw the wild hair on top.', 'More zigzags, all the way around. Longer points look faster. No two spikes need to match.'], 'M300 430 L215 400 L275 370 L190 270 L300 290 L270 150 L390 225 L440 90 L520 205 L640 100 L655 230 L770 175 L730 300 L820 300 L740 380 L790 430 L700 430'],
    [['Draw the top of each eye.', 'This is the secret of a hero: thick lines that slant down toward the nose. One quick eyebrow above each.'], 'M340 535 Q395 505 455 555', 'M545 555 Q605 505 660 535', both('M335 495 L450 520')],
    [['Finish the eyes.', 'Close each eye with a curve. Put a tall oval inside, with a dark middle.'], both('M350 537 C352 590 375 618 408 618 C435 618 448 592 451 556'), both(oval(404, 572, 25, 38)), both(dot(406, 578, 12, 20))],
    [['Add a small nose and a grin.', 'The nose is just a tiny corner. The grin goes up on one side, because this hero is not worried.'], 'M502 635 L488 662 L506 666', 'M445 705 Q515 742 565 692'],
    [['Add ears, a neck and a collar.', 'The ears sit beside the eyes. Then two lines down for the neck, shoulders, and a collar like the letter V.'], both('M307 505 C265 465 240 500 258 550 C270 590 300 605 325 592'), both('M416 742 L412 840 C340 860 260 870 215 930'), 'M412 840 L500 915 L588 840'],
    'Shading',
    [['Shade under the bangs and chin.', 'Hair makes a shadow on the forehead, and the chin makes one on the neck.'], hatch('M418 750 L500 800 L582 750 L586 805 L500 850 L414 805 Z', 13), hatch('M385 465 L440 340 L490 460 L545 335 L600 465 L570 480 L545 385 L500 485 L440 385 L405 485 Z', 13)],
    [['Shade one side of the hair.', 'Pick the side away from the light, and fill the spikes with slanted lines.'], hatch('M655 230 L770 175 L730 300 L820 300 L740 380 L790 430 L700 430 L665 370 Z', 16)],
    'Pattern',
    [['Add hair lines and eye sparkles.', 'Quick strokes from the root to the tip of each spike. A small circle in each eye makes it shine.'], '~M330 330 L290 250', '~M400 300 L340 215', '~M455 290 L445 170', '~M530 285 L590 175', '~M610 300 L700 235', '~M285 395 L240 390', both('~' + circle(394, 553, 8))],
    [['Add a scar or freckles.', 'One small mark gives your hero a story. What happened?'], '~M600 640 L640 665', '~M612 668 L632 636', both('~M355 640 L375 634')]
  ],
  fills: [['M416 742 L412 840 C340 860 260 870 215 930 L785 930 C740 870 660 860 588 840 L584 742 Z', '#3f8fe0'], ['M416 735 L412 840 L500 915 L588 840 L584 735 Z', '#eab58e'],
    [both('M307 505 C265 465 240 500 258 550 C270 590 300 605 325 592 Z').join(' '), '#f3c39d'], ['M300 430 C300 600 370 730 500 800 C630 730 700 600 700 430 L650 330 L350 330 Z', '#f8cfae'],
    ['M300 430 L215 400 L275 370 L190 270 L300 290 L270 150 L390 225 L440 90 L520 205 L640 100 L655 230 L770 175 L730 300 L820 300 L740 380 L790 430 L700 430 L650 355 L600 465 L545 335 L490 460 L440 340 L385 465 L345 350 Z', '#e8394f'],
    [both('M340 535 Q395 505 455 555 C448 592 435 618 408 618 C375 618 352 590 350 537 Z').join(' '), '#ffffff'], [both(oval(404, 572, 25, 38)).join(' '), '#3fb27f']] },

{ id: 'power-hero', name: 'Power-up hero', path: 'heroes', level: 3, bg: '#a9b8ff',
  yours: 'What color is your hero’s energy? Make it glow.',
  steps: [
    'Outline',
    [['Draw the face and bangs.', 'Start small and near the top, because this is a whole body. A pointy chin, then three spikes of hair.'], 'M425 270 C425 340 455 380 500 400 C545 380 575 340 575 270', 'M425 270 L455 222 L475 285 L505 218 L535 285 L555 226 L575 270'],
    [['Draw hair that shoots up.', 'The power is blowing the hair straight up, like a fire. Long points on top, short ones at the sides.'], 'M425 270 L385 250 L405 215 L355 175 L415 165 L395 95 L460 125 L495 45 L530 125 L605 80 L585 160 L645 165 L595 215 L615 250 L575 270'],
    [['Draw a serious face.', 'Two slanted eyebrows, a dot under each, and a short mouth. That’s all it takes to look brave.'], both('M442 298 L486 311'), both(dot(467, 322, 7, 11)), 'M480 362 L520 362'],
    [['Draw the neck, chest and belt.', 'Wide shoulders, then the body gets thinner on its way down to the belt.'], both('M468 385 L466 415 C430 425 385 430 360 455'), 'M466 415 L500 465 L534 415', both('M395 520 C400 580 415 620 418 660'), 'M418 660 L582 660 L586 700 L414 700 Z'],
    [['Draw strong arms and gloves.', 'The arms bend out at the sides. Finish with a wide glove and a tight round fist.'], both('M360 455 C310 480 285 530 275 580'), both('M395 520 C375 550 355 575 345 600'), both('M275 580 L345 600 L330 650 L262 630 Z'), both('M262 630 C225 650 220 710 255 725 C295 735 335 715 330 650')],
    [['Draw the legs and boots.', 'Feet wide apart, so nothing can knock this hero over.'], both('M414 700 C370 760 340 800 330 850'), both('M500 725 C470 780 440 820 430 860'), 'M500 700 L500 725', both('M330 850 L430 860 L425 930 L300 930 C290 905 310 875 330 850 Z')],
    [['Draw the energy all around.', 'One wobbly flame line up each side. Start at the feet and end in points near the hair.'], both('M285 935 C190 900 110 800 170 690 C135 700 115 680 105 650 C175 610 140 500 180 420 C150 430 130 410 125 385 C210 330 220 220 300 110')],
    'Shading',
    [['Shade the clothes.', 'Slanted lines down one side of the body and one side of each leg.'], hatch('M555 430 L600 455 L605 520 C600 580 585 620 582 658 L545 658 C560 580 565 500 555 430', 14), hatch('M560 700 L586 700 C630 760 660 800 668 848 L625 852 C615 800 590 750 560 700', 14), hatch('M385 745 L414 702 L440 702 C420 760 385 810 375 852 L332 848 C340 810 360 780 385 745', 14)],
    [['Shade the hair and neck.', 'The neck is dark under the chin. Then a few lines on one side of the hair.'], hatch('M468 387 L500 400 L532 387 L533 412 L500 440 L467 412 Z', 10), hatch('M530 125 L605 80 L585 160 L645 165 L595 215 L615 250 L578 262 L556 222 Z', 13)],
    'Pattern',
    [['Add a lightning badge.', 'A zigzag bolt on the chest. This is your hero’s own sign, so change it if you like.'], '*M514 495 L466 568 L496 568 L482 625 L536 550 L505 550 Z', both('~M290 592 L276 634'), both('~M318 596 L304 642')],
    [['Add sparks and wind lines.', 'Little zigzags and quick lines pointing up. Everything is rushing toward the sky.'], both('~M200 560 L225 525 L215 575 L240 545'), both('~M215 800 L240 770 L235 820 L262 785'), both('~M255 420 L275 350'), both('~M310 330 L322 260'), both('~M190 730 L200 690')]
  ],
  fills: [['M285 935 C190 900 110 800 170 690 C135 700 115 680 105 650 C175 610 140 500 180 420 C150 430 130 410 125 385 C210 330 220 220 300 110 L500 20 L700 110 C780 220 790 330 875 385 C870 410 850 430 820 420 C860 500 825 610 895 650 C885 680 865 700 830 690 C890 800 810 900 715 935 Z', '#ffe27a'],
    [both('M360 455 C310 480 285 530 275 580 L345 600 C355 575 375 550 395 520 L400 440 Z').join(' ') + ' M468 385 L466 415 L500 465 L534 415 L532 385 Z', '#c98a5e'], ['M425 270 C425 340 455 380 500 400 C545 380 575 340 575 270 L550 200 L450 200 Z', '#d79a6c'],
    ['M466 415 C430 425 385 430 360 455 L395 520 C400 580 415 620 418 660 L582 660 C585 620 600 580 605 520 L640 455 C615 430 570 425 534 415 L500 465 Z', '#8d5fd6'],
    ['M414 700 C370 760 340 800 330 850 L430 860 C440 820 470 780 500 725 C530 780 560 820 570 860 L670 850 C660 800 630 760 586 700 Z', '#54488f'], ['M418 660 L582 660 L586 700 L414 700 Z', '#4db8ee'],
    [both('M275 580 L345 600 L330 650 C335 715 295 735 255 725 C220 710 225 650 262 630 Z').join(' ') + ' ' + both('M330 850 L430 860 L425 930 L300 930 C290 905 310 875 330 850 Z').join(' '), '#4db8ee'],
    ['M425 270 L385 250 L405 215 L355 175 L415 165 L395 95 L460 125 L495 45 L530 125 L605 80 L585 160 L645 165 L595 215 L615 250 L575 270 L555 226 L535 285 L505 218 L475 285 L455 222 Z', '#5fd6c4']] },

{ id: 'ninja', name: 'Ninja kid', path: 'heroes', level: 3, bg: '#bfe8a8',
  yours: 'Every ninja team has its own colors and sign. What are yours?',
  steps: [
    'Outline',
    [['Draw the head and headband.', 'A big round chin, then a band across the forehead with a metal plate in the middle.'], 'M330 360 C330 470 400 540 500 540 C600 540 670 470 670 360', both('M330 300 L420 286 L420 342 L330 360 Z'), 'M420 272 L580 272 L580 352 L420 352 Z'],
    [['Draw messy hair.', 'Spikes popping out over the headband in every direction. Ninjas don’t have time for a comb.'], 'M330 300 L250 315 L295 255 L215 200 L315 195 L300 100 L400 150 L450 60 L520 140 L610 70 L635 165 L745 130 L705 220 L790 250 L710 285 L670 300'],
    [['Draw big eyes and a mask.', 'Tall eyes, with a dark part inside. The mask is one curve across the face, and it hides the rest.'], both(oval(420, 412, 32, 38)), both(dot(428, 416, 15, 23)), 'M352 462 Q500 500 648 462'],
    [['Draw the scarf.', 'A thick wrap under the chin, and one long tail flying out in the wind.'], 'M405 517 C365 530 360 580 400 592 C460 607 540 607 600 592 C640 580 635 530 595 517', 'M628 545 C700 500 770 560 860 510 C855 555 870 585 890 600 C800 640 720 570 620 582'],
    [['Draw the body and belt.', 'Two lines down for the body, and a wide belt.'], both('M402 594 C388 640 388 680 388 720'), 'M388 720 L612 720 L610 765 L390 765 Z'],
    [['Draw the arms and hands.', 'Arms out to the sides, a bit bent, with a small round hand on each.'], both('M400 593 C340 602 300 650 290 720'), both('M390 640 C365 660 345 690 340 728'), both('M290 720 C262 785 360 795 340 728 Z')],
    [['Draw the legs and boots.', 'Short legs, wide apart. Ready to run, or to vanish.'], both('M393 765 C388 800 382 830 380 850'), 'M500 765 L500 790', both('M500 790 C485 810 475 830 470 850'), both('M380 850 L470 850 L475 915 L345 915 C340 890 358 868 380 850 Z')],
    'Shading',
    [['Shade the mask and scarf.', 'Slanted lines on the side away from the light, and under the chin.'], hatch('M560 482 L648 464 C628 510 570 540 500 540 C530 525 550 505 560 482', 12), hatch('M405 575 C460 592 540 592 610 565 L600 592 C540 607 460 607 400 592 Z', 10), hatch('M640 568 C720 555 800 610 885 598 C800 640 720 570 640 582 Z', 11)],
    [['Shade the body and legs.', 'One dark stripe down the side of the body, and one on each leg.'], hatch('M560 605 L600 598 C612 640 612 680 612 718 L570 718 Z', 13), hatch('M575 768 L608 768 L619 848 L588 848 Z', 13), hatch('M455 768 L498 768 L498 790 L470 848 L440 848 Z', 13)],
    'Pattern',
    [['Put a sign on the headband.', 'A star, with a tiny dot in each corner of the plate for the bolts.'], '~M500 280 L509 302 L533 304 L515 319 L521 342 L500 329 L479 342 L485 319 L467 304 L491 302 Z', both('~' + circle(434, 286, 5)), both('~' + circle(434, 338, 5))],
    [['Add straps and hair lines.', 'Wrap lines around the legs and arms, a cross on the chest, and quick strokes in the hair.'], both('~M386 805 L484 815'), both('~M384 828 L476 834'), both('~M306 662 L362 682'), both('~M298 686 L350 702'), '~M412 620 L588 712', '~M588 620 L412 712', '~M360 260 L300 215', '~M420 240 L370 170', '~M490 235 L465 130', '~M560 240 L600 140', '~M630 260 L700 180']
  ],
  fills: [['M628 545 C700 500 770 560 860 510 C855 555 870 585 890 600 C800 640 720 570 610 586 Z', '#e8394f'], [both('M400 593 C340 602 300 650 290 720 L340 728 C345 690 365 660 390 640 Z').join(' '), '#2f6f73'], [both('M290 720 C262 785 360 795 340 728 Z').join(' '), '#f8cfae'],
    ['M402 594 C388 640 388 680 388 720 L612 720 C612 680 612 640 598 594 Z M393 765 L380 850 L470 850 C475 830 485 810 500 790 C515 810 525 830 530 850 L620 850 L607 765 Z', '#3a8f8a'], ['M388 720 L612 720 L610 765 L390 765 Z', '#ffd24d'], [both('M380 850 L470 850 L475 915 L345 915 C340 890 358 868 380 850 Z').join(' '), '#4a4360'],
    ['M330 340 C330 470 400 540 500 540 C600 540 670 470 670 340 Z', '#f8cfae'], ['M352 462 Q500 500 648 462 C620 515 565 540 500 540 C435 540 380 515 352 462 Z', '#2f6f73'], ['M405 517 C365 530 360 580 400 592 C460 607 540 607 600 592 C640 580 635 530 595 517 C540 546 460 546 405 517 Z', '#e8394f'],
    ['M330 300 L250 315 L295 255 L215 200 L315 195 L300 100 L400 150 L450 60 L520 140 L610 70 L635 165 L745 130 L705 220 L790 250 L710 285 L670 300 L580 286 L420 286 Z', '#5b4a8a'], [both('M330 300 L420 286 L420 342 L330 360 Z').join(' '), '#e8394f'], ['M420 272 L580 272 L580 352 L420 352 Z', '#cfd6e2'], [both(oval(420, 412, 32, 38)).join(' '), '#ffffff']] },

{ id: 'fire-pup', name: 'Ember pup', path: 'heroes', level: 2, bg: '#ffd98a',
  yours: 'This is a brand new monster. Give it a name and a special power!',
  steps: [
    'Outline',
    [['Draw a wide, round head.', 'Pocket-size monsters have huge heads. That’s what makes them cute.'], 'M500 200 C650 200 720 290 720 390 C720 490 630 540 500 540 C370 540 280 490 280 390 C280 290 350 200 500 200 Z'],
    [['Add big pointy ears.', 'Like two leaves, reaching up and out.'], both('M334 257 C280 180 200 130 130 130 C130 230 190 310 288 331')],
    [['Put a flame on its head.', 'Three wiggly points. A flame is never the same twice, so yours can’t be wrong.'], 'M440 207 C415 160 445 115 480 55 C490 100 508 112 520 132 C535 118 541 102 542 85 C582 130 585 172 560 207'],
    [['Draw the face.', 'Tall eyes far apart, a tiny nose, and a mouth like a wide letter W. One little fang!'], both(oval(395, 370, 34, 46)), both(dot(402, 376, 20, 30)), dot(500, 425, 14, 9), 'M450 452 Q475 482 500 452 Q525 482 550 452', 'M520 466 L530 486 L541 463'],
    [['Draw a small body and fluffy chest.', 'The body is smaller than the head. Then a zigzag collar of fur.'], both('M402 530 C372 600 355 700 378 792'), 'M402 548 L425 612 L452 580 L475 635 L500 592 L525 635 L548 580 L575 612 L598 548'],
    [['Add paws.', 'Two short arms at the sides, and two big round feet.'], both('M374 618 C322 632 305 682 330 706 C348 716 360 704 363 688'), both('M378 792 C325 802 315 862 348 872 L455 872 C480 852 472 802 442 796 C420 790 398 790 378 792'), 'M462 812 Q500 800 538 812'],
    [['Draw a tail with a flame.', 'A curved tail, then a flame on the end, the same shape as the one on its head.'], 'M638 688 C695 690 730 660 738 600', 'M632 745 C722 745 788 690 792 600', 'M738 600 C680 560 690 480 742 435 C746 468 758 480 770 484 C765 430 790 390 822 355 C832 430 882 470 872 540 C865 590 830 612 792 600 C775 592 756 592 738 600'],
    'Shading',
    [['Shade the inside of the ears.', 'Slanted lines in the middle of each ear, so they look hollow.'], hatch('M300 270 C260 215 210 175 160 160 C170 230 215 290 280 310 Z', 13).flatMap(both)],
    [['Shade under the head and the tail.', 'The big head makes a shadow on the body. The tail is darkest along the bottom.'], hatch('M402 532 C440 542 560 542 598 532 L590 562 C540 572 460 572 410 562 Z', 10), hatch('M632 745 C722 745 788 690 792 600 L772 598 C765 670 710 718 636 720 Z', 11), hatch('M605 640 L632 640 C645 700 638 750 624 790 L595 790 C610 740 612 690 605 640', 12)],
    'Pattern',
    [['Add stripes and toes.', 'Two stripes on each cheek, and lines for the toes.'], both('~M300 420 L345 428'), both('~M308 455 L350 452'), both('~M375 872 L375 846'), both('~M408 872 L408 844')],
    [['Add small flames inside the big ones.', 'A smaller flame inside makes the fire look hot. Then a few sparks floating away.'], '~M480 200 C465 170 480 145 495 125 C505 145 525 165 520 200', '~M775 575 C740 545 770 500 805 455 C815 500 840 535 815 575', '~' + circle(905, 420, 8), '~' + circle(860, 330, 10), '~' + circle(610, 110, 9), '~' + circle(400, 110, 8)]
  ],
  fills: [['M638 688 C695 690 730 660 738 600 L792 600 C788 690 722 745 632 745 Z', '#e8703a'], ['M738 600 C680 560 690 480 742 435 C746 468 758 480 770 484 C765 430 790 390 822 355 C832 430 882 470 872 540 C865 590 830 612 792 600 C775 592 756 592 738 600 Z M440 215 C415 160 445 115 480 55 C490 100 508 112 520 132 C535 118 541 102 542 85 C582 130 585 172 560 215 Z', '#f0506e'],
    ['M775 575 C740 545 770 500 805 455 C815 500 840 535 815 575 Z M480 210 C465 170 480 145 495 125 C505 145 525 165 520 210 Z', '#ffd24d'], ['M402 530 C372 600 355 700 378 792 L622 792 C645 700 628 600 598 530 Z', '#f58a4b'], [both('M374 618 C322 632 305 682 330 706 C348 716 360 704 363 688 Z').join(' ') + ' ' + both('M378 792 C325 802 315 862 348 872 L455 872 C480 852 472 802 442 796 C420 790 398 790 378 792 Z').join(' '), '#e8703a'],
    ['M402 530 L402 548 L425 612 L452 580 L475 635 L500 592 L525 635 L548 580 L575 612 L598 548 L598 530 Z', '#fff1d6'], [both('M334 257 C280 180 200 130 130 130 C130 230 190 310 288 331 Z').join(' '), '#e8703a'],
    ['M500 200 C650 200 720 290 720 390 C720 490 630 540 500 540 C370 540 280 490 280 390 C280 290 350 200 500 200 Z', '#f58a4b'], ['M500 400 C560 400 605 430 600 475 C585 520 545 540 500 540 C455 540 415 520 400 475 C395 430 440 400 500 400 Z', '#fff1d6'], [both(oval(395, 370, 34, 46)).join(' '), '#ffffff']] },

{ id: 'cloud-dragon', name: 'Storm dragon', path: 'heroes', level: 2, bg: '#c4b7f0',
  yours: 'What does it breathe? Rain, wind, bubbles? Draw it!',
  steps: [
    'Outline',
    [['Draw a chubby dragon head.', 'Round on top, then two puffy cheeks, like it’s holding its breath.'], 'M330 330 C330 220 410 170 500 170 C590 170 670 220 670 330 C700 360 710 400 690 440 C660 510 580 530 500 530 C420 530 340 510 310 440 C290 400 300 360 330 330 Z'],
    [['Add horns and frilly ears.', 'Two curved horns on top. The ears have three points, like a bat wing.'], both('M382 208 C350 175 340 120 365 65 C400 95 430 140 440 181'), both('M318 345 C250 300 190 310 150 350 C180 365 180 385 165 415 C210 410 230 425 240 455 C270 452 290 446 312 440')],
    [['Draw the face.', 'Big shiny eyes, two dots for the nose, and a very wide smile.'], both(oval(410, 320, 32, 44)), both(dot(417, 326, 19, 29)), both(dot(462, 418, 9, 7)), 'M375 448 Q500 515 625 448'],
    [['Draw a round body.', 'Shaped like a pear. Leave the bottom open for the feet.'], both('M405 522 C340 600 320 720 360 812')],
    [['Draw the wings.', 'Up and out to a point, then back in with two scoops along the bottom.'], both('M369 590 C300 520 200 510 120 560 C160 590 170 630 160 680 C210 660 250 680 270 725 C295 700 320 690 341 692')],
    [['Draw the feet and tummy.', 'Two big feet, and a long curve on each side for the tummy.'], both('M360 812 C300 822 290 890 330 900 L440 900 C472 880 468 832 440 822 C415 812 385 808 360 812 Z'), both('M445 528 C400 620 398 730 436 820'), 'M462 860 Q500 848 538 860'],
    'Shading',
    [['Shade the wings.', 'Slanted lines near the body, where the wings are folded in.'], hatch('M369 592 C340 560 300 545 265 540 C260 600 275 650 300 695 L341 690 C345 655 355 620 369 592', 15).flatMap(both)],
    [['Shade under the chin.', 'A dark band under that big head, then a little on the horns.'], hatch('M405 524 C460 534 540 534 595 524 L608 552 C540 566 460 566 392 552 Z', 10), hatch('M405 192 C392 150 385 115 368 75 C400 100 428 145 438 181 Z', 10).flatMap(both)],
    'Pattern',
    [['Add tummy stripes and claws.', 'Curved lines across the tummy, one under another. Three little claws on each foot.'], '~M412 610 Q500 640 588 610', '~M404 670 Q500 702 596 670', '~M408 730 Q500 762 592 730', '~M424 788 Q500 814 576 788', both('~M345 900 L352 878 L366 900'), both('~M375 900 L383 878 L397 900'), both('~M407 900 L415 878 L429 900')],
    [['Add wing lines and rain.', 'Two lines in each wing, like an umbrella. Then a few drops, because it’s a storm dragon.'], both('~M355 615 C290 580 220 560 140 565'), both('~M348 645 C300 630 230 640 168 672'), both('~M100 740 C80 770 85 790 100 790 C115 790 120 770 100 740'), both('~M200 780 C180 810 185 830 200 830 C215 830 220 810 200 780'), both('~M90 210 C70 240 75 260 90 260 C105 260 110 240 90 210'), both('~M220 170 C200 200 205 220 220 220 C235 220 240 200 220 170')]
  ],
  fills: [[both('M369 590 C300 520 200 510 120 560 C160 590 170 630 160 680 C210 660 250 680 270 725 C295 700 320 690 341 692 Z').join(' '), '#8d5fd6'], [both('M318 345 C250 300 190 310 150 350 C180 365 180 385 165 415 C210 410 230 425 240 455 C270 452 290 446 312 440 Z').join(' '), '#8d5fd6'],
    [both('M382 215 C350 175 340 120 365 65 C400 95 430 140 440 190 Z').join(' '), '#ffe9b0'], ['M405 522 C340 600 320 720 360 812 L462 860 L538 860 L640 812 C680 720 660 600 595 522 Z', '#4db8ee'], ['M445 528 C400 620 398 730 436 820 L462 860 L538 860 L564 820 C602 730 600 620 555 528 Z', '#e4f6ff'],
    [both('M360 812 C300 822 290 890 330 900 L440 900 C472 880 468 832 440 822 C415 812 385 808 360 812 Z').join(' '), '#3aa3da'], ['M330 330 C330 220 410 170 500 170 C590 170 670 220 670 330 C700 360 710 400 690 440 C660 510 580 530 500 530 C420 530 340 510 310 440 C290 400 300 360 330 330 Z', '#4db8ee'], [both(oval(410, 320, 32, 44)).join(' '), '#ffffff'],
    [both('M100 740 C80 770 85 790 100 790 C115 790 120 770 100 740 Z M200 780 C180 810 185 830 200 830 C215 830 220 810 200 780 Z M90 210 C70 240 75 260 90 260 C105 260 110 240 90 210 Z M220 170 C200 200 205 220 220 220 C235 220 240 200 220 170 Z').join(' '), '#6cc7f5', 3]] },

{ id: 'axolotl', name: 'Axolotl', path: 'animals', level: 1, bg: '#a8dcff',
  yours: 'Axolotls can be pink, gold, or nearly black. Yours can be any color.',
  steps: [
    'Outline',
    [['Draw a wide head.', 'Like a big jelly bean lying on its side. Axolotls are nearly all head.'], 'M500 250 C680 250 760 330 760 420 C760 530 640 590 500 590 C360 590 240 530 240 420 C240 330 320 250 500 250 Z'],
    [['Add three frilly gills on each side.', 'Three leaf shapes, pointing up, out, and down. An axolotl breathes with these.'], both('M302 301 C270 250 215 205 165 200 C160 255 200 320 255 355'), both('M255 355 C190 335 130 345 90 385 C125 430 190 440 241 428'), both('M243 455 C195 475 145 515 130 570 C190 585 250 555 285 519')],
    [['Draw a happy face.', 'Small eyes, very far apart, and a long smile. They always look pleased.'], both(dot(365, 415, 20, 26)), 'M430 465 Q500 525 570 465'],
    [['Draw a small body.', 'Down one side, around the bottom, and back up.'], 'M392 578 C350 660 345 760 380 830 C420 880 580 880 620 830 C655 760 650 660 608 578'],
    [['Add arms, feet and a tail.', 'Two little arms, two flat feet, and a wavy tail curling up behind.'], both('M362 658 C310 655 262 690 252 730 C270 760 325 750 349 720'), both('M383 834 C335 840 308 872 320 905 L440 905 C446 888 440 874 428 864'), 'M645 765 C720 770 775 720 790 640 C850 740 790 850 622 828'],
    'Shading',
    [['Shade under the head and on the tail.', 'Slanted lines where the head blocks the light, and along the bottom of the tail.'], hatch('M392 580 C450 594 550 594 608 580 L620 610 C550 626 450 626 380 610 Z', 11), hatch('M630 815 C730 820 800 780 805 690 C840 760 780 845 630 828 Z', 12)],
    'Pattern',
    [['Add fluff to the gills.', 'One line down the middle of each gill, with short lines on the sides, like a feather.'], both('~M280 325 L190 225'), both('~M240 392 L120 385'), both('~M255 495 L155 555'), both('~M250 290 L245 260'), both('~M225 265 L195 262'), both('~M200 390 L185 365'), both('~M170 388 L155 415'), both('~M220 515 L215 545'), both('~M195 530 L170 520')],
    [['Add spots and toes.', 'A few dots on top of the head, and lines for the toes.'], '~' + circle(450, 300, 10), '~' + circle(520, 285, 7), '~' + circle(565, 315, 9), both('~M350 905 L350 884'), both('~M385 905 L385 882')]
  ],
  fills: [['M640 765 C720 770 775 720 790 640 C850 740 790 850 615 828 Z', '#ff9dc0'], [both('M302 301 C270 250 215 205 165 200 C160 255 200 320 255 355 Z M255 355 C190 335 130 345 90 385 C125 430 190 440 241 428 Z M243 455 C195 475 145 515 130 570 C190 585 250 555 285 519 Z').join(' '), '#f0608f'],
    [both('M362 658 C310 655 262 690 252 730 C270 760 325 750 349 720 Z M383 834 C335 840 308 872 320 905 L440 905 C446 888 440 874 428 864 Z').join(' '), '#ff9dc0'], ['M392 578 C350 660 345 760 380 830 C420 880 580 880 620 830 C655 760 650 660 608 578 Z', '#ffb6d0'], ['M500 640 C560 640 585 700 575 770 C560 830 440 830 425 770 C415 700 440 640 500 640 Z', '#ffdfea'],
    ['M500 250 C680 250 760 330 760 420 C760 530 640 590 500 590 C360 590 240 530 240 420 C240 330 320 250 500 250 Z', '#ffb6d0'], [both(oval(320, 475, 34, 20)).join(' '), '#ff8fb5']] },

{ id: 'dumpling', name: 'Smiling dumpling', path: 'cute', level: 1, bg: '#cfe3a6',
  yours: 'What’s inside your dumpling? Draw the filling next to it.',
  steps: [
    'Outline',
    [['Draw a round, squashy dumpling.', 'Start at the top, go around like a fat raindrop, and come back up. Leave a small gap at the top.'], 'M430 335 C290 360 180 490 180 620 C180 740 320 800 500 800 C680 800 820 740 820 620 C820 490 710 360 570 335'],
    [['Draw the twist on top.', 'This is where somebody pinched the dough closed.'], 'M430 335 C415 290 450 255 500 262 C550 255 585 290 570 335 C540 352 460 352 430 335'],
    [['Add the folds.', 'Lines sliding down from the twist. They bend outward, like a fountain.'], both('M436 342 C380 380 335 430 318 490'), both('M475 350 C450 395 432 440 428 490')],
    [['Give it a sleepy smile.', 'Two curved, closed eyes, and a small smile between them.'], both('M335 600 Q372 640 410 600'), 'M460 640 Q500 680 540 640'],
    [['Put it on a plate.', 'A wide curve underneath, with a smaller one inside for the bottom of the plate.'], 'M218 730 C160 742 115 765 115 795 C115 860 300 890 500 890 C700 890 885 860 885 795 C885 765 840 742 782 730', 'M330 878 C350 915 650 915 670 878'],
    'Shading',
    [['Shade the bottom of the dumpling.', 'Soft slanted lines low down, and a few beside each fold.'], hatch('M700 762 C770 730 805 690 818 600 C830 740 680 800 500 800 C400 800 320 785 260 750 C400 790 600 790 700 762', 13), hatch('M572 372 C600 410 620 450 624 490 L600 490 C592 450 575 410 550 375 Z', 11), hatch('M428 372 C400 410 385 445 380 480 L402 485 C410 445 425 410 445 375 Z', 11)],
    'Pattern',
    [['Add steam.', 'Three wavy lines going up. Now it’s hot and ready.'], '~M500 215 C470 180 530 150 500 110', '~M400 225 C370 190 430 160 400 120', '~M600 225 C570 190 630 160 600 120'],
    [['Add cheeks and a plate pattern.', 'Little lines for rosy cheeks, then dots along the edge of the plate.'], both('~M290 650 L305 670'), both('~M315 648 L330 668'), [200, 280, 370, 460, 540, 630, 720, 800].map(x => '~' + circle(x, 845 - Math.abs(x - 500) * .11, 8))]
  ],
  fills: [['M115 795 C115 740 300 710 500 710 C700 710 885 740 885 795 C885 860 700 890 500 890 C300 890 115 860 115 795 Z M330 878 C350 915 650 915 670 878 Z', '#6cb8e8'],
    ['M430 335 C290 360 180 490 180 620 C180 740 320 800 500 800 C680 800 820 740 820 620 C820 490 710 360 570 335 Z', '#fff0d2'], ['M430 335 C415 290 450 255 500 262 C550 255 585 290 570 335 C540 352 460 352 430 335 Z', '#ffe3b0'], [both(oval(300, 655, 42, 26)).join(' '), '#ffb3a8']] },

{ id: 'squishy-cow', name: 'Squishy cow', path: 'cute', level: 1, bg: '#ffc2dd',
  yours: 'Squishy toys come in every color. What about a strawberry cow?',
  steps: [
    'Outline',
    [['Draw a big squishy egg.', 'Wide at the bottom, like a pillow somebody sat on.'], 'M500 190 C700 190 830 360 840 580 C850 780 720 860 500 860 C280 860 150 780 160 580 C170 360 300 190 500 190 Z'],
    [['Add ears and horns.', 'Floppy ears out to the sides, and two stubby horns on top.'], both('M258 302 C200 250 130 250 95 290 C110 350 170 372 226 347'), both('M318 247 C290 205 295 150 325 118 C355 145 378 178 389 210')],
    [['Draw the muzzle.', 'A wide oval across the middle, with two dots for the nose and a smile.'], oval(500, 600, 175, 105), both(dot(440, 570, 14, 18)), 'M445 630 Q500 675 555 630'],
    [['Draw the eyes and little feet.', 'Round eyes above the muzzle. The feet just peek out at the bottom.'], both(dot(375, 440, 24, 30)), both('M328 838 C318 895 442 905 440 858')],
    [['Add two big patches.', 'One on top of the head, and one low on the side. Wobbly is good, because no two cows match.'], 'M590 204 C560 290 620 368 690 350 C725 335 752 332 774 347', 'M161 620 C230 600 295 650 282 710 C275 750 245 768 212 765'],
    'Shading',
    [['Shade the far side.', 'A curved band of slanted lines along the edge makes it look round and soft.'], hatch('M838 560 C850 780 720 860 500 860 C650 840 770 760 800 560 Z', 15), hatch('M355 690 C430 722 570 722 645 690 L620 715 C560 735 440 735 380 715 Z', 9)],
    'Pattern',
    [['Add lashes, cheeks and a tuft.', 'Tiny lashes on the eyes, short lines on the cheeks, and a curl of hair on top.'], both('~M352 425 L330 412'), both('~M350 442 L326 440'), both('~M255 540 L272 562'), both('~M282 536 L299 558'), '~M480 192 C470 150 500 130 520 150 C530 165 515 180 505 170', '~M500 200 C520 180 545 165 560 175']
  ],
  fills: [[both('M328 838 C318 895 442 905 440 858 Z').join(' '), '#5a4a52'], [both('M258 302 C200 250 130 250 95 290 C110 350 170 372 226 347 Z').join(' '), '#5a4a52'], [both('M318 247 C290 205 295 150 325 118 C355 145 378 178 389 210 Z').join(' '), '#ffe3b0'],
    ['M500 190 C700 190 830 360 840 580 C850 780 720 860 500 860 C280 860 150 780 160 580 C170 360 300 190 500 190 Z', '#ffffff'], ['M590 204 C560 290 620 368 690 350 C725 335 752 332 774 347 C735 275 670 222 590 204 Z M161 620 C230 600 295 650 282 710 C275 750 245 768 212 765 C175 730 158 680 161 620 Z', '#6b5964'], [oval(500, 600, 175, 105), '#ffb6c9'], [both(oval(278, 550, 38, 24)).join(' '), '#ffd3de']] },

{ id: 'piano', name: 'Piano', path: 'cute', level: 2, bg: '#ffe08a',
  yours: 'What song is it playing? Draw more notes flying out.',
  steps: [
    'Outline',
    [['Draw the lid and the tall back.', 'One long, flat box on top. Then a line down each side.'], 'M180 250 L820 250 L820 300 L180 300 Z', both('M205 300 L205 530')],
    [['Draw the shelf for the keys.', 'A bigger box, sticking out a little on both sides.'], 'M150 530 L850 530 L850 650 L150 650 Z'],
    [['Draw the bottom and the legs.', 'Lines straight down, a flat base, and a leg under each end of the keys.'], both('M205 650 L205 850'), 'M165 850 L835 850 L835 900 L165 900 Z', both('M245 650 L255 850'), both('M300 650 L292 850')],
    [['Draw the keys.', 'Straight lines, all the same distance apart. Go slowly, and count to nine.'], [220, 290, 360, 430, 500, 570, 640, 710, 780].map(x => `M${x} 530 L${x} 650`)],
    [['Add the black keys.', 'Short, dark boxes on top of the lines. They come in groups: two, then three, then two.'], [220, 290, 430, 500, 570, 710, 780].map(x => `*M${x - 20} 530 L${x + 20} 530 L${x + 20} 598 L${x - 20} 598 Z`)],
    [['Add the music and the pedals.', 'A sheet of paper standing up, and two small ovals at the bottom.'], 'M385 335 L615 335 L615 500 L385 500 Z', both(oval(465, 815, 26, 14))],
    'Shading',
    [['Shade under the lid and the keys.', 'A dark band under each part that sticks out.'], hatch('M208 303 L792 303 L792 326 L208 326 Z', 13), hatch('M302 653 L698 653 L697 690 L303 690 Z', 13)],
    [['Shade the side.', 'Slanted lines down the right side, away from the light.'], hatch('M745 330 L792 330 L792 526 L745 526 Z', 14), hatch('M745 652 L792 652 L792 846 L748 846 Z', 14)],
    'Pattern',
    [['Write music on the page.', 'Three long lines, with little dots sitting on them.'], '~M405 375 L595 375', '~M405 415 L595 415', '~M405 455 L595 455', dot(435, 415, 10, 8), dot(490, 375, 10, 8), dot(545, 455, 10, 8), '~M445 415 L445 380', '~M500 375 L500 345', '~M555 455 L555 420'],
    [['Draw notes flying out.', 'An oval, a tall line, and a little flag. Now we can hear it.'], dot(290, 190, 20, 15), '~M308 188 L308 100 Q340 115 338 145', dot(520, 160, 20, 15), '~M538 158 L538 70 Q570 85 568 115', dot(700, 195, 20, 15), dot(775, 180, 20, 15), '~M718 193 L718 110 L793 95 L793 178']
  ],
  fills: [['M205 300 L795 300 L795 850 L205 850 Z', '#c9774c'], ['M180 250 L820 250 L820 300 L180 300 Z M165 850 L835 850 L835 900 L165 900 Z', '#a85d38'], [both('M245 650 L300 650 L292 850 L255 850 Z').join(' '), '#a85d38'], ['M150 530 L850 530 L850 650 L150 650 Z', '#ffffff'], ['M385 335 L615 335 L615 500 L385 500 Z', '#fff6e0'], [both(oval(465, 815, 26, 14)).join(' '), '#ffd24d']] },

{ id: 'slime', name: 'Slime jar', path: 'cute', level: 1, bg: '#d5b8ff',
  yours: 'Glitter slime? Rainbow slime? Mix two colors and see.',
  steps: [
    'Outline',
    [['Draw the lid.', 'A flat box with round corners.'], 'M330 170 L670 170 C690 170 700 180 700 200 L700 250 C700 270 690 280 670 280 L330 280 C310 280 300 270 300 250 L300 200 C300 180 310 170 330 170 Z'],
    [['Draw the jar.', 'Out at the shoulders, straight down, and around the bottom.'], 'M340 280 C330 325 250 330 250 405 L250 800 C250 850 290 870 340 870 L660 870 C710 870 750 850 750 800 L750 405 C750 330 670 325 660 280'],
    [['Draw the top of the slime.', 'One wavy, gooey line from side to side.'], 'M250 470 C300 430 350 505 400 460 C450 425 480 500 540 470 C600 440 650 505 750 460'],
    [['Give the slime a silly face.', 'One eye bigger than the other, and a wide, wobbly mouth with a tongue.'], circle(405, 600, 48), dot(415, 608, 20), circle(590, 595, 36), dot(584, 602, 15), 'M400 700 C450 740 550 740 610 690', 'M480 728 C480 780 550 780 552 722'],
    'Shading',
    [['Shade the lid and one side.', 'Lines on the right of the lid, and down the right side of the slime.'], hatch('M640 178 L670 178 C688 180 692 190 692 205 L692 250 C690 265 680 272 665 272 L640 272 Z', 11), hatch('M695 500 L742 485 L742 800 C740 840 710 860 665 862 C695 800 700 650 695 500', 15)],
    [['Add a shine on the glass.', 'Two thin lines on the left. Leave them white when you color, and the jar looks like real glass.'], '~M285 520 L285 700', '~M285 730 L285 760', '~M285 400 C290 375 310 362 335 352'],
    'Pattern',
    [['Add bubbles.', 'Circles of different sizes, floating up through the goo.'], '~' + circle(330, 800, 20), '~' + circle(385, 825, 11), '~' + circle(645, 775, 18), '~' + circle(495, 530, 14), '~' + circle(330, 500, 9), '~' + circle(660, 530, 10), '~' + circle(430, 790, 8)],
    [['Add lines on the lid, and stars.', 'Straight lines around the lid for grip, and three little stars around the jar.'], [350, 400, 450, 500, 550, 600].map(x => `~M${x} 190 L${x} 260`), [[165, 350], [850, 300], [840, 640]].map(([x, y]) => `~M${x} ${y - 38} L${x + 10} ${y - 10} L${x + 38} ${y} L${x + 10} ${y + 10} L${x} ${y + 38} L${x - 10} ${y + 10} L${x - 38} ${y} L${x - 10} ${y - 10} Z`)]
  ],
  fills: [['M340 280 C330 325 250 330 250 405 L250 800 C250 850 290 870 340 870 L660 870 C710 870 750 850 750 800 L750 405 C750 330 670 325 660 280 Z', '#e8f7ff'], ['M250 470 C300 430 350 505 400 460 C450 425 480 500 540 470 C600 440 650 505 750 460 L750 800 C750 850 710 870 660 870 L340 870 C290 870 250 850 250 800 Z', '#7ddc6f'],
    ['M330 170 L670 170 C690 170 700 180 700 200 L700 250 C700 270 690 280 670 280 L330 280 C310 280 300 270 300 250 L300 200 C300 180 310 170 330 170 Z', '#ff8fc0'], [circle(405, 600, 48) + ' ' + circle(590, 595, 36), '#ffffff'], ['M480 728 C480 780 550 780 552 722 C530 732 500 734 480 728 Z', '#f0506e'],
    [[[165, 350], [850, 300], [840, 640]].map(([x, y]) => `M${x} ${y - 38} L${x + 10} ${y - 10} L${x + 38} ${y} L${x + 10} ${y + 10} L${x} ${y + 38} L${x - 10} ${y + 10} L${x - 38} ${y} L${x - 10} ${y - 10} Z`).join(' '), '#ffd24d', 3]] },

{ id: 'penguin', name: 'Penguin', path: 'bonus', bonus: true, level: 1, bg: '#bfe3f5',
  yours: 'Is your penguin on ice, at the beach, or in space?',
  steps: [
    'Outline',
    [['Draw a tall egg.', 'Round at the top, wide at the bottom. Penguins are shaped like bowling pins.'], 'M500 140 C320 140 270 330 270 540 C270 760 360 850 500 850 C640 850 730 760 730 540 C730 330 680 140 500 140 Z'],
    [['Draw the white front.', 'Like a heart at the top that turns into a big round tummy.'], both('M500 320 C460 225 330 255 345 385 C352 445 368 470 350 540 C325 700 400 800 500 800')],
    [['Add the eyes and beak.', 'Two dots and a small triangle, close together.'], both(dot(428, 355, 19, 24)), 'M462 395 L538 395 L500 450 Z'],
    [['Draw the flippers.', 'One on each side, held out for balance. Penguins waddle!'], both('M283 430 C200 490 145 590 170 680 C225 672 262 640 273 600')],
    [['Give it feet.', 'Two flat webbed feet, pointing out.'], both('M395 832 C330 850 305 890 330 905 L455 905 C475 885 465 862 455 847')],
    'Shading',
    [['Shade the tummy.', 'A few lines around the bottom. Now it looks nice and full of fish.'], hatch('M362 660 C385 760 440 800 500 800 C560 800 615 760 638 660 C600 735 550 755 500 755 C450 755 400 735 362 660', 14)],
    [['Shade the flippers.', 'Darker near the tips.'], hatch('M185 570 C165 610 162 650 170 680 C225 672 262 640 273 600 C240 625 205 615 185 570', 14).flatMap(both)],
    'Pattern',
    [['Add feathers.', 'Small smiles on the tummy. Penguins have more feathers than most birds.'], 'M425 540 Q450 570 475 540', 'M525 540 Q550 570 575 540', 'M475 605 Q500 635 525 605', 'M425 665 Q450 695 475 665', 'M525 665 Q550 695 575 665'],
    [['Draw a snowy ground.', 'A long bumpy line, and a few flakes.'], 'M60 905 Q180 880 318 900', 'M468 905 L532 905', 'M682 900 Q820 880 940 905', dot(150, 200, 10), dot(230, 330, 8), dot(850, 180, 10), dot(790, 330, 8), dot(110, 420, 8), dot(890, 450, 10)]
  ],
  fills: [[both('M283 430 C200 490 145 590 170 680 C225 672 262 640 273 600 Z').join(' '), '#4d5b8c'], ['M500 140 C320 140 270 330 270 540 C270 760 360 850 500 850 C640 850 730 760 730 540 C730 330 680 140 500 140 Z', '#5a6aa0'],
    [both('M500 320 C460 225 330 255 345 385 C352 445 368 470 350 540 C325 700 400 800 500 800 Z').join(' '), '#ffffff'], [both(oval(395, 420, 28, 18)).join(' '), '#ffc1cf'], ['M462 395 L538 395 L500 450 Z', '#ffb03a'], [both('M395 832 C330 850 305 890 330 905 L455 905 C475 885 465 862 455 847 Z').join(' '), '#ffb03a']] },

{ id: 'robot', name: 'Robot', path: 'bonus', bonus: true, level: 2, bg: '#ffd98a',
  yours: 'What job does your robot do? Draw its tools.',
  steps: [
    'Outline',
    [['Draw a square head.', 'A box with round corners. Leave room on top for the antenna.'], 'M340 170 L660 170 C690 170 700 180 700 210 L700 390 C700 420 690 430 660 430 L340 430 C310 430 300 420 300 390 L300 210 C300 180 310 170 340 170 Z'],
    [['Draw the eyes and mouth.', 'Two circles with dots, and a long box for a mouth.'], both(circle(405, 270, 45)), both(dot(405, 270, 18)), 'M400 350 L600 350 L600 392 L400 392 Z'],
    [['Add an antenna and ears.', 'A line with a ball on top, and a small box on each side.'], 'M500 170 L500 105', circle(500, 78, 27), both('M300 250 L262 250 L262 345 L300 345')],
    [['Draw the neck and body.', 'A short neck, then a bigger box.'], both('M455 430 L455 475'), 'M320 475 L680 475 C705 475 715 485 715 510 L715 735 C715 760 705 770 680 770 L320 770 C295 770 285 760 285 735 L285 510 C285 485 295 475 320 475 Z'],
    [['Add bendy arms.', 'Two lines that curve together, with a claw at the end like the letter C.'], both('M285 530 C190 530 150 600 160 675'), both('M285 580 C225 585 200 620 208 670'), both('M160 675 C105 690 100 780 150 795 L158 750 C150 735 160 722 184 722 C208 722 218 735 210 750 L222 793 C268 775 258 690 208 670 Q184 662 160 675')],
    [['Draw the legs.', 'Straight down, then big heavy boots.'], both('M385 770 L385 850'), both('M445 770 L445 850'), both('M330 920 C330 865 360 850 385 850 L445 850 C465 850 470 870 470 920 Z')],
    'Shading',
    [['Shade one side.', 'Metal has sharp shadows. Fill a neat stripe down the right side.'], hatch('M665 180 L692 195 L692 405 L665 422 Z', 12), hatch('M678 482 L708 500 L708 745 L678 763 Z', 12)],
    [['Shade under the head.', 'The head blocks the light, so the top of the body is dark in the middle.'], hatch('M400 478 L600 478 L570 510 L430 510 Z', 12)],
    'Pattern',
    [['Add buttons and dials.', 'A round dial, some lights, and a panel. Make up what they do.'], 'M335 545 L480 545 L480 700 L335 700 Z', circle(408, 600, 32), 'M408 600 L425 580', 'M355 660 L460 660', circle(560, 565, 18), circle(620, 565, 18), 'M540 625 L640 625', 'M540 660 L640 660', 'M540 695 L640 695'],
    [['Add bolts and a grin.', 'Dots in the corners, and lines across the mouth.'], both(dot(330, 200, 8)), both(dot(330, 402, 8)), 'M440 350 L440 392', 'M480 350 L480 392', 'M520 350 L520 392', 'M560 350 L560 392']
  ],
  fills: [[circle(500, 78, 27), '#f0506e'], [both('M300 250 L262 250 L262 345 L300 345 Z').join(' ') + ' M455 430 L545 430 L545 475 L455 475 Z ' + both('M385 770 L385 850 L445 850 L445 770 Z').join(' '), '#9a96a3'],
    [both('M285 530 C190 530 150 600 160 675 L208 670 C200 620 225 585 285 580 Z').join(' '), '#c3cbd8'], [both('M160 675 C105 690 100 780 150 795 L158 750 C150 735 160 722 184 722 C208 722 218 735 210 750 L222 793 C268 775 258 690 208 670 Q184 662 160 675 Z').join(' '), '#f0506e'],
    ['M340 170 L660 170 C690 170 700 180 700 210 L700 390 C700 420 690 430 660 430 L340 430 C310 430 300 420 300 390 L300 210 C300 180 310 170 340 170 Z M320 475 L680 475 C705 475 715 485 715 510 L715 735 C715 760 705 770 680 770 L320 770 C295 770 285 760 285 735 L285 510 C285 485 295 475 320 475 Z', '#6cc7f5'],
    [both('M330 920 C330 865 360 850 385 850 L445 850 C465 850 470 870 470 920 Z').join(' '), '#f0506e'], [both(circle(405, 270, 45)).join(' ') + ' M400 350 L600 350 L600 392 L400 392 Z', '#ffffff']] },

{ id: 'donut', name: 'Donut', path: 'bonus', bonus: true, level: 1, bg: '#c4b7f0',
  yours: 'Invent a flavor! Rainbow pickle? Moon cheese?',
  steps: [
    'Outline',
    [['Draw a big circle.', 'Almost as big as the page. Go slowly, or do it in two halves.'], circle(500, 500, 340)],
    [['Draw the hole.', 'A small circle, right in the middle.'], circle(500, 480, 95)],
    [['Add the icing.', 'A wavy line all the way around, just inside the edge. Let it drip!'], 'M200 470 C190 270 340 195 500 195 C660 195 810 270 800 470 C800 560 770 610 730 590 C690 570 680 640 660 690 C640 740 590 720 575 680 C560 640 520 650 510 700 C500 760 440 760 430 700 C420 640 370 650 350 680 C320 720 270 690 270 630 C270 570 200 570 200 470 Z'],
    [['Give it a face.', 'Two eyes and a smile, under the hole.'], both(dot(410, 610, 14, 18)), 'M472 610 Q500 642 528 610'],
    'Shading',
    [['Shade the bottom.', 'Follow the round edge with slanted lines.'], hatch('M190 640 C250 780 370 840 500 840 C630 840 750 780 810 640 C740 750 630 785 500 785 C370 785 260 750 190 640', 15)],
    [['Shade inside the hole.', 'Only at the top. The icing makes a shadow there.'], hatch('M408 462 C415 410 455 385 500 385 C545 385 585 410 592 462 C570 425 540 412 500 412 C460 412 430 425 408 462', 11)],
    'Pattern',
    [['Add sprinkles.', 'Short lines pointing every which way. As many as you like.'], 'M300 340 L330 320', 'M400 260 L420 290', 'M490 240 L530 245', 'M610 280 L590 310', 'M690 330 L720 355', 'M740 450 L735 490', 'M650 420 L680 440', 'M660 540 L635 560', 'M250 450 L280 465', 'M330 440 L345 410', 'M300 560 L330 545', 'M560 340 L540 325'],
    [['Add shine.', 'Two curved lines near the top left. Now the icing looks wet and sticky.'], 'M240 400 C255 310 310 260 370 240', 'M268 418 Q272 395 282 376']
  ],
  fills: [[circle(500, 500, 340), '#e3ab6a'], ['M200 470 C190 270 340 195 500 195 C660 195 810 270 800 470 C800 560 770 610 730 590 C690 570 680 640 660 690 C640 740 590 720 575 680 C560 640 520 650 510 700 C500 760 440 760 430 700 C420 640 370 650 350 680 C320 720 270 690 270 630 C270 570 200 570 200 470 Z', '#ff8fc0'], [circle(500, 480, 95), '#f4eefa']] },

{ id: 'fish-real', of: 'fish', name: 'Realistic fish', path: 'animals', level: 3, bg: '#8fdcf2',
  yours: 'Real fish are dark on top and pale underneath. That way they hide from above and below.',
  steps: [
    'Outline',
    [['Draw the long body.', 'Start at the nose. One curve over the top and a fuller one underneath. Leave the tail end open, and quite narrow.'], 'M130 500 C200 410 330 338 470 335 C600 335 700 400 780 455', 'M130 500 C150 545 210 590 300 625 C380 655 460 660 540 645 C640 622 710 575 780 535'],
    [['Add the tail.', 'It sweeps out to two points with a soft dip between them, like a crescent moon.'], 'M780 455 C820 420 880 350 930 315 C912 390 878 450 872 495 C880 545 915 605 930 685 C880 640 820 580 780 535'],
    [['Draw the mouth and eye.', 'A short line, tilting down. The eye sits higher than you’d think, close to the top of the head.'], 'M130 500 C150 503 178 512 196 530', circle(228, 452, 30), dot(228, 452, 17)],
    [['Draw the gill cover.', 'Two curves, one inside the other. This is the hard plate that opens and closes when a fish breathes.'], 'M330 368 C388 430 392 540 338 638', 'M298 388 C340 440 345 530 306 588'],
    [['Add the top fin.', 'It rises quickly, then slopes down toward the tail.'], 'M380 347 C410 262 465 225 520 222 C565 262 630 305 692 390'],
    [['Add the fins below.', 'One on the side, just behind the gills, and two under the belly.'], 'M385 530 C440 515 505 555 525 612 C470 628 408 600 385 530 Z', 'M430 658 C445 712 490 748 532 750 C534 715 530 680 520 649', 'M620 627 C640 675 680 695 715 695 C712 655 705 615 695 588'],
    'Shading',
    [['Shade the back.', 'This is the darkest part of a real fish. Fill the top with slanted lines, thinning out as you come down.'], hatch('M200 425 C260 380 370 338 470 335 C600 335 700 400 780 455 L778 480 C690 440 600 400 480 395 C400 392 330 400 270 415 Z', 13)],
    [['Shade the belly.', 'Leave a clean bright band through the middle. That’s the shine.'], hatch('M210 585 C240 603 270 615 300 625 C380 655 460 660 540 645 C640 622 710 575 780 535 L770 520 C690 560 620 590 540 605 C440 622 330 615 210 585', 14)],
    'Pattern',
    [['Draw the fin lines.', 'Every fin has thin bones inside. Start at the body and let the lines spread apart.'], [[410, 336, 440, 262], [450, 334, 482, 236], [495, 334, 522, 232], [540, 340, 562, 268], [585, 350, 602, 300], [630, 366, 642, 334], [790, 462, 905, 345], [792, 474, 888, 405], [794, 487, 868, 458], [794, 502, 868, 520], [792, 514, 886, 580], [790, 526, 906, 652], [402, 540, 500, 600], [408, 558, 470, 608], [415, 536, 510, 580], [455, 668, 495, 735], [485, 662, 518, 735], [645, 628, 690, 685], [668, 616, 704, 675]].map(([a, b, c, d]) => `~M${a} ${b} L${c} ${d}`)],
    [['Add rows of scales.', 'Small curves, all facing the same way, like roof tiles. Shift each row so they fit between the ones before.'], scales(410, 590)],
    [['More scales, near the tail.', 'Make them smaller as you get close to the tail. You don’t need to do them all.'], scales(602, 760)]
  ],
  fills: [['M380 347 C410 262 465 225 520 222 C565 262 630 305 692 390 L600 420 L400 420 Z', '#d98b3f'], ['M430 658 C445 712 490 748 532 750 C534 715 530 680 520 640 Z M620 627 C640 675 680 695 715 695 C712 655 705 615 695 580 Z', '#e59f55'],
    ['M780 455 C820 420 880 350 930 315 C912 390 878 450 872 495 C880 545 915 605 930 685 C880 640 820 580 780 535 Z', '#d98b3f'], ['M130 500 C200 410 330 338 470 335 C600 335 700 400 780 455 L780 535 C710 575 640 622 540 645 C460 660 380 655 300 625 C210 590 150 545 130 500 Z', '#f2b15e'],
    ['M130 500 C200 410 330 338 470 335 C600 335 700 400 780 455 L780 480 C690 440 600 405 480 400 C350 398 220 430 130 500 Z', '#c8702c'], ['M130 500 C150 545 210 590 300 625 C380 655 460 660 540 645 C640 622 710 575 780 535 L770 520 C690 555 620 580 540 592 C400 610 250 590 130 500 Z', '#fbe3bd'],
    ['M385 530 C440 515 505 555 525 612 C470 628 408 600 385 530 Z', '#e59f55'], [circle(228, 452, 30), '#fff3cf']] },

{ id: 'cat-real', of: 'cat', name: 'Realistic cat', path: 'animals', level: 3, bg: '#ffb4a2',
  yours: 'Look at the fur first. It is never just one color.',
  steps: [
    'Outline',
    [['Draw the head.', 'Not a circle! Narrow at the top, widest at the cheeks, then in again to a small chin.'], 'M425 283 Q500 266 575 283', both('M345 335 C290 400 262 480 285 560 C305 640 380 712 440 738 Q470 750 500 750')],
    [['Add tall ears.', 'Wide at the bottom, with a soft point. Then a smaller curve inside each one.'], both('M345 335 C318 280 305 205 318 145 C365 180 408 230 427 283'), both('M358 316 C341 272 333 230 337 193 C364 218 388 252 402 288')],
    [['Draw the eyes.', 'Lemon shapes, tilting down toward the nose. That tilt is what makes it a cat.'], both('M330 450 C355 406 422 405 454 466 C425 494 358 492 330 450 Z')],
    [['Add thin pupils and dark lids.', 'Tall narrow ovals. In the dark they grow round to let in more light.'], both(dot(393, 449, 13, 34)), both('M318 446 C346 392 428 390 464 474')],
    [['Draw the nose and mouth.', 'A small soft triangle, a short line down, then a curve out to each side.'], 'M462 566 C480 556 520 556 538 566 C535 590 514 604 500 612 C486 604 465 590 462 566 Z', 'M500 612 L500 640', both('M500 640 C480 674 428 680 398 654')],
    [['Draw the neck.', 'Two long curves, getting wider as they go down.'], both('M335 662 C285 740 245 820 228 930')],
    'Shading',
    [['Shade inside the ears.', 'Darkest at the bottom. Leave the edges light.'], hatch('M358 316 C341 272 333 230 337 193 C364 218 388 252 402 288 Z', 12).flatMap(both)],
    [['Shade beside the nose.', 'A long soft shadow on each side makes the nose stand out from the face.'], hatch('M452 480 C468 510 466 540 458 566 L440 560 C446 530 444 505 432 490 Z', 10).flatMap(both), hatch('M455 690 C480 702 520 702 545 690 L535 712 C515 720 485 720 465 712 Z', 10)],
    [['Shade under the chin.', 'The head makes a big shadow on the neck. Go darker right under the chin.'], hatch('M335 662 C370 705 410 728 440 738 Q500 762 560 738 C590 728 630 705 665 662 L690 710 C640 780 580 815 500 815 C420 815 360 780 310 710 Z', 14)],
    'Pattern',
    [['Draw the stripes.', 'Tabby cats wear a letter M on their forehead. Then add stripes on the cheeks.'], 'M500 300 L500 385', both('M465 296 C468 335 455 365 430 385'), both('M428 306 C425 335 405 360 375 378'), both('M276 510 C315 508 345 520 368 542'), both('M286 565 C322 560 350 572 372 592'), both('M312 625 C340 612 365 616 388 630')],
    [['Add fur.', 'Short quick flicks. Always go the way the fur grows: out from the nose, and down the chest.'], both('~M300 420 L278 408'), both('~M288 455 L264 448'), both('~M440 330 L436 305'), both('~M480 420 L478 395'), both('~M486 460 L484 430'), both('~M300 770 L286 812'), both('~M340 800 L330 845'), both('~M380 840 L374 885'), both('~M425 850 L422 900'), '~M475 860 L474 915', '~M525 860 L526 915', both('~M290 850 L276 895'), both('~M335 880 L326 925')],
    [['Add long whiskers.', 'One fast, smooth stroke each. Whiskers help a cat feel its way in the dark.'], both('~M425 610 Q300 570 150 585'), both('~M422 628 Q300 615 140 650'), both('~M428 645 Q320 660 170 720'), both(dot(432, 606, 4)), both(dot(420, 626, 4)), both(dot(436, 642, 4))]
  ],
  fills: [['M335 662 C285 740 245 820 228 930 L772 930 C755 820 715 740 665 662 Z', '#c39a72'], ['M400 760 C420 830 440 890 445 930 L555 930 C560 890 580 830 600 760 Z', '#f1e2cd'], [both('M345 335 C318 280 305 205 318 145 C365 180 408 230 427 283 Z').join(' '), '#b58a62'], [both('M358 316 C341 272 333 230 337 193 C364 218 388 252 402 288 Z').join(' '), '#e8b3a4'],
    ['M425 283 Q500 266 575 283 L655 335 C710 400 738 480 715 560 C695 640 620 712 560 738 Q500 762 440 738 C380 712 305 640 285 560 C262 480 290 400 345 335 Z', '#cda47b'], ['M500 540 C450 560 400 600 392 650 C410 710 460 738 500 742 C540 738 590 710 608 650 C600 600 550 560 500 540 Z', '#f1e2cd'],
    [both('M330 450 C355 406 422 405 454 466 C425 494 358 492 330 450 Z').join(' '), '#c5d35a'], ['M462 566 C480 556 520 556 538 566 C535 590 514 604 500 612 C486 604 465 590 462 566 Z', '#d98880']] },

{ id: 'puppy-real', of: 'puppy', name: 'Realistic dog', path: 'animals', level: 3, bg: '#ffd98a',
  yours: 'Do you know a dog? Change the ears and the colors to match.',
  steps: [
    'Outline',
    [['Draw the top of the head.', 'One gentle curve. Dogs have a flatter head than you might think.'], 'M360 290 Q500 222 640 290'],
    [['Draw the floppy ears.', 'They fold at the top, then hang down past the cheeks like socks on a line.'], both('M360 290 C290 268 225 330 215 430 C205 530 235 625 290 642 C332 622 348 540 352 450 C348 390 350 330 360 290')],
    [['Draw the big nose.', 'Wide on top and narrow below, like a rounded heart. Then two nostrils.'], 'M440 545 C445 512 555 512 560 545 C560 585 520 604 500 610 C480 604 440 585 440 545 Z', both(dot(472, 556, 12, 8))],
    [['Draw the muzzle.', 'The muzzle is the part that sticks out. Come down from between the eyes, around the lips, and up to the nose.'], both('M452 475 C415 520 378 580 390 645 C402 700 470 702 500 652'), 'M500 610 L500 652'],
    [['Draw kind eyes.', 'A circle with a curve over the top and one below. The curves are the eyelids.'], both(circle(408, 430, 32)), both(dot(408, 428, 15)), both('M362 428 C380 380 437 380 455 430'), both('M370 448 Q410 484 448 448')],
    [['Add the jaw and tongue.', 'A curve under the mouth, and a tongue hanging out in the middle. Happy dog!'], both('M425 690 C435 752 468 780 500 781'), 'M468 684 C464 738 484 756 500 756 C516 756 536 738 532 684', both('M343 545 C348 600 368 640 393 662')],
    [['Draw the neck and collar.', 'Two lines down, then two curves across. Hang a round tag from it.'], both('M300 640 C284 735 255 830 235 935'), 'M282 745 Q500 862 718 745', 'M271 792 Q500 912 729 792', circle(500, 886, 32)],
    'Shading',
    [['Shade the ears.', 'Darkest where they fold and along the bottom edge.'], hatch('M225 520 C228 590 250 632 290 642 C332 622 348 540 352 450 C330 540 290 590 225 520', 13).flatMap(both)],
    [['Shade around the eyes.', 'Between the eyes and down the sides of the muzzle. Now the nose comes toward you.'], hatch('M452 475 C425 508 400 545 390 590 L372 560 C375 520 400 490 440 470 Z', 11).flatMap(both), both('~M455 440 L462 400'), both('~M466 450 L472 412')],
    [['Shade the nose and under the jaw.', 'Press harder here, but leave a small light spot on top of the nose. That makes it look wet.'], hatch('M441 552 C444 585 480 604 500 610 C520 604 556 585 559 552 C540 575 520 582 500 582 C480 582 460 575 441 552', 9), hatch('M400 690 C420 760 460 781 500 781 C540 781 580 760 600 690 L650 720 C620 780 580 800 500 803 C420 800 380 780 350 720 Z', 13)],
    'Pattern',
    [['Add short fur on the face.', 'Little flicks, up and away from the nose.'], '~M500 300 L500 265', both('~M460 305 L455 272'), both('~M420 318 L408 288'), both('~M480 370 L477 335'), both('~M440 365 L432 335'), both('~M385 360 L372 338'), both('~M368 500 L352 510'), both('~M372 600 L358 608'), both(dot(432, 620, 4)), both(dot(418, 640, 4)), both(dot(444, 645, 4))],
    [['Add longer fur on the ears and neck.', 'Longer strokes, all hanging down.'], both('~M250 380 C240 430 238 480 244 520'), both('~M280 350 C268 410 264 480 270 550'), both('~M312 340 C300 410 298 490 300 570'), both('~M320 850 L308 905'), both('~M365 875 L358 928'), both('~M410 890 L406 935'), both('~M282 850 L268 900')]
  ],
  fills: [['M300 640 C284 735 255 830 235 935 L765 935 C745 830 716 735 700 640 Z', '#dfae6c'], ['M282 745 Q500 862 718 745 L729 792 Q500 912 271 792 Z', '#d8435e'], [circle(500, 886, 32), '#ffd24d'],
    ['M360 290 Q500 222 640 290 C652 330 652 390 648 450 L657 545 C650 610 630 645 605 665 C590 740 545 781 500 781 C455 781 410 740 395 665 C370 645 350 610 343 545 L352 450 C348 390 350 330 360 290 Z', '#eabf80'],
    ['M500 420 C470 440 460 470 452 475 C415 520 378 580 390 645 C400 690 425 690 425 690 C435 752 468 780 500 781 C532 780 565 752 575 690 C575 690 600 690 610 645 C622 580 585 520 548 475 C540 470 530 440 500 420 Z', '#f8e6c8'],
    ['M468 670 C464 738 484 756 500 756 C516 756 536 738 532 670 L500 652 Z', '#f48a9b'], [both('M360 290 C290 268 225 330 215 430 C205 530 235 625 290 642 C332 622 348 540 352 450 C348 390 350 330 360 290 Z').join(' '), '#c08a4c'],
    [both(circle(408, 430, 32)).join(' '), '#b9783a'], ['M440 545 C445 512 555 512 560 545 C560 585 520 604 500 610 C480 604 440 585 440 545 Z', '#5a4a52']] }
].map(l => {
  let part = 'Outline';
  const steps = [];
  for (const s of l.steps) if (typeof s === 'string') part = s; else { const [say, tell = say] = [].concat(s[0]); steps.push({ part, say, tell, lines: s.slice(1).flat() }); }
  return { ...l, steps };
});
