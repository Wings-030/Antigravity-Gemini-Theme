import {foldArt} from './fold.mjs'
// Draw in the painter's 1254px coordinate system. Export at 3x composer size.
import {createRequire} from 'node:module'
export const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {soles,render} from '../../walk-16/motion.mjs'

const root = fileURLToPath(new URL('.',import.meta.url))
process.chdir(root)
const {sin,cos,PI}=Math
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const uri=async f=>'data:image/png;base64,'+await readFile(f,'base64')
const image=(src,x=0,y=0,w=1254,h=1254)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${src}"/>`
const group=(tx,art)=>`<g transform="${tx}">${art}</g>`
const use=id=>`<use xlink:href="#${id}"/>`
const mask=(id,d,art)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`
const svg=(art,size=444)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 148 148">${art}</svg>`)
const walk='../../walk-16/'
const model=await readFile(walk+'model.png','base64')
const calm=await readFile(walk+'calm.png','base64')
const depth=soles(await sharp(walk+'model.png').extractChannel(3).raw().toBuffer())
const sit=await uri('art/sit.png'), squat=await uri('art/squat.png')
const blink=await uri(walk+'calm-blink.png'), joy=await uri(walk+'joy.png')
const lids=await uri('art/lids.png'), rest=await uri('art/rest.png')
const eyeA='M636 540L667 514L706 470L779 485L819 519L811 583L699 605Z'
const eyeB='M877 506L901 450L962 429L990 471L967 547L895 557Z'
const near='M683 1035L718 1008L780 1013L809 995L873 1035Q923 1050 924 1095Q922 1106 912 1099L899 1083Q912 1110 900 1111Q894 1112 889 1103Q867 1076 858 1085Q877 1118 862 1119Q856 1120 842 1102L830 1095Q801 1090 793 1067L744 1078L700 1086Z'
const far='M880 1008L941 960L980 1011Q1009 1021 1007 1058Q1004 1064 999 1059Q998 1071 988 1068L978 1045Q987 1076 974 1074Q969 1075 965 1057Q951 1035 930 1039Q948 1074 929 1071L913 1054L908 1025L894 1026Z'
const lid='M979 1166L1048 936Q1052 920 1065 913L1210 838L1243 852L1162 1077L1002 1187L980 1182Z'
// The keyboard paint continues under the fingertips, following the vanishing lines.
function deck(){
  let keys=''
  for(let row=0;row<8;row++)for(let col=0;col<7;col++){
    const x=791+col*28+row*18, y=1132+col*3-row*14
    keys+=`<path transform="translate(${x} ${y})" d="M0 0v-7l14-11 25 2v7L25 3Z" fill="#9671da" stroke="#634696" stroke-width="2"/><path transform="translate(${x} ${y})" d="M1 -7l14-11 24 2L25 -5Z" fill="#e7daff" stroke="#faf6ff" stroke-width="1.4"/>`
  }
  return mask('base','M753 1133L905 1019L1148 1040L1161 1091L993 1209L752 1170Z',use('art'))+
    mask('keys','M775 1134L924 1024L1140 1044L974 1158Z','<rect x="770" y="1020" width="380" height="150" fill="#6852a3"/>'+keys)
}
// Project the painted lid about the diagonal hinge. The far edge follows a circular arc.
function screen(open){
  const a=open*1.87, dx=-224*cos(a),dy=-25*cos(a)-247*sin(a)
  const b=(dx-68)/-207.56, d=(dy+247)/-207.56
  return group(`translate(987 1173) matrix(${1+.58*b} ${.58*d} ${b} ${1+d} 0 0) translate(-987 -1173)`,mask('screen',lid,use('art')))
}
function expression(eyes,mouth){
  let face=''
  if(eyes==='blink')face+=mask('shut',eyeA+eyeB,group('translate(10 60) scale(.98 1)',image(blink)))
  if(eyes==='wink'||eyes==='beam')face+=mask('happy',eyes==='wink'?eyeB:eyeA+eyeB,image(lids,630,430,360,160))
  if(mouth==='fang')face+=mask('fang','M822 578Q869 567 918 575L911 639Q873 664 826 638Z',group('translate(193 170) scale(.78)',image(joy)))
  if(mouth==='quiet')face+=mask('quiet','M833 585L896 575L903 603L842 619Z',group('translate(0 42)',image(blink)))
  return face
}
// Decouple the forearms from the instrument. Contact, lift and lateral reach
// are independent for the two wrists. Finger pads pivot beyond the cuffs.
function hands(l,r,reach){
  const wrist=(id,d,x,y,lift,side)=>group(`translate(${-reach*66+side*lift*5} ${-reach*46-lift*25}) rotate(${-lift*8+reach*12} ${x} ${y})`,mask(id,d,use('art')))
  return wrist('far',far,919,995,r,1)+wrist('near',near,804,1045,l,-1)
}
function seated({open=1,bring=1,l=0,r=0,eyes,mouth,resting=false}){
  const body=mask('figure',resting?'M0 0H1254V810H882L845 850L758 970L716 1018L777 1092L774 1115L754 1132L754 1200H0Z':'M0 0H1254V810H1009V1005L981 1023L933 991L895 1024L864 1030L835 1021L786 1044L818 1087L775 1089L774 1115L754 1132L754 1200H0Z',use('art'))
  const lap=mask('lap','M605 886L660 806L828 793L966 855L964 1062H613Z',image(rest,590,780,380,282))
  const reach=(1-open)*.64
  const computer=art=>group(`translate(${-128*(1-bring)} ${-125*(1-bring)}) rotate(${-15*(1-bring)} 950 1080)`,art)
  const fingers=resting?group('translate(0 16)',lap):hands(l,r,reach)
  return '<defs><g id="art">'+image(sit)+'</g></defs>'+group('translate(0 16)',body+expression(eyes,mouth))+
    (bring===0?fingers:computer(open<.05?mask("edge","M730 1134L979 1164L1165 1060V1220H730Z",deck()):deck())+(open<.52?computer(screen(open))+fingers:fingers+computer(screen(open))))
}

// Smoothly varying joint weights preserve painted contours across the neck,
// shoulders, ears and long curls. Inverse sampling keeps the base stationary.
function articulate(data,{nod=0,sway=0,ear=0,tail=0,gaze=0,bend=0,l=0,r=0,fold,lean=0,rising=false},size){
  const out=Buffer.alloc(data.length)
  const k=size/148
  // Keep the eyeline continuous when weight transfers to the hands. Turn
  // about the eye line, decoupled from the rotation around the knees.
  const turning=fold!==undefined
  const pitch=turning?((rising?10:8)-lean)*PI/180:0
  const ox=turning?96-10*fold+46*sin(lean*PI/180):0
  const oy=turning?65+22*fold+bend:0
  const lookX=turning?88+6*fold+(rising?1:0):0
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/k,y=j/k
    const head=smooth((120-y)/27),tip=smooth((63-x)/51)
    const leftEar=smooth((60-y)/21)*smooth((75-x)/17)
    const rightEar=smooth((56-y)/20)*smooth((x-91)/16)
    const tuft=smooth((51-y)/16)*smooth((x-56)/12)*smooth((95-x)/10)
    const plume=tip*smooth((y-116)/9)
    const curls=tip*smooth((y-62)/40)*(1-smooth((y-114)/13))
    const weight=smooth((144-y)/35)
    const angle=nod*.017453*head
    let u=(y-96)*sin(angle)+(x-84)*(cos(angle)-1)
    let v=-(x-84)*sin(angle)+(y-96)*(cos(angle)-1)
    if(turning){
      const neck=smooth((oy+44-y)/30)
      u+=neck*(ox-lookX+(x-lookX)*(cos(pitch)-1)+(y-oy)*sin(pitch))
      v+=neck*((y-oy)*(cos(pitch)-1)-(x-lookX)*sin(pitch))
    }
    u+=ear*(leftEar*3-rightEar*1.5)+sway*(curls*1.8+tuft*3)-tail*plume*1.5
    v+=ear*(leftEar*2+rightEar)+sway*(curls*4-tuft*1.8)+tail*plume*5*(tail<0?smooth((144-y)/11):1)
    v-=nod*.26*head+bend*weight

    if(gaze && y>65 && y<96){
      const eye=Math.max(0,1-((x-87)/7)**2-((y-82)/6)**2,1-((x-102)/5)**2-((y-79)/6)**2)
      v-=gaze*eye
      u-=gaze*eye*.7
    }
    // Flex the bell sleeve above each wrist without disturbing the keys.
    const cuff=smooth((y-100)/17)*smooth((129-y)/9)
    v+=cuff*(l*smooth((98-x)/7)*smooth((x-74)/6)+r*smooth((x-98)/6)*smooth((119-x)/6))*1.25
    const sx=i+u*k,sy=j+v*k
    if(sx<0||sy<0||sx>=size-1||sy>=size-1)continue
    const ix=Math.floor(sx),iy=Math.floor(sy),a=sx-ix,b=sy-iy
    let q=(iy*size+ix)*4,p=(j*size+i)*4
    for(let c=0;c<4;c++,q++,p++){
      out[p]=Math.round((1-b)*((1-a)*data[q]+a*data[q+4])+b*((1-a)*data[q+size*4]+a*data[q+size*4+4]))
    }
  }
  return out
}
export async function paint(p){
  if(p.walk!==undefined)return sharp(Buffer.from(render(p.walk,model,888,depth,calm,p.stop))).resize(444).png().toBuffer()
  const tx='translate(82 144.25) scale(.096) translate(-717 -1194)'
  const scene=p.fold!=null?foldArt(p,squat,calm):group(tx,seated(p))
  const size=592
  const data=await sharp(svg(scene,size)).ensureAlpha().raw().toBuffer()
  return sharp(articulate(data,p,size),{raw:{width:size,height:size,channels:4}}).resize(444).png().toBuffer()
}

// Stop on both shoes. Reduce the last swing arc before folding the knees.
// All values in the same 148-unit space as the walk solver.
export function stop(drop,step=0,lag=0){
  const feet=[81,74].map((x,side)=>{
    const pitch=side?20*step:0
    return [x+(side?-10:5)*step,144.2-depth[side](pitch)-(side?4*step:0),pitch]
  })
  return {walk:4,stop:{t:0,cx:77-5*drop,cy:93+drop*16,lean:drop*5,
    feet,flex:6+drop*41,near:-44-drop*31+step*18,far:22-drop*11+step*13,tail:-10+lag*7+drop*6}}
}
