function category192(name,d,cat,learn={}){
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
 const n=norm(name),valid=r=>Number.isFinite(r)&&r>=0&&r<1, categories=Array.isArray(d?.cats)?d.cats:[],map=new Map(categories.filter(x=>x?.name&&valid(x.rate)).map(x=>[norm(x.name),x])),found=new Map;
 if(!n)return [];
 function offer(category,rate,score,reason){if(!category)return;let real=map.get(norm(category));if(real){category=real.name;rate=real.rate}if(!valid(rate))return;let key=norm(category),old=found.get(key);if(!old||old.score<score)found.set(key,{name:category,rate,score,reason})}
 let prior=learn[n];if(prior&&map.has(norm(prior)))offer(prior,null,120,'Ngành đã xác nhận trước đây');
 let p=[...(d?.items||[]),...(cat||[])];
 for(let x of p){if(!x?.category)continue;let a=norm(x.name),sku=norm(x.sku);if(n===a||sku&&n===sku){offer(x.category,x.rate,110,'Trùng tên/SKU');continue}if(a&&a.length>=5&&((' '+n+' ').includes(' '+a+' ')||n.length>=6&&(' '+a+' ').includes(' '+n+' ')))offer(x.category,x.rate,92,'Tên sản phẩm tương tự');}
 for(let x of d?.kw||[]){let w=norm(x.word);if(w&&(' '+n+' ').includes(' '+w+' '))offer(x.name,x.rate,Math.min(99,84+w.split(' ').length*4),'Từ khóa: '+x.word)}
 if(/\b(tag|the treo qua|the cam on)\b/.test(n)){let x=categories.find(c=>norm(c.name)===norm('Nhà cửa & Đời sống > Trang trí tiệc tùng > Thiệp'));if(x)offer(x.name,x.rate,84,'Gợi ý nhóm tag giấy')}
 if(/\bcharm\b/.test(n)&&/\b(resin|3d|mini|nail|mong)\b/.test(n)){let x=categories.find(c=>norm(c.name)===norm('Sắc Đẹp > Chăm sóc tay, chân & móng > Chăm sóc móng'));if(x)offer(x.name,x.rate,91,'Gợi ý charm mini 3D / nail art; cần kiểm tra công dụng');}
 const words=new Set(n.split(' '));
 for(let c of categories){let w=norm(c.name.split('>').at(-1));if(!w)continue;if(w.length>=4&&(' '+n+' ').includes(' '+w+' '))offer(c.name,c.rate,80+Math.min(8,w.split(' ').length*2),'Tên ngành khớp');else{let a=w.split(' ').filter(t=>t.length>1),hit=a.filter(t=>words.has(t)).length;if(hit>=2&&hit/a.length>=.66)offer(c.name,c.rate,70,'Tên ngành tương tự')}}
 return [...found.values()].sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'vi')).slice(0,25)
}