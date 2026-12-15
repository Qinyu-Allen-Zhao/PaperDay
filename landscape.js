// A small pen-and-ink landscape. Ridged silhouettes, mist and trees are drawn locally.
export function paint(canvas) {
  if (!canvas) return
  const c=canvas.getContext('2d'), W=1400,H=208
  canvas.width=W*2; canvas.height=H*2
  c.scale(2,2)
  let seed=7233
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const grad=(x,y,x2,y2,colors)=>{
    let g=c.createLinearGradient(x,y,x2,y2)
    colors.forEach(([a,b])=>g.addColorStop(a,b))
    return g
  }
  function line(x,y,u,v,color,w=.6){
    c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  c.fillStyle=grad(0,0,0,H,[[0,'#dbe9fa'],[.73,'#fff4e6'],[1,'#e5eef7']])
  c.fillRect(0,0,W,H)
  let sun=c.createRadialGradient(1038,71,6,1038,71,195)
  sun.addColorStop(0,'#fff1d6');sun.addColorStop(1,'#fff1d600')
  c.fillStyle=sun;c.fillRect(800,0,500,H)
  c.fillStyle='#f49966';c.beginPath();c.arc(1038,71,32,0,Math.PI*2);c.fill()
  for(let i=0;i<90;i++){
    let x=480+r()*980,y=17+r()*99
    line(x,y,x+5+r()*96,y-.4,'#fffdf65a',r()*2)
  }
  function pine(x,y,h,col){
    c.save();c.translate(x,y);c.rotate(r()*.23-.115)
    line(0,0,0,-h,col,h/43)
    c.fillStyle=col
    for(let i=0;i<19;i++) {
      const f=i/22+.075, a=h*(1-f), b=(r()*.65+.46)*h*.2*f
      c.beginPath();c.moveTo(0,-a-h*.17)
      c.lineTo(-b,-a+h*.06*r());c.lineTo(-b*.4,-a-h*.017)
      c.lineTo(0,-a+h*.08);c.lineTo(b*1.15,-a)
      c.lineTo(b*.73,-a+h*.01);c.closePath();c.fill()
    }
    c.restore()
  }
  function ridge(pts,top,bottom,base,wild,trees=0){
    let ys=[],i=1
    const noise=Array.from({length:8},()=>r()*34)
    const edge=new Path2D()
    for(let x=0;x<=W;x+=.5){
      if(x>pts[i][0]) i++
      const [a,b]=pts[i-1],[d,e]=pts[i]
      let y=b+(e-b)*(x-a)/(d-a)
      for(let f=0;f<8;f++) y+=Math.sin(x*(.045*2**f)+noise[f])*(wild*.6**f)
      y+=wild*(r()-.5)*.45
      ys.push(y);edge.lineTo(x,y)
    }
    edge.lineTo(W,base);edge.lineTo(0,base);edge.closePath()
    c.save();c.clip(edge)
    c.fillStyle=grad(0,Math.min(...ys),0,base,[[0,top],[1,bottom]])
    c.fillRect(0,0,W,H)
    // Slopes break up into fine, irregular brush strokes.
    for(let n=0;n<3100;n++){
      let x=r()*W,y=ys[Math.floor(x*2)]-3
      let length=4+r()*82, slope=(Math.sin(x*.048)+.5)*.54
      c.beginPath();c.moveTo(x,y)
      for(let j=0;j<length;j+=3){ x+=slope*3+(r()-.5)*3;y+=3;c.lineTo(x,y) }
      c.lineWidth=.2+r()*1.6;c.strokeStyle=r()<.43?'#1239620b':'#fffaff14';c.stroke()
    }
    c.restore()
    if(trees)for(let i=0;i<ys.length;i+=1+Math.floor(r()*3)){
      let y=ys[i]
      if(y>=base-2)continue
      pine(i*.5,y+2,trees*(r()**3*.88+.12)*Math.min(1,(base-y)/15),top)
    }
  }
  ridge([[0,140],[520,123],[635,104],[711,119],[794,71],[827,84],[907,50],[946,75],[966,69],[1009,90],[1064,102],[1120,74],[1198,89],[1270,48],[1400,80]],'#a8c3e0','#f2f4f9',145,3)
  ridge([[0,150],[486,129],[639,93],[695,111],[752,86],[806,110],[859,94],[891,97],[955,116],[997,110],[1053,120],[1113,91],[1150,89],[1232,50],[1280,72],[1370,28],[1400,31]],'#799fcc','#e3edf9',151,3.5)
  ridge([[0,153],[470,146],[560,108],[631,128],[687,110],[731,102],[765,113],[884,138],[995,160],[1100,124],[1165,110],[1210,81],[1247,92],[1300,65],[1400,49]],'#5785b8','#d6e7f8',157,2,5)
  c.fillStyle=grad(0,150,0,H,[[0,'#eaf1fb'],[.7,'#c7daf3'],[1,'#b3d0ed']])
  c.fillRect(0,149,W,60)
  for(let i=0;i<790;i++){
    let x=500+r()*870,y=150+r()*57
    line(x,y,x+3+r()*67,y,r()<.56?'#fffce988':'#597ea71c',r()*.9)
  }
  ridge([[0,205],[450,135],[574,126],[643,139],[715,148],[855,165],[940,177],[1048,185],[1111,157],[1181,143],[1224,135],[1319,101],[1400,73]],'#3b6ea8','#91b6dc',164,1.6,10)
  ridge([[0,205],[516,150],[600,153],[706,170],[767,184],[855,200],[1100,215],[1185,182],[1284,155],[1350,119],[1400,93]],'#255994','#678dbe',185,1.6,18)
  ridge([[0,220],[420,193],[607,180],[753,208],[930,224],[1170,222],[1250,201],[1311,189],[1370,159],[1400,165]],'#1a477d','#224d80',215,2.2,37)
  for(let i=0;i<26;i++){let x=1324+r()*90;pine(x,221-r()*27,28+r()**2*87,'#173f71')}
  // A fisherman and a skiff.
  c.fillStyle='#294973'
  c.beginPath(); c.moveTo(960,174);c.quadraticCurveTo(984,179,1011,173);c.lineTo(1003,179);c.lineTo(970,179);c.fill()
  line(980,176,982,167,'#304d70',3.3);line(982,170,972,177,'#304d70',1.2)
  c.beginPath();c.moveTo(976,168);c.lineTo(982,164);c.lineTo(987,168);c.fill()
  line(970,156,987,184,'#304d70',.95)
  for(let i=0;i<25;i++){let x=963+r()*38,y=180+r()*6;line(x,y,x+8,y,'#2e4d783d',.65)}
  for(let [x,y,a] of [[786,51,5],[831,37,8],[857,48,4],[801,60,3],[884,26,4],[872,36,3]]){
    c.strokeStyle='#35557e';c.lineWidth=1.6;c.beginPath();c.moveTo(x-a,y-3);c.quadraticCurveTo(x-a/4,y-2,x,y+2);c.quadraticCurveTo(x+a*.36,y-2,x+a,y-4);c.stroke()
  }
  c.fillStyle=grad(290,0,808,0,[[0,'#eaf2fc'],[.36,'#eaf2fcf9'],[.76,'#eaf2fc68'],[1,'#eaf2fc00']])
  c.fillRect(0,0,W,H)
  const data=c.getImageData(0,0,W*2,H*2)
  for(let i=0;i<data.data.length;i+=4){
    const n=(r()+r()-1)*13
    for(let j=0;j<3;j++) data.data[i+j]+=n
  }
  c.putImageData(data,0,0)
}

