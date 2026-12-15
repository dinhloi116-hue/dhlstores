import {expect,it} from "vitest";
import {filterTeams,seasonOf,teamInfo} from "../client/src/lib/teamFilters";
const make=(name:string)=>({name,slug:""});
it("matches aliases and national teams without confusing Madrid clubs",()=>{
 expect(["MU đỏ","Li Vơ Pun","Atlético Madrid","Real Madrid","Tuyển Đức","Việt Nam"].map(n=>teamInfo(make(n))?.[0])).toEqual(["360","364","1068","86","de","vn"]);
});
it("keeps single years, seasons and retro separate",()=>{
 expect(["25/26","2026–2027","26/27","World Cup 2026","2012/13","Retro",""].map(s=>seasonOf(make(s)))).toEqual(["2025/26","2026/27","2026/27","2026","Retro","Retro",""]);
});
it("combines team and season without dropping unlabelled stock on reset",()=>{
 const items=["MU đỏ Retro","MU đen","PSG 26/27","Chelsea 25/26"].map(make);
 expect(filterTeams(items,"360","Retro").items).toEqual(items.slice(0,1));
 expect(filterTeams(items,"","2025/26").items).toEqual(items.slice(-1));
 expect(filterTeams(items,"","").items).toEqual(items);
});
