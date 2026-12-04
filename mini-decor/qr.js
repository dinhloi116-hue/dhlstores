'use strict';
function qrMatrix(url){
 const bytes=Array.from(url,c=>c.charCodeAt(0));if(bytes.some(b=>b>127)||bytes.length>192)throw Error('Link quá dài hoặc không phải ASCII');const bits=[];const put=(n,k)=>{for(let i=k-1;i>=0;i--)bits.push((n>>i)&1)};put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));for(let i=0;i<4&&bits.length<1552;i++)bits.push(0);while(bits.length%8)bits.push(0);let data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;data.length<194;i++)data.push(i%2?17:236);
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&256)a^=285}return r}
 let gen=[1],x=1;for(let i=0;i<24;i++){let g=Array(gen.length+1).fill(0);gen.forEach((v,j)=>{g[j]^=v;g[j+1]^=mul(v,x)});gen=g;x=mul(x,2)}
 function ecc(d){let r=[...d,...Array(24).fill(0)];for(let i=0;i<d.length;i++){const z=r[i];for(let j=0;j<gen.length;j++)r[i+j]^=mul(gen[j],z)}return r.slice(-24)}
 const blocks=[data.slice(0,97),data.slice(97)],ec=blocks.map(ecc),cw=[];for(let i=0;i<97;i++)cw.push(blocks[0][i],blocks[1][i]);for(let i=0;i<24;i++)cw.push(ec[0][i],ec[1][i]);
 const n=49,m=Array.from({length:n},()=>Array(n).fill(null));function finder(r,c){for(let y=-1;y<=7;y++)for(let x=-1;x<=7;x++){const a=r+y,b=c+x;if(a<0||b<0||a>=n||b>=n)continue;m[a][b]=(y>=0&&y<=6&&x>=0&&x<=6&&(y===0||y===6||x===0||x===6||(y>=2&&y<=4&&x>=2&&x<=4)))?1:0}}
 finder(0,0);finder(n-7,0);finder(0,n-7);
 for(const r of [6,24,42])for(const c of [6,24,42]){if(m[r][c]!==null)continue;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)m[r+y][c+x]=Math.max(Math.abs(x),Math.abs(y))!==1?1:0}
 for(let i=8;i<n-8;i++){if(m[i][6]===null)m[i][6]=i%2===0?1:0;if(m[6][i]===null)m[6][i]=i%2===0?1:0}
 function bch(v,shift,poly){let a=v<<shift;const degree=k=>31-Math.clz32(k);while(a&&degree(a)>=degree(poly))a^=poly<<(degree(a)-degree(poly));return (v<<shift)|a}
 const fmt=bch(8,10,0x537)^0x5412;
 for(let i=0;i<15;i++){const b=(fmt>>i)&1;m[i<6?i:i<8?i+1:n-15+i][8]=b;m[8][i<8?n-i-1:i<9?15-i:14-i]=b}m[n-8][8]=1;
 const ver=bch(8,12,0x1f25);for(let i=0;i<18;i++){const b=(ver>>i)&1;m[Math.floor(i/3)][i%3+n-11]=b;m[i%3+n-11][Math.floor(i/3)]=b}
 let r=n-1,inc=-1,k=0;for(let col=n-1;col>0;col-=2){if(col===6)col--;while(true){for(let j=0;j<2;j++){let c=col-j;if(m[r][c]!==null)continue;let b=k<cw.length*8?(cw[Math.floor(k/8)]>>(7-k%8))&1:0;k++;m[r][c]=b^((r+c)%2===0?1:0)}r+=inc;if(r<0||r>=n){r-=inc;inc=-inc;break}}}return m;
}
