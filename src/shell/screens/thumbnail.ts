import { h } from '../ui';

const ink = '#20254b', gold = '#ffdb46', red = '#ff5064', blue = '#43dbff', white = '#fff';
const path = (d: string, fill = 'none') => '<path d="' + d + '" fill="' + fill + '"/>';
const dot = (x: number, y: number, r: number, fill: string) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
const spark = path('M80 10l4 14 12-6-8 12 10 5-14 1-4 14-4-14-14-1 10-5-8-12 12 6Z', gold);
const ball = dot(80,40,26,white);
const art: Record<string, [string,string]> = {
  'sumo-bump': ['#ff8752', path('M19 54Q80 28 141 54Q80 83 19 54Z',white)
    + dot(53,40,19,red) + dot(107,40,19,blue) + path('M54 33l9 5m34 0 9-5') + spark],
  'light-trails': ['#4630ad', path('M0 56H53V19H91M160 22H114V57H78')
    + '<g stroke-width="6" stroke="#52fcff">' + path('M0 56H53V19H91') + '</g>'
    + '<g stroke-width="6" stroke="#ff6385">' + path('M160 22H114V57H78') + '</g>' + dot(91,19,6,white)+dot(78,57,6,white)],
  'tank-twirl': ['#67ca89', path('M76 33L111 12L117 22L82 43Z',gold)+dot(71,39,18,'#8de456')
    + path('M48 39H96Q116 52 96 65H48Q28 52 48 39Z',ink)+[51,72,93].map(x=>dot(x,52,7,white)).join('')],
  'meteor-dodge': ['#554ca9', path('M47 36L117 4L99 25L135 15L76 62Z',gold)+dot(63,47,19,red)+dot(57,42,5,'#bc435c')+dot(69,53,3,ink)],
  'laser-jump': ['#6633ad', path('M0 51H160V59H0',red)+path('M61 27L78 11L98 27L82 43Z',blue)+path('M75 26l4 3m6-7 4 3')],
  'bomb-tag': ['#ff7063', path('M81 30Q77 3 108 17')+dot(74,44,22,ink)+dot(65,36,6,white)+'<g transform="translate(52 -4) scale(.7)">'+spark+'</g>'],
  'bumper-soccer': ['#26bc87', ball+path('M80 28L93 37L88 51H72L67 37Z',ink)+path('M80 28V14M93 37L104 32M67 37L56 32M72 51L65 61M88 51L95 61')],
  'ping-square': ['#397dd1', path('M48 18H59V57H48ZM101 26H112V65H101Z',red)+dot(83,27,9,white)+path('M67 46L75 38')],
  'snowball-fight': ['#399ee1', path('M21 45L61 5L102 52L119 27L157 72H5Z','#b6ecff')+dot(82,43,22,white)+dot(59,19,6,white)+dot(111,38,5,white)],
  'coin-grab': ['#f39739', dot(80,40,26,gold)+dot(80,40,19,'#ffb32c')+path('M80 29V51',white)+dot(40,26,6,gold)+dot(119,50,8,gold)],
  'kart-rally': ['#309ecc', path('M15 42H42M24 32H45M41 54L50 34L82 32L94 45H116V56Z',red)+dot(59,55,11,ink)+dot(102,55,10,ink)+dot(59,55,4,white)+dot(102,55,4,white)+dot(71,25,12,gold)+path('M72 23H83')],
  'king-of-the-hill': ['#a459d3',path('M44 21L64 36L80 12L96 36L116 21L107 60H53Z',gold)+dot(80,44,6,red)+path('M54 53H106')],
  showdown: ['#ffac53',path('M48 44L60 16Q80 26 100 16L112 44Z','#c46b34')+path('M50 35H110V46H50Z',red)+path('M29 36Q80 57 131 36Q121 69 80 59Q39 69 29 36Z',gold)],
  'lava-floor': ['#fc5640',path('M0 61L32 44L50 58L75 39L93 63L125 41L160 65V80H0',gold)+path('M45 25L79 13L115 25L102 47H58Z','#716289')+path('M45 25L80 34L115 25M80 34V46')],
  'fruit-slash': ['#24bea7',path('M44 31A37 37 0 0 0 118 31Z','#92ef64')+path('M51 31A30 30 0 0 0 111 31Z',red)+path('M66 41l2 3m11 5v3m14-8 2-3')+path('M31 43L131 7L97 26Z',white)],
  'balloon-joust': ['#40c9ed',path('M63 43Q56 57 72 69M98 49L91 66')+dot(63,28,18,red)+dot(98,36,16,gold)+dot(57,22,4,white)+dot(93,30,4,white)],
  'gem-miner': ['#6540b2',path('M44 31L59 13H101L116 31L80 67Z',blue)+path('M44 31H116M59 13L68 31L80 67L92 31L101 13M68 31L80 13L92 31')],
  'spike-climb': ['#4675b7',path('M26 65L40 38L54 65L68 38L82 65L96 38L110 65L124 38L138 65Z',white)+path('M69 21L82 9L95 22L82 35Z',gold)],
  'hoop-shot': ['#6445ad',dot(80,40,26,'#ff9034')+path('M54 40H106M80 14V66M63 21Q84 39 63 59M97 21Q76 39 97 59')],
  'chair-dash': ['#e76495',path('M56 41V14H99V41H110V51H55Z',gold)+path('M55 41H99M62 51V65M103 51V65M28 34H45M37 24H46')],
};

export function thumbnail(id: string, fallback: string) {
  if (!art[id]) return h('div', { class: 'game-icon' }, fallback);
  const [color, drawing] = art[id];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80" width="160" height="80">'
    + '<rect width="160" height="80" fill="' + color + '"/>'
    + '<path fill="white" opacity=".14" d="M0 0H120L0 60ZM160 80H40L160 20Z"/>'
    + '<g stroke="' + ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</g></svg>';
  return h('img', { alt: '', src: 'data:image/svg+xml,' + encodeURIComponent(svg), draggable: false });
}
