// Art coordinates match the 148 × 148 viewport used by the chat column.
const { sin, cos, PI, hypot, atan2 } = Math
export const stride = 400 / 5.5
export const frameMs = 45
const ink = '#302047'
const path = (d, fill, stroke = 'none', width = .55) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const draw = (d, fill, width) => path(d, fill, ink, width)
const line = (d, stroke, width) => path(d, 'none', stroke, width)
const group = (t, content) => `<g transform="${t}">${content}</g>`
const at = (x,y,angle,content) => group(`translate(${x} ${y}) rotate(${angle})`, content)
const grad = (id, cols, direction='0% 0% 100% 0%') => {
  const [x1,y1,x2,y2] = direction.split(' ')
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
    cols.split(' ').map((c,i,a) => `<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')+
    '</linearGradient>'
}
const down = '0% 0% 0% 100%'
const diag = '0% 0% 100% 100%'
const defs = [
  grad('navy','222043 474180 272454 282044',diag),
  grad('iris','5958ad ac75df 9d59c8 544092',diag),
  grad('light','a073cf 86adf4 a0e9ff ffcdf4 9986ed'),
  grad('gold','a96e6e ffe5cd fff6d5 be8375 ffdcca'),
  grad('pearl','b8a2cd f3e3f5 fff7f2 f7e7f5 d0b5d9'),
  grad('skin','efa6b3 ffd6c9 ffeade ffd3c8'),
  grad('shade','ad738f eab5b9 f9cfc8 ecaeb1'),
  grad('mane','343672 4854a4 6879c8 9f6bd9 d482ee',down),
  grad('curls','4a519c 7282ce 9fa1f4 dc94ff ffc6fe',diag),
  grad('lock','5365b1 7689de 9e93f1 dc92fa fac7ff',down),
  grad('inner','474991 6979d1 9991eb ad7de0',down),
  grad('tail','d58af4 91b9f3 7270cb 554f9e', '0% 100% 85% 20%'),
].join('')
const navy='url(#navy)', iris='url(#iris)', gold='url(#gold)', pearl='url(#pearl)'
const skin='url(#skin)', sheen='url(#light)'
function star(x,y,r,a=0){
  return group(`translate(${x} ${y}) rotate(${a}) scale(${r})`,
    draw('M0 -1.15L.37 -.36 1.09 0 .35 .38 0 1.4 -.37 .37 -1.09 0 -.37 -.36Z',gold,.15)+
    path('M0 -.88L.3 -.29 .84 0 .28 .29 0 1.06 -.29 .3 -.84 0 -.29 -.29Z','#6b67ca')+
    path('M0 0L0 -.88 .3 -.29 .84 0Z','#fff2ff')+
    path('M0 0L.84 0 .28 .29 0 1.06Z','#b752d2')+
    path('M0 0L0 1.06 -.29 .3Z','#90dfff')+path('M0 0L-.84 0 -.29 -.29Z','#d7f7ff'))
}

// Trailing locks, flyaways and tail are redrawn along delayed arcs.
function hair(t){
  const a=3.1*sin(t-.9), b=2.7*sin(2*t-1.8), c=4*sin(t-1.65)
  return draw(`M95 46 C109 72 128 65 ${124-a} ${81-b} Q${123-a} 74 111 73 Q${121-a} 79 ${120-a} ${89-b}
    C${118-a} ${99-b} ${128-a} ${94-b} ${125-a} ${90-b} Q${130-a} ${98-b} ${119-a} ${100-b}
    Q${111-a} ${99-b} 113 88 L94 74Z`,'url(#lock)',.45)+
    draw(`M54 36 C53 60 37 57 30 74 Q25 86 19 ${90+b}
    Q16 ${102+b} 34 98 C29 115 52 113 62 103 Q87 110 95 99
    C107 110 119 ${91-b} 108 78 C99 67 107 55 99 38Z`,'url(#mane)')+
    draw(`M86 47 C91 74 106 71 108 ${85-b} Q110 ${93-b} 103 ${96-b}
    C111 ${94-b} 116 ${88-b} 110 78 Q123 89 113 ${98-b}
    C128 87 114 78 108 71 Q103 66 103 57 C110 69 ${120-a} 70 ${118-a} ${62-b}
    C117 69 99 62 99 40Z`,'url(#lock)',.46)+
    line(`M100 55 C102 77 131 76 123 ${89-b} Q121 92 119 91 M111 81 Q116 90 110 ${94-b}`,'#693e89',.42)+
    path(`M103 65 Q105 73 114 78 L110 77 Q114 80 116 86 Q113 79 105 75Z`,'#ffb2fb')+
    draw(`M59 43 C57 72 32 67 29 84 C26 94 38 ${97+b} 30 ${105+b}
    C46 ${101+b} 30 84 48 81 Q35 89 45 ${105+b} Q43 96 54 91 Q65 81 66 48`,'url(#inner)',.44)+
    draw(`M54 38 C52 66 36 61 ${26+a} 72 C${14+a} 87 ${29+c} ${91+b} ${17+c} ${96+b}
    Q${10+c} ${97+b} ${11+c} ${89+b} C${4+c} ${100+b} ${19+c} ${105+b} ${26+c} ${96+b}
    C${35+c} 86 21 83 40 74 Q34 81 38 91 C39 77 55 77 58 63 Q62 54 64 42`,'url(#lock)',.52)+
    path(`M52 54 Q49 66 33 72 L38 68 Q29 70 ${25+a} 78 C27 68 45 66 52 54`,'#a9c8ff')+
    path(`M${24+a} 80 Q${22+a} 85 ${25+c} ${92+b} L${25+c} ${89+b}
    Q${28+c} ${96+b} ${18+c} ${99+b} Q${26+c} ${96+b} ${22+a} 87Z`,'#ffe2ff')+
    draw(`M53 50 C43 67 ${13+a} 59 ${16+a} ${81+b}
    C${9+a} 65 29 64 38 60 Q49 55 51 46`,'url(#lock)',.44)+
    line(`M41 61 C26 64 ${26+a} 53 ${30+a} ${54+b} M${25+a} 72 C${10+a} 76 ${13+c} ${94+b} ${21+c} ${90+b}
    M33 79 C27 91 ${43+c} ${97+b} 33 ${108+b} M41 82 Q52 77 55 70`,'#533975',.48)+
    line(`M49 61 Q44 66 37 69 M45 75 L53 70 M${19+a} 71 L${17+a} 75`,'#e4dcff',.66)+
    path(`M49 54 C46 66 26 66 ${25+a} 80 Q23 69 38 64 L34 67Z`,'#7875cd')+
    path(`M39 71 Q${28+a} 74 ${28+c} 87 Q31 78 36 76 L34 76 Q37 72 44 71Z`,'#d8b1ff')+
    path('M55 55 Q53 69 40 75 L45 71 42 72 Q49 67 51 60Z','#6565b0')+
    path('M40 90 Q37 78 54 71 L49 75 51 75 Q43 79 40 90Z','#a1b1fb')+
    draw(`M49 71 C39 89 20 86 ${23+c} ${104+b}
      Q${24+c} ${98+b} ${29+c} ${97+b} Q${26+c} ${105+b} ${35+c} ${109+b}
      Q${31+c} ${105+b} ${33+c} ${102+b} C${38+c} 91 54 95 53 77
      Q50 84 42 85 Q49 80 49 71Z`,'url(#curls)',.44)+
    path(`M${26+c} ${96+b} C${34+c} 85 42 91 49 84 Q45 89 40 89 L43 89 Q${32+c} 92 ${26+c} ${96+b}`,'#ebbcff')+
    path(`M${32+c} ${105+b} Q${29+c} 95 43 92 L36 93 Q${28+c} ${97+b} ${32+c} ${105+b}`,'#ac73d4')+
    draw(`M94 56 Q95 69 103 80 C117 99 ${106-a} ${101-b} ${101-a} ${107-b}
      Q${106-a} ${106-b} ${109-a} ${102-b} Q${108-a} ${106-b} ${113-a} ${109-b}
      C${109-a} ${102-b} ${122-a} 98 107 80 Q100 73 97 54`,'url(#lock)',.44)+
    path(`M102 76 Q${118-a} 94 ${109-a} ${98-b} Q${113-a} 92 105 83 L108 85Z`,'#f3bcff')+
    line(`M${29+c} ${98+b} Q${19+c} ${106+b} ${27+c} ${110+b} M112 85 Q${120-a} 95 ${114-a} ${99-b}`,'#714f98',.42)+
    path('M83 62Q85 87 105 97L98 96 104 100Q86 98 83 87Z M56 61Q61 82 39 103L47 99 44 104 66 89Z','url(#inner)')+
    path('M92 85Q94 91 101 94L97 91 100 92 96 88 97 90Z M43 101L53 88 49 95 51 94Z','#cbb2ff')+
    line('M110 77Q116 81 118 86 M41 70l-4 2 M17 84l-.2 -1','#fff0fc',.6)
}
function tail(t){
  const y=110+6.8*sin(t-1.2), x=12+3*cos(t-1.6), m=116+3.6*sin(t-.5)
  return draw(`M67 92 C50 99 47 ${m} 34 ${m-5} Q26 ${m-9} ${x+9} ${y-6}
    L${x+11} ${y-8} Q${x+6} ${y-8} ${x+4} ${y-4}
    Q${x} ${y-2} ${x-1} ${y+3} Q${x+2} ${y+1} ${x+6} ${y+4}
    L${x+4} ${y+4} Q${x+12} ${y+6} 28 ${m+3} L25 ${m+3}
    C45 ${m+12} 58 107 69 101Z`,'url(#tail)',.65)+
    path(`M${x+2} ${y-1} Q${x+8} ${y-8} 27 ${m-7} L24 ${m-7}
    Q32 ${m-4} 36 ${m-3} L31 ${m-3} L34 ${m-1} Q${x+10} ${y-4} ${x+2} ${y-1}`,'#bbdcff')+
    path(`M28 ${m+1} Q40 ${m+6} 51 ${m-8} Q42 ${m+8} 32 ${m+3} L34 ${m+3}Z`,'#6957ad')
}

// Heel strike, roll through the sole, toe-off, then a bent-knee swing.
// For frames 1–6 the planted ankle travels back exactly one track increment.
export function foot(i,near){
  const dx = stride/16
  const x = [4*dx,3*dx,2*dx,dx,0,-dx,-2*dx,-3*dx,-4*dx,-20,-18,-13,-6,2,10,16]
  const lift = [.66,0,0,0,0,0,0,.88,4.3,9,12,13,11,8,5.3,3]
  const pitch = [-13,0,0,0,0,0,0,9,29,47,55,48,34,15,-4,-16]
  return [73+(near?-3.4:3.4)+x[i],136.5-lift[i],pitch[i]]
}
const angle = (dx,dy) => -atan2(dx,dy)*180/PI
function leg(i, hip, near){
  const [x,y,pitch]=foot(i,near)
  const hx=73+(near?-4.1:4.1), dx=x-hx, dy=y-hip
  const l=hypot(dx,dy)
  const bend=[1.2,2.4,3.4,3.5,2.7,2,1.8,1.6,2,4.5,8,11,12,10.8,7.6,4][i]
  const kx=hx+.48*dx+bend*dy/l, ky=hip+.48*dy-bend*dx/l
  const length=hypot(x-kx,y-ky), thigh=hypot(kx-hx,ky-hip)
  const flesh=near?skin:'url(#shade)'
  const upper=draw(`M-5 0 Q-6 6 -3.7 ${thigh} Q0 ${thigh+5.9} 3.7 ${thigh} Q6 6 5 0Z`,flesh,.62)+
    (near ? draw(`M-4.6 12 Q0 10.6 4.5 12 L4.3 14 Q0 12.8 -4.4 14Z`,navy,.36)+star(-2,12.8,1.8)+line('M-2 15l.5 1 -.5 1 -.5 -1Z','#92677a',.36) : '')
  const shin = path(`M-3.55 -1 Q-4 6 -2.9 ${length} L3 ${length} Q4 3 3.55 -1Z`,flesh)+
    line(`M-3.55 0 Q-4 6 -2.9 ${length} M3.55 0 Q4 3 3 ${length}`,'#543251',.56)+
    (near?'':draw('M-3.8 3 Q0 5 3.7 3 L3 10 H-3Z',navy,.4))+
    at(0,length,0,draw('M-4.3 -12 Q-1 -14 4.3 -12 L4 -9 Q5 -7 4.3 -6 Q5.4 -5 4.5 -3 L5.4 -.4 Q1 2 -5 .6 Q-6 -1 -4.5 -3 Q-6 -5 -4.5 -6 Q-5.4 -8 -4.3 -9Z',pearl,.55)+
    path('M-4 -9 L2 -7 -3 -7 -1 -5 -4 -6 M4 -5 L-1 -3 2 -2 -4 -1 4 -1 3 -3Z','#d6bedf')+
    line('M-2 -12v2 M0 -12v2 M2 -12v2','#c5a5c8',.4)+star(near?-4:3.8,-10,1.68))
  const shoe = draw('M-4.7 -1 Q.7 .8 4 -1 Q4 1 8 1.6 Q12 2.6 10.4 6.3 Q8.8 7.9 -4 7.4 Q-6 6 -4.7 -1Z',navy,.67)+
    draw('M-5 4 Q3 5.4 10.9 4 L10.55 6.3 Q8 7.9 -4.3 7.4Z',sheen,.44)+
    line('M-4.4 4 Q3 5.5 10.4 4',gold,.65)+path('M0 .1L2.7 -.3 4 3.9 1.4 4Z',iris)+
    line('M6 2.7l1.6 .1','#fff',.7)+star(-3.7,1,1.42)
  return at(hx,hip,angle(kx-hx,ky-hip),upper)+at(kx,ky,angle(x-kx,y-ky),shin)+at(x,y,pitch,shoe)
}

function train(t){
  const a=2.8*sin(2*t-.8), b=3.2*cos(t-.5)
  return at(62,88,11+a+b,
    draw('M3 0 Q0 12 -17 24 L-8 32 Q-4 33 3 34 L5 11Z',navy)+
    path('M-16 24L-13 20 -6 28 2 32 3 34 -8 32Z',iris)+
    line('M-13 21L-6 30 1 12 M-11 21L-5 27',gold,.64)+star(-6,30,2.6)+
    draw('M-13 21 Q-20 27 -18 36 Q-16 30 -10 25Z',navy)+line('M-17.8 35l-1.8 3',gold,.55)+star(-19.5,39,1.8))+
    at(84,89,5+a-b,
    draw('M-2 3 Q7 10 13 25 L2 34 -2 23Z',iris)+
    line('M3 7L6 28 12 24',gold,.6)+star(6,28,2.5)+
    draw('M0 1 C6 10 21 21 17 34 Q17 26 9 22 L-3 7Z',navy)+
    line('M1 5Q19 22 17 34L16 37',gold,.6)+star(16,37,1.95))
}
function dress(t){
  const a=sin(t-.55), b=sin(2*t-.8)
  return at(74,96,2.3*a,
    draw('M-11 0 Q-16 5 -21 12 Q-20 16 -17 14 Q-14 18 -12 15 Q-10 18 -7 16 Q-4 19 -2 16 Q2 18 5 15 Q8 17 10 14 Q13 16 14 13 Q17 15 19 12 L11 0Z','#cdb3d8')+
    draw(`M-10 -2 Q-15 6 -20 ${12+b} Q-18 ${15+b} -15 13 Q-12 17 -9 14 Q-5 17 -3 14 Q1 17 3 13 Q7 16 9 12 Q12 15 14 11 Q17 14 19 ${10-b} Q14 3 10 -2Z`,pearl)+
    path('M8 2Q6 9 8 13L5 11 3 13 M11 2L14 11 10 10Z M-12 5L-17 14 -14 12Z','#ccafd3')+
    draw('M-11 -3L1 0 11 -3 12 0 5 3 3 12 -4 15 -13 13 -12 2Z',navy)+
    path('M3 8Q-4 9 -4 15L3 12Z','#6587d8')+
    line('M-12 1L-11 11 -4 13 3 10 M-13 13L-4 15 3 12 5 3',gold,.68)+
    path('M-9 3 Q-5 9 3 5L-5 11Z','#212145')+
    line('M-10 0 Q-4 10 9 1',gold,.36)+
    '<path d="M-10 0 Q-4 10 9 1" fill="none" stroke="#ffd8bd" stroke-width=".82" stroke-dasharray="1 .86"/>'+
    star(-10,-1,2.4)+star(8,-1,2.2)+star(0,2,2.65)+star(10,5,3.36,9*a))+
    at(74,96,-1.5+2*sin(t),
    draw('M-4 -35H6L6 -28 Q16 -29 9 -16L8 -9L11 -3 1 0 -11 -3 -8 -10 -13 -22 -4 -28Z',skin)+
    path('M-8 -12L7 -10 8 -7 1 -10 -6 -6Z','#efb4ba')+line('M0 -5l.25 .65','#cf8d9a',.5)+
    draw('M-5 -33L6 -33 6 -28 Q16 -27 12 -19 L9 -11 1 -15 -9 -11 -13 -21 Q-14 -26 -5 -28Z',navy)+
    draw('M-7 -24Q2 -29 10 -24L2 -16Z',pearl,.44)+line('M-4 -31L2 -29 6 -31 M-8 -24L2 -16 10 -24',gold,.55)+
    path('M-9 -22L-6 -16 -10 -15Z M6 -15L11 -22 9 -14Z','#21203f')+
    star(2,-26,2.6)+star(2,-21.6,2.5)+
    draw('M-10 -14L1 -16 10 -14 13 -6 8 -8 1 -12 -9 -6 -13 -5Z',iris)+
    line('M-12 -5L1 -12 12 -6',gold,.52)+star(1,-16,2)+star(1,-12,2.29,5*a)+
    draw('M-10 -9 Q-16 1 -27 11 L-14 4 -8 -5Z',navy)+
    draw('M10 -9 Q14 -1 20 7 L11 1 8 -5Z',navy)+
    line('M-11 -6Q-16 4 -24 8',gold,.43)+star(-22,7,1.86))
}
function arm(t,near){
  // The nearer arm has the ivory sleeve. The far cuff is indigo.
  const swing = (near?1:-1)*cos(t-.22)
  const back = (near?1:-1)*sin(t-.22)
  const upper=near?8+42*swing:-19+34*swing
  const bend=-25+7*swing+4*back
  const palm=draw('M-2.35 -1L-3 1 Q-4 2 -3 3 L-2.6 5 Q-1 7 1.5 6 Q3.6 6 3.3 3 Q4.5 2 3.5 1 L2 -1Z',skin,.55)+
    line('M3.1 3.3Q.7 3.5 1 2 M1 5L.8 4.3 M-.7 5.5L-1 4.4','#c88494',.44)
  const cuff=at(-2,3,-upper*.62,draw('M-2 0Q-5 5 -8 15 L-1 13 3 8 4 1Z',near?pearl:navy,.49)+
    path('M-7 14L-2 11 1 5 -3 7Z',near?'#d6bade':pearl)+
    line('M-6 13 L-1 11 1 7',gold,.53))+
    draw('M-4 -2 Q-6 7 -9 14 Q-2 12 6 12 Q6 6 4 -2Z',near?pearl:navy)+
    draw('M-9 14 Q-3 10 6 12 Q3 17 -9 14Z','#a289bb',.42)+
    path('M-4 1L-3 7 -7 13 1 10 0 6 4 2 -2 4Z',near?'#d4bade':'#453975')+
    draw('M-4 3 L-10 15 -3 12 1 5 -1 3Z',near?navy:pearl,.45)+
    path('M-3.5 3L-8 13 -5 11 0 4Z',iris)+
    line('M-8 14L-3 4 M-4 11Q0 9 6 10',gold,.65)+
    draw('M-4 10Q0 9 4 10L4.6 12 Q3 14 1 13Q-1 15 -2 13Q-3.5 14 -4 12Z',pearl,.45)+star(-3.3,9.3,2.18)
  return at(near?62:86,71,upper,
    draw('M-3 10Q-6 1 -2 -1Q3 -4 4 2L3.5 10Z',skin)+
    draw('M-4 5 Q0 3 4 5 L4 13 -4 13Z',pearl)+
    draw('M-5 4Q-2 2 0 3Q4 2 5 5L4 7Q0 5 -4 7Z',iris,.47)+
    at(0,11.8,bend,cuff+at(0,13.1,-7,palm)+
      draw('M-4 11 Q0 9.5 4 11 L4 12.4 Q2 14 .7 13 Q-1 14 -2 13 Q-4 14 -4 11Z',pearl,.44)+
      draw('M-5 -2 Q-2 -4 5 -2L4 1Q0 -1 -4 1Z',near?iris:navy,.48)+star(-3,-1,1.65)))
}

export function render(i,head,size){
  const t=i*PI/8, bob=1.55*sin(2*t)+.65*cos(2*t)
  const face=1.34*sin(2*t+.07), tilt=.95*sin(t-.2)+.55*cos(2*t)
  const layer=(content)=>at(0,bob,0,content)
  const locks=draw(`M55 55 Q59 67 57 75 C55 82 61 ${87+sin(t)} 59 91 Q64 88 60 78 Q59 75 62 66Z`,'url(#lock)',.44)+
    draw(`M91 55 Q88 72 92 78 C95 83 ${99+2*sin(t)} 88 94 91 Q103 90 96 80 Q91 72 97 57Z`,'url(#lock)',.45)
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 148 148" stroke-linejoin="round" stroke-linecap="round">
    <defs>${defs}</defs>
    ${layer(tail(t)+hair(t)+train(t))}
    ${leg((i+8)%16,98+bob,false)}${leg(i,98+bob,true)}
    ${layer(locks+arm(t,false)+dress(t)+arm(t,true))}
    ${at(76+.6*sin(t),35.5+face,tilt,`<image x="-36.5" y="-36.5" width="73" height="73" xlink:href="data:image/png;base64,${head}"/>`)}
  </svg>`
}
