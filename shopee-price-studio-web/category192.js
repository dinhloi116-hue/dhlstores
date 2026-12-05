function category192(query,d,catalog){
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
 const q=norm(query), words=q.split(' ').filter(Boolean), cats=Array.isArray(d?.cats)?d.cats:[], kw=Array.isArray(d?.kw)?d.kw:[], items=Array.isArray(d?.items)?d.items:[], list=Array.isArray(catalog)?catalog:[], map=new Map, byName=new Map;
 const valid=r=>Number.isFinite(r)&&r>=0&&r<1;
 for(let c of cats)if(c?.name&&valid(c.rate))byName.set(norm(c.name),c);
 function offer(name,rate,score,reason){let exact=byName.get(norm(name));if(exact){name=exact.name;rate=exact.rate}if(!name||!valid(rate))return;let k=norm(name),old=map.get(k);if(!old||score>old.score)map.set(k,{name,rate,score,reason})}
 function match(s){let n=norm(s);return n&&n===q}
 if(!q)return[];
 for(let p of list){if(!p?.category)continue;let exact=match(p.sku)||match(p.name)||match([p.name,p.type].filter(Boolean).join(' '));if(exact)offer(p.category,p.rate,110,'Khớp SKU/tên trong danh mục sản phẩm')}
 for(let p of items){if(match(p.name)||match(p.sku))offer(p.category,p.rate,105,'Khớp sản phẩm trong bảng phí');else{let n=norm(p.name);if(n.length>=5&&(' '+q+' ').includes(' '+n+' '))offer(p.category,p.rate,82+Math.min(12,n.split(' ').length*2),'Tên sản phẩm tương tự')}}
 for(let k of kw){let w=norm(k.word);if(w&&(' '+q+' ').includes(' '+w+' '))offer(k.name,k.rate,Math.min(99,84+w.split(' ').length*4),'Từ khóa: '+k.word)}
 if(/\b(the tag|tag day|tag giay|tag noel|the treo qua)\b/.test(q)){let c=byName.get(norm('Nhà cửa & Đời sống > Trang trí tiệc tùng > Thiệp'));if(c)offer(c.name,c.rate,92,'Gợi ý nhóm tag giấy')}
 const aliases=[[/\b(nameset|name set|ten so|patch|badge|huy hieu|logo ep nhiet)\b/,/\b(phu kien|mieng dan|the thao|bong da|huy hieu)\b/],[/\b(ao bong da|ao the thao|ao dau)\b/,/\b(ao the thao|ao bong da|trang phuc the thao)\b/],[/\b(kem nhung|chenille|pipe cleaner)\b/,/\b(thu cong|handmade|do thu cong)\b/]];
 for(let c of cats){let full=norm(c.name),leaf=norm(String(c.name).split('>').pop()),w=leaf.split(' ').filter(t=>t.length>1),hit=w.filter(t=>words.includes(t)).length;if(leaf.length>=4&&(' '+q+' ').includes(' '+leaf+' '))offer(c.name,c.rate,Math.min(93,76+w.length*4),'Tên ngành phù hợp');else if(hit>=2&&hit/w.length>=.6)offer(c.name,c.rate,65+Math.round(hit/w.length*10),'Tên ngành gần đúng');for(let [a,b] of aliases)if(a.test(q)&&b.test(full))offer(c.name,c.rate,55,'Nhóm ngành tham khảo')}
 return [...map.values()].sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'vi')).slice(0,20)
}
