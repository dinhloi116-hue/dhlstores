function simple19(a,c){
 const {cost,qty,price,rate,newQty,trial,roi,floor,step}=a;
 if(!Number.isFinite(cost)||cost<=0||!Number.isSafeInteger(qty)||qty<1||qty>1000000||!Number.isSafeInteger(price)||price<=0||!Number.isFinite(rate)||rate<0||rate>=1||![roi,floor].every(x=>Number.isFinite(x)&&x>=0)||![9000,1000,500,100,1].includes(step))return{error:'Nhập đủ vốn, số lượng, giá bán và phí ngành.'};
 const keys=['voucher','nttd','vat','pit','ads','transaction'],sum=rate+keys.reduce((s,k)=>s+c[k],0);
 if([...keys,'piship','infra','shipping','extra'].some(k=>!Number.isFinite(c[k])||c[k]<0)||sum>=1)return{error:'Kiểm tra cấu hình phí: tổng tỷ lệ phải dưới 100%.'};
 const t=step===9000?10000:step,o=step===9000?9000:0,round=(p,d)=>Math[d]((p-o)/t)*t+o;
 function calc(p,q){const v=cost*q,fees=c.piship+c.infra+Math.round((p+c.shipping)*c.transaction)+[rate,c.voucher,c.nttd,c.vat,c.pit,c.ads].reduce((s,x)=>s+Math.round(p*x),0),net=p-fees,profit=net-v-c.extra,goal=Math.max(v*roi,floor);return{price:p,qty:q,v,fees,net,profit,goal,roi:profit/v,feeShare:fees/p,extra:c.extra,status:profit<0?'loss':profit===0?'zero':'profit'}}
 function min(q,goal){let ideal=(cost*q+goal+c.piship+c.infra+c.extra+c.shipping*c.transaction)/(1-sum);if(!Number.isFinite(ideal)||ideal>1e12)return null;let lo=Math.max(step===9000?9000:step,round(Math.max(0,ideal-8/(1-sum)),'ceil')),hi=round(ideal+8/(1-sum),'ceil');for(let p=lo,i=0;p<=hi&&i<50000;p+=t,i++){if(calc(p,q).profit>=goal)return p}return null}
 const base=calc(price,qty),out={base,breakEven:min(qty,0),minPrice:min(qty,base.goal),options:[]};
 if(!Number.isSafeInteger(newQty)||newQty<1||newQty>1000000){out.newError='Nhập số lượng combo mới.';return out}
 let goals=[['unit','Giữ lãi/cái',Math.max(0,base.profit*newQty/qty)],['order','Giữ lãi/đơn',Math.max(0,base.profit)],['min','Lãi mục tiêu',0]];
 for(let [id,label,g] of goals){let goal=Math.max(g,cost*newQty*roi,floor),p=min(newQty,goal);if(p!==null&&newQty>qty){p=Math.max(p,round(price+1,'ceil'));let tries=0;while(calc(p,newQty).profit<goal&&tries++<50000)p+=t;if(p/newQty>=price/qty||calc(p,newQty).profit<goal)p=null}out.options.push({id,label,price:p,...(p===null?{}:calc(p,newQty)),goal})}
 if(Number.isSafeInteger(trial)&&trial>0)out.trial=calc(trial,newQty);
 return out
}

function roundPrice198(p){if(!Number.isFinite(p)||p<=0||p>1e12)return NaN;const z=Math.max(9000,Math.round((p-9000)/10000)*10000+9000);return Number.isSafeInteger(z)&&z<=1e12?z:NaN}

function reference194(a,c,q,factor){
 if(!Number.isSafeInteger(a.newQty)||a.newQty<1||!Number.isSafeInteger(a.trial)||a.trial<=0)return{error:'Nhập giá và số lượng mốc trên trước.'};
 if(!Number.isSafeInteger(q)||q<=a.newQty||q>1000000||!Number.isFinite(factor)||factor<=0)return{error:'Mốc sau phải lớn hơn mốc trên, hệ số phải lớn hơn 0.'};
 const rawPrice=a.trial*factor,p=roundPrice198(rawPrice);
 if(!Number.isSafeInteger(p)||p<1||p>1e12)return{error:'Giá tham khảo vượt giới hạn.'};
 const v=a.cost*q,fees=c.piship+c.infra+Math.round((p+c.shipping)*c.transaction)+[a.rate,c.voucher,c.nttd,c.vat,c.pit,c.ads].reduce((s,x)=>s+Math.round(p*x),0),net=p-fees,profit=net-v-c.extra,goal=Math.max(v*a.roi,a.floor),unit=p/q,prevUnit=a.trial/a.newQty;
 return{price:p,rawPrice,qty:q,fees,net,profit,v,goal,unit,prevUnit,saving:1-unit/prevUnit,status:profit<0?'loss':profit===0?'zero':'profit',warning:p<=a.trial?'Tổng giá không tăng':unit>=prevUnit?'Đơn giá không giảm':profit<goal?'Chưa đạt lãi mục tiêu':''};
}
