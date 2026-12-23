export const fields=[
 ['macro','Macrocycle','short',12],['meso','Mésocycle','vertical',20],['notes','Notes','vertical',26],
 ['home','Adversaire domicile','vertical',58],['away','Adversaire extérieur','vertical',58],
 ['league','Championnat','date',10],['friendly','Amical','date',10],['cup','Coupe','date',10],['tests','Tests','date',10],['national','Équipe nationale','date',10],
 ['focus','Focus','vertical',16],['primary','Priorité principale','vertical',18],['secondary','Priorité secondaire','vertical',18],
 ['technical','Objectif technique','vertical',55],['tactical','Objectif tactique','vertical',65],
 ['strength','Force','vertical',38],['endurance','Endurance','vertical',36],['speed','Vitesse','vertical',29],['plyos','Plyométrie','vertical',38],
 ['micro','N° microcycle','short',11],['load','Type de charge','short',11],['volume','Volume (1–10)','number',11],['intensity','Intensité (1–10)','number',11]
];
export const loads={P:['Performance','#f4be82'],'L+':['Charge +','#f6a15f'],L:['Charge','#eac35c'],B:['Maintien','#a6c8e8'],D:['Décharge','#c5dfca']};
export const phases={'Pré-saison':'#b8d5fa','In-saison':'#fcd1a3','Off-season':'#c3dcca','Off-saison':'#c3dcca'};
const WHITE='#fff',NAVY='#123b70',INK='#18334e',LINE='#a9b8cb',LIGHT='#eaf0f6';
export function isoAdd(s,n){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function isDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;try{return isoAdd(s,0)===s}catch{return false}}
export function shortDate(s){return isDate(s)?s.slice(8,10)+'/'+s.slice(5,7):s}
export function weekNum(s){const d=new Date(s+'T00:00:00Z'),a=new Date(Date.UTC(d.getUTCFullYear(),0,1));return Math.floor(((d-a)/86400000+a.getUTCDay())/7)+1}
export function makeBlank(){return {season:'2026/2027',team:'FC LORENTZWEILER',start:'2026-08-10',weeks:Array.from({length:52},(_,i)=>Object.fromEntries(fields.map(([k])=>[k,k==='micro'?String(i+1):''])))}}
export function validPlan(p){return !!p&&p.season==='2026/2027'&&typeof p.team==='string'&&p.team.length<=100&&isDate(p.start)&&new Date(p.start+'T00:00:00Z').getUTCDay()===1&&p.start>='2026-01-01'&&p.start<='2027-12-31'&&Array.isArray(p.weeks)&&p.weeks.length===52&&p.weeks.every(w=>w&&fields.every(([k,,kind])=>typeof w[k]==='string'&&w[k].length<=120&&(kind!=='date'||w[k]===''||isDate(w[k]))&&(kind!=='number'||w[k]===''||(/^(?:[1-9]|10)(?:\.\d+)?$/.test(w[k])&&Number(w[k])<=10))&&(k!=='load'||w[k]===''||Object.hasOwn(loads,w[k]))))}
export function normalized(p){return {season:p.season,team:p.team,start:p.start,weeks:p.weeks.map(w=>Object.fromEntries(fields.map(([k])=>[k,w[k]])))}}
const ptW=420/25.4*72,ptH=297/25.4*72;
const months=['Jan.','Fév.','Mars','Avr.','Mai','Juin','Juil.','Août','Sept.','Oct.','Nov.','Déc.'];
function wrap(ctx,s,maxWidth){let out=[],row='';for(const word of String(s).replace(/\s+/g,' ').trim().split(' ')){if(ctx.measureText((row?row+' ':'')+word).width<=maxWidth){row+=(row?' ':'')+word;continue}if(row){out.push(row);row=''}for(const ch of word){if(row&&ctx.measureText(row+ch).width>maxWidth){out.push(row);row=''}row+=ch}}if(row)out.push(row);return out;}
function drawFit(ctx,s,w,h,vertical=false,bold=false,maxFont=7.1){
 if(!s)return;ctx.save();if(vertical){ctx.translate(w/2,h/2);ctx.rotate(-Math.PI/2);[w,h]=[h,w];}else ctx.translate(w/2,h/2);
 let size=maxFont,lines=[];while(size>=5){ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif';lines=wrap(ctx,s,w-3);if(lines.length*size*1.12<=h-2)break;size-=.3}
 // Never clip long edited values silently: reject before PDF if text cannot fit.
 if(size<5){ctx.restore();throw new Error('Un texte est trop long pour une impression A3 lisible : « '+s+' ». Raccourcissez-le.')}
 ctx.fillStyle=INK;ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((v,i)=>ctx.fillText(v,0,(i-(lines.length-1)/2)*size*1.12));ctx.restore();
}
export function drawA3(canvas,plan,logo=null){
 if(!validPlan(plan))throw Error('Données de périodisation non valides.');
 const ctx=canvas.getContext('2d');const scale=canvas.width/ptW;ctx.setTransform(scale,0,0,scale,0,0);ctx.fillStyle=WHITE;ctx.fillRect(0,0,ptW,ptH);
 const x=17,left=95,width=ptW-34,w=(width-left)/52;let y=15;
 ctx.fillStyle=NAVY;ctx.fillRect(x,y,width,29);ctx.fillStyle='#ff9b37';ctx.fillRect(x,y+26,width,3);
 ctx.fillStyle=WHITE;ctx.font='bold 14px Arial';ctx.textBaseline='middle';ctx.textAlign='left';if(logo){ctx.drawImage(logo,x+5,y+2,23,23)}ctx.fillText('PÉRIODISATION ANNUELLE 2026/2027',x+(logo?34:8),y+12);ctx.font='bold 9px Arial';ctx.textAlign='right';ctx.fillText(plan.team.slice(0,100)+'  |  '+shortDate(plan.start)+'/'+plan.start.slice(0,4)+' – '+isoAdd(plan.start,363).slice(8,10)+'/'+isoAdd(plan.start,363).slice(5,7)+'/'+isoAdd(plan.start,363).slice(0,4),x+width-8,y+12);y+=33;
 function rect(x0,y0,ww,hh,fill){ctx.fillStyle=fill||WHITE;ctx.fillRect(x0,y0,ww,hh);ctx.strokeStyle=LINE;ctx.lineWidth=.28;ctx.strokeRect(x0,y0,ww,hh)}
 function label(s,h,section=false){rect(x,y,left,h,section?NAVY:LIGHT);ctx.fillStyle=section?WHITE:INK;ctx.font='bold 7.3px Arial';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(s,x+4,y+h/2)}
 function row(s,h,get,style={}){label(s,h);for(let i=0;i<52;i++){const value=get(i),xx=x+left+i*w;rect(xx,y,w,h,style.fill?.(i,value)||WHITE);ctx.save();ctx.translate(xx,y);try{drawFit(ctx,value,w,h,!!style.vertical,!!style.bold,style.font||7)}catch(e){throw Error(s+' – semaine '+(i+1)+' : '+e.message)}finally{ctx.restore()}}y+=h;}
 function band(s,h,get,fill){label(s,h);for(let i=0;i<52;){let v=get(i),j=i+1;while(j<52&&get(j)===v)j++;const xx=x+left+i*w;rect(xx,y,(j-i)*w,h,fill(v));ctx.save();ctx.translate(xx,y);drawFit(ctx,j-i===1&&s==='Mois'?isoAdd(plan.start,i*7).slice(5,7)+'/'+isoAdd(plan.start,i*7).slice(2,4):j-i===1&&s==='Macrocycle'?({'Pré-saison':'Pré','In-saison':'In','Off-season':'Off','Off-saison':'Off'}[v]||v):v,(j-i)*w,h,false,true,7);ctx.restore();i=j}y+=h}
 function section(s){label(s,10,true);rect(x+left,y,width-left,10,NAVY);y+=10}
 band('Mois',12,i=>{let d=new Date(isoAdd(plan.start,i*7)+'T00:00:00Z');return months[d.getUTCMonth()]+' '+String(d.getUTCFullYear()).slice(-2)},()=> '#d9e7f7');
 const eventKeys=['tests','national','cup','friendly','league'];const eventColors={'tests':'#d5e6f4','national':'#d8cbea','cup':'#c9e6d3','friendly':'#fde3b6','league':'#acd0f4'};
 ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].forEach((d,j)=>row(d,9,i=>shortDate(isoAdd(plan.start,i*7+j)),{font:6.5,fill:i=>{const date=isoAdd(plan.start,i*7+j);const k=eventKeys.find(k=>plan.weeks[i][k]===date);return k?eventColors[k]:[0,2,4].includes(j)?'#fff2e3':WHITE}}));
 band('Macrocycle',12,i=>plan.weeks[i].macro,v=>phases[v]||WHITE);
 row('Semaine calendrier',10,i=>String(weekNum(isoAdd(plan.start,i*7))),{bold:true,font:6.5});
 const renderField=k=>{const [key,label,kind,h]=fields.find(f=>f[0]===k);row(label,h,i=>kind==='date'?shortDate(plan.weeks[i][key]):plan.weeks[i][key],{vertical:kind==='vertical',font:kind==='date'?6.5:7,bold:k==='load'||k==='micro',fill:(i,v)=>k==='load'?loads[v]?.[1]||WHITE:eventColors[k]&&v?eventColors[k]:k==='home'||k==='away'?(v?'#e6eef7':WHITE):['technical','tactical'].includes(k)?'#f2f6fb':WHITE})};
 for(const k of ['micro','meso','notes','home','away','league','friendly','cup','tests','national','focus','primary','secondary'])renderField(k);
 section('Technique / tactique');renderField('technical');renderField('tactical');
 section('Préparation physique');for(const k of ['strength','endurance','speed','plyos','load','volume','intensity'])renderField(k);
 // Charge : cinq niveaux de la feuille Excel, recalculés d’après le code de chaque semaine.
 for(const k of Object.keys(loads)){row(loads[k][0],8,i=>'',{fill:i=>plan.weeks[i].load===k?loads[k][1]:WHITE})}
 const chartH=34;label('Volume / intensité',chartH);rect(x+left,y,width-left,chartH,WHITE);
 for(const [key,c] of [['volume','#123b70'],['intensity','#e87518']]){ctx.strokeStyle=c;ctx.lineWidth=1;ctx.beginPath();let prev=false;plan.weeks.forEach((v,i)=>{if(v[key]===''){prev=false;return}const xx=x+left+(i+.5)*w,yy=y+chartH-2-Number(v[key])*(chartH-4)/10;if(prev)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);prev=true});ctx.stroke();plan.weeks.forEach((v,i)=>{if(v[key]==='')return;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+left+(i+.5)*w,y+chartH-2-Number(v[key])*(chartH-4)/10,1.3,0,Math.PI*2);ctx.fill()})}
 ctx.font='6.5px Arial';ctx.textAlign='left';ctx.fillStyle=NAVY;ctx.fillText('Volume',x+4,y+chartH-8);ctx.fillStyle='#b35312';ctx.fillText('Intensité',x+47,y+chartH-8);y+=chartH;
 if(y>ptH-13)throw Error('La grille dépasse la page A3.');
 ctx.fillStyle=INK;ctx.font='6.5px Arial';ctx.textAlign='right';ctx.fillText('FC Lorentzweiler | Staff technique | A3 paysage (420 × 297 mm)',x+width,ptH-9);
 return y;
}
export function jpegToA3Pdf(jpeg,pixelW,pixelH){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let pos=0;
 const push=v=>{let b=typeof v==='string'?enc.encode(v):v;chunks.push(b);pos+=b.length};
 push('%PDF-1.4\n% FCL A3\n');
 function obj(n,s){offsets[n]=pos;push(n+' 0 obj\n'+s+'\nendobj\n')}
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+ptW.toFixed(5)+' '+ptH.toFixed(5)+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=pos;push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+pixelW+' /Height '+pixelH+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');push(jpeg);push('\nendstream\nendobj\n');
 const stream='q\n'+ptW.toFixed(5)+' 0 0 '+ptH.toFixed(5)+' 0 0 cm\n/Im0 Do\nQ\n';obj(5,'<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream');
 const start=pos;push('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 const out=new Uint8Array(pos);let off=0;for(const c of chunks){out.set(c,off);off+=c.length}return out
}
export function createPdf(plan,logo=null){const canvas=document.createElement('canvas');canvas.width=4961;canvas.height=3508;drawA3(canvas,plan,logo);const raw=atob(canvas.toDataURL('image/jpeg',.98).split(',')[1]);const jpeg=Uint8Array.from(raw,c=>c.charCodeAt(0));return jpegToA3Pdf(jpeg,canvas.width,canvas.height)}
