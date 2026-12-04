(()=>{"use strict";const ar=document.documentElement.lang==="ar",T=(e,a)=>ar?a:e;
const root=document.getElementById("explorers");if(!root)return;
const get=id=>document.getElementById(id),model=get("curve-model"),slider=get("cor-level"),out=get("curve-output"),svg=get("curve-chart"),mode=get("curve-mode"),reg=get("regime-model"),regsvg=get("regime-chart");
const params={2:[.554,-1.243],4:[.454,-1.029],6:[.422,-.895]},lo=.207229,hi=1.220949,threshold=.3028,low=[.062,-.029,.058,-.012,.061,-.007],high=[.154,.157,.166,.161,.169,.164],ns="http://www.w3.org/2000/svg";
function make(s){s.replaceChildren();return(tag,attrs={},str)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(str!==undefined)e.textContent=str;s.append(e);return e}}
function draw(){const [a,b]=params[model.value],x=Number(slider.value),turn=-a/(2*b),q=t=>a*t+b*t*t,m=t=>a+2*b*t,fn=mode.value==="marginal"?m:q,vals=Array.from({length:161},(_,i)=>fn(lo+(hi-lo)*i/160)),min=Math.min(0,...vals),max=Math.max(0,...vals),span=max-min||1,bot=min-span*.07,top=max+span*.12,X=t=>78+550*(t-lo)/(hi-lo),Y=t=>35+260*(top-t)/(top-bot),e=make(svg);
out.textContent="Cor = "+x.toFixed(4)+T("; quadratic component = ","؛ المكون التربيعي = ")+q(x).toFixed(4)+T("; marginal association = ","؛ الارتباط الهامشي = ")+m(x).toFixed(4)+T("; stationary point (rounded coefficients) = ","؛ نقطة السكون (المعاملات المقربة) = ")+turn.toFixed(4);
svg.setAttribute("aria-label",T("Model ","النموذج ")+model.value+" "+mode.value+T(" over the observed corruption index range. Selected value "," عبر مجال مؤشر الفساد المرصود. القيمة المختارة ")+x.toFixed(4)+T(", estimated component ","، المكون المقدر ")+fn(x).toFixed(4)+".");
e("title",{}, T("Model ","النموذج ")+model.value+" — "+mode.value);
e("rect",{x:78,y:35,width:550,height:260,rx:4,fill:"#f8faf9"});
for(let i=0;i<=4;i++){const t=min+(max-min)*i/4,y=Y(t);e("line",{x1:78,x2:628,y1:y,y2:y,stroke:"#d8e3e5"});e("text",{x:68,y:y+5,"text-anchor":"end","font-size":14,fill:"#475569"},t.toFixed(2));}
for(const t of [lo,.4,.6,.8,1,hi]){const x0=X(t);e("line",{x1:x0,x2:x0,y1:295,y2:301,stroke:"#64748b"});e("text",{x:x0,y:320,"text-anchor":"middle","font-size":14,fill:"#475569"},t.toFixed(2));}
e("line",{x1:78,x2:628,y1:295,y2:295,stroke:"#64748b"});e("line",{x1:78,x2:78,y1:35,y2:295,stroke:"#64748b"});
e("line",{x1:78,x2:628,y1:Y(0),y2:Y(0),stroke:"#64748b","stroke-dasharray":"5 4"});
e("line",{x1:X(threshold),x2:X(threshold),y1:35,y2:295,stroke:"#a84c32","stroke-width":1.5,"stroke-dasharray":"4 4"});
e("line",{x1:X(turn),x2:X(turn),y1:35,y2:295,stroke:"#176b6b","stroke-width":1.5,"stroke-dasharray":"4 4"});
e("polyline",{points:vals.map((v,i)=>X(lo+(hi-lo)*i/160)+","+Y(v)).join(" "),fill:"none",stroke:"#176b6b","stroke-width":3.5,"stroke-linejoin":"round"});
e("circle",{cx:X(turn),cy:Y(fn(turn)),r:5,fill:"#fff",stroke:"#176b6b","stroke-width":2.5});
e("circle",{cx:X(x),cy:Y(fn(x)),r:6,fill:"#142d40",stroke:"#fff","stroke-width":2});
e("text",{x:80,y:20,"font-size":15,fill:"#142d40"},mode.value==="marginal"?T("Marginal association","الارتباط الهامشي"):T("Quadratic component of log GDP per capita","المكون التربيعي للوغاريتم الناتج للفرد"));
e("text",{x:353,y:349,"text-anchor":"middle","font-size":15,fill:"#142d40"},T("Study-specific corruption index","مؤشر الفساد الخاص بالدراسة"));
}
function regime(){const i=Number(reg.value)-1;get("regime-output").textContent=T("Below threshold: ","دون العتبة: ")+low[i].toFixed(3)+T(" (not marked significant); above threshold: "," (دون علامة دلالة)؛ فوق العتبة: ")+high[i].toFixed(3)+T(" (5%); arithmetic contrast: "," (5%)؛ الفرق الحسابي: ")+(high[i]-low[i]).toFixed(3)+T(" (not a significance test)."," (ليس اختبار دلالة).");if(!regsvg)return;const e=make(regsvg),X=t=>110+(t+.04)/.24*500;
e("title",{},T("Investment coefficients in all six models. Gray: below threshold; teal: above threshold. Selected model ","معاملات الاستثمار في النماذج الستة. الرمادي دون العتبة والأخضر فوقها. النموذج المختار ")+reg.value+".");
for(const t of [-.04,0,.04,.08,.12,.16,.20]){const x=X(t);e("line",{x1:x,x2:x,y1:32,y2:300,stroke:t===0?"#64748b":"#dce5e7","stroke-width":t===0?2:1});e("text",{x,y:322,"text-anchor":"middle","font-size":13,fill:"#475569"},t.toFixed(2));}
for(let j=0;j<6;j++){const y=52+43*j;if(j===i)e("rect",{x:4,y:y-20,width:642,height:39,rx:5,fill:"#e8f4f3"});e("text",{x:16,y:y+4,"font-size":15,fill:"#142d40","font-weight":j===i?"700":"400"},T("Model ","النموذج ")+(j+1));e("line",{x1:X(low[j]),x2:X(high[j]),y1:y,y2:y,stroke:"#94a3b8","stroke-width":2});e("circle",{cx:X(low[j]),cy:y,r:6,fill:"#fff",stroke:"#64748b","stroke-width":2});e("circle",{cx:X(high[j]),cy:y,r:6,fill:"#176b6b"});e("text",{x:X(low[j])+8,y:y-8,"font-size":12,fill:"#475569"},low[j].toFixed(3));e("text",{x:X(high[j])+9,y:y+5,"font-size":12,fill:"#176b6b"},high[j].toFixed(3)+"**");}
e("text",{x:360,y:347,"text-anchor":"middle","font-size":14,fill:"#142d40"},T("Reported investment coefficient","معامل الاستثمار المنشور"));}
for(const e of [model,slider,mode])e.addEventListener("input",draw);reg.addEventListener("change",regime);draw();regime();
const heat=get("correlation-heatmap");if(heat)for(const cell of heat.querySelectorAll("td")){const v=Number(cell.textContent.trim().replace("−","-"));if(!cell.textContent.trim()||!Number.isFinite(v)||Math.abs(v)>1)continue;const target=v<0?[168,76,50]:[20,107,107],alpha=Math.abs(v)*.68;cell.style.backgroundColor="rgb("+target.map(c=>Math.round(255+(c-255)*alpha)).join(",")+")";cell.style.color="#102b40";cell.style.fontWeight=Math.abs(v)>=.7?"700":"400";}
})();