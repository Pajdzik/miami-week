"use strict";
const KEY='soflo-trip-2026-v2';
const clone=x=>JSON.parse(JSON.stringify(x));
const get=(key, fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const fresh=()=>({version:17,lang:'en',days:clone(days),tickets:clone(tickets),food:clone(foodList),settings:clone(defaultSettings)});
function validState(v){return v&&Array.isArray(v.days)&&v.days.length===9&&v.days.every((d,i)=>d.date===days[i].date&&Array.isArray(d.activities)&&Array.isArray(d.alternatives))&&Array.isArray(v.tickets)&&Array.isArray(v.food)&&v.settings;}
function applyTramDecisionUpdate(v){
 const d=v.days[2];
 const revised=[earlyEverglades,sharkWalk,picnicEverglades,miccosukee,oasis];
 for(const item of revised){
   for(const list of [d.activities,d.alternatives]){
     const at=list.findIndex(a=>a.id===item.id);
     if(at>=0){const old=list[at];list[at]={...clone(item),done:!!old.done};}
   }
 }
 if(!d.activities.some(a=>a.id===tramRide.id)){
   const at=d.activities.findIndex(a=>a.id===sharkWalk.id);
   d.activities.splice(at>=0?at+1:Math.min(1,d.activities.length),0,clone(tramRide));
 }
 if(![...d.activities,...d.alternatives].some(a=>a.id===miccosukee.id))d.alternatives.unshift(clone(miccosukee));
 if(![...d.activities,...d.alternatives].some(a=>a.id===oasis.id))d.alternatives.unshift(clone(oasis));
 d.tramPlan=d.tramPlan||'try';d.summary=clone(walkInSummary);
 const r=v.tickets.find(a=>a.id==='tram');if(r?.status==='consider'&&!r.paid){r.notes=clone(tramTicket.notes);}
 v.version=10;return v;
}
function applyHardRockUpdate(v){
 const d=v.days[3];
 const prior=d.activities.findIndex(a=>a.id===sawgrass.id);
 if(![...d.activities,...d.alternatives].some(a=>a.id===hardRockEvening.id)){
   const reserved=d.activities.findIndex(a=>a.fixed);
   d.activities.splice(prior>=0?prior:(reserved>=0?reserved+1:d.activities.length),0,clone(hardRockEvening));
 }
 // Update the standard outlet stop without losing completion or local custom edits.
 for(const list of [d.activities,d.alternatives]){
   const item=list.find(a=>a.id===sawgrass.id);
   if(!item)continue;
   if(item.time===oldSawgrassFields.time)item.time=sawgrass.time;
   if(item.note?.en===oldSawgrassFields.note.en)item.note=clone(sawgrass.note);
   if(item.travel?.en===oldSawgrassFields.travel.en)item.travel=clone(sawgrass.travel);
   if(item.source?.includes('under-armour-factory-house'))item.source=sawgrass.source;
 }
 d.summary=clone(hardRockDay.summary);
 return applyTramDecisionUpdate(v);
}
function applyFoodMapUpdate(v){
 const d=v.days[1];
 const revised=[cubatonBreakfast,artDecoAfterBreakfast,southBeachLunch,southBeachPointe];
 for(const item of revised){
   for(const list of [d.activities,d.alternatives]){
     const at=list.findIndex(a=>a.id===item.id);
     if(at<0)continue;
     const old=list[at];
     if(item.id===cubatonBreakfast.id)list[at]={...clone(item),done:!!old.done};
     else {
       // Keep custom notes and activities; adjust only the established default route fields.
       if(item.id===artDecoAfterBreakfast.id && old.travel?.en?.includes("Walk north from 7th St")){
         Object.assign(old,{travel:clone(item.travel),walk:item.walk,time:old.time==="10:00"?item.time:old.time});
       }else if(item.id===southBeachLunch.id && old.travel?.en?.includes("Ocean Drive")){
         Object.assign(old,{travel:clone(item.travel),walk:item.walk,time:old.time==="12:30"?item.time:old.time});
       }else if(item.id===southBeachPointe.id && old.travel?.en?.includes("7th St")){
         Object.assign(old,{travel:clone(item.travel),walk:item.walk});
       }
     }
   }
 }
 if(![...d.activities,...d.alternatives].some(a=>a.id===cubatonBreakfast.id))d.activities.unshift(clone(cubatonBreakfast));
 return applyHardRockUpdate(v);
}
function applyEvergladesUpdate(v){
 const d=v.days[2], revised=[earlyEverglades,sharkWalk,picnicEverglades,miccosukee,evergladesDinner];
 for(const item of revised){
   for(const list of [d.activities,d.alternatives]){
     const at=list.findIndex(a=>a.id===item.id);
     if(at>=0)list[at]={...clone(item),done:!!list[at].done};
   }
 }
 if(![...d.activities,...d.alternatives].some(a=>a.id===miccosukee.id))d.alternatives.push(clone(miccosukee));
 if(![...d.activities,...d.alternatives].some(a=>a.id===oasis.id))d.alternatives.unshift(clone(oasis));
 d.summary=clone(evergladesDay.summary);
 const r=v.tickets.find(a=>a.id==='tram');if(r?.status==='consider'&&!r.paid){r.time=tramTicket.time;r.notes=clone(tramTicket.notes);}
 return applyFoodMapUpdate(v);
}
function applyShoppingUpdate(v){
 const copy=clone;
 const add=(idx,key,item,before)=>{
   const d=v.days[idx],arr=d[key],other=d[key==='activities'?'alternatives':'activities'];
   if(arr.some(a=>a.id===item.id)||other.some(a=>a.id===item.id))return;
   const at=before?arr.findIndex(a=>a.id===before):-1;
   arr.splice(at<0?arr.length:at,0,copy(item));
 };
 const day3=v.days[3],dinnerIdx=day3.activities.findIndex(a=>a.id==='day3-a3');
 if(dinnerIdx>=0){const old=day3.activities[dinnerIdx];day3.activities.splice(dinnerIdx,1,{...copy(sawgrass),done:false});if(!day3.alternatives.some(a=>a.id===oldDinner.id))day3.alternatives.push({...old,id:oldDinner.id,time:oldDinner.time});}
 else add(3,'activities',sawgrass);
 day3.summary=copy(days[3].summary);
 add(4,'alternatives',goodwill);
 const x=v.days[5],former=[...x.activities,...x.alternatives].find(a=>a.id===water.id);
 x.activities=x.activities.filter(a=>a.id!==water.id);
 x.alternatives=x.alternatives.filter(a=>a.id!==water.id);
 for(const item of [localBeach,localPicnic]){
   const i=x.activities.findIndex(a=>a.id===item.id);
   if(i>=0){const old=x.activities.splice(i,1)[0];if(!x.alternatives.some(a=>a.id===item.id))x.alternatives.unshift({...old,time:item.time});}
 }
 const breakfast=x.activities.find(a=>a.id===christmasBreakfast.id);
 if(breakfast&&breakfast.time==='09:00'){breakfast.time=christmasBreakfast.time;breakfast.note=copy(christmasBreakfast.note);}
 const massAt=x.activities.findIndex(a=>a.id===christmasMass.id);
 x.activities.splice(massAt<0?Math.min(1,x.activities.length):massAt,0,{...copy(water),done:!!former?.done});
 x.summary=copy(days[5].summary);x.area=copy(days[5].area);
 add(7,'activities',thriftBiscayne,design.id);
 const dd=v.days[7].activities.find(a=>a.id===design.id);if(dd&&dd.time==='14:00'){dd.time=design.time;dd.travel=copy(design.travel);}
 add(7,'alternatives',thriftNorth);add(7,'alternatives',dolphin);
 v.days[7].summary=copy(days[7].summary);
 for(const ticket of [waterTicket,tramTicket]){const r=v.tickets.find(a=>a.id===ticket.id);if(r?.status==='consider'&&!r.paid){r.notes=copy(ticket.notes);if(!r.time)r.time=ticket.time;}}
 return applyEvergladesUpdate(v);
}
function applyMassUpdate(v){
 const eve=v.days[4], day=v.days[5];
 const existing=eve.activities.find(a=>a.id===pasterka.id);
 if(existing)existing.note=clone(pasterka.note);
 else eve.activities.push(clone(pasterka));
 if(!eve.alternatives.some(a=>a.id===localPasterka.id)&&!eve.activities.some(a=>a.id===localPasterka.id))eve.alternatives.push(clone(localPasterka));
 const oldMass=[...day.activities,...day.alternatives].find(a=>a.id===christmasMass.id);
 day.activities=day.activities.filter(a=>a.id!==christmasMass.id);day.alternatives=day.alternatives.filter(a=>a.id!==christmasMass.id);
 const at=day.activities.findIndex(a=>a.id==='day5-a3'||a.id==='day5-a4');
 day.activities.splice(at<0?day.activities.length:at,0,{...clone(christmasMass),done:!!oldMass?.done});
 const rest=day.activities.find(a=>a.id==='day5-a3');if(rest){rest.time=christmasRest.time;rest.note=clone(christmasRest.note);}
 const dinner=day.activities.find(a=>a.id==='day5-a4');if(dinner&&dinner.time==='17:30')dinner.time='18:00';
 day.summary=clone(days[5].summary);return applyShoppingUpdate(v);
}
function applyChristmasUpdate(v){
 const append=(idx,key,item,beforeId)=>{
   const arr=v.days[idx][key];
   if(arr.some(a=>a.id===item.id))return;
   const pos=beforeId?arr.findIndex(a=>a.id===beforeId):-1;
   arr.splice(pos<0?arr.length:pos,0,clone(item));
 };
 append(2,'activities',polishMarket,'day2-a4');
 append(4,'activities',pasterka);
 append(5,'alternatives',christmasMass);
 v.days[4].summary=clone(days[4].summary);
 const w=v.days[4].activities.find(a=>a.id==='day4-a3');
 if(w){const n=days[4].activities.find(a=>a.id===w.id);w.title=clone(n.title);w.note=clone(n.note);}
 v.days[4].alternatives=v.days[4].alternatives.filter(a=>a.id!=='day4-alt0');
 return applyMassUpdate(v);
}
function applyBreakfastUpdate(v){
 const d=v.days[2];
 const list=[d.activities,d.alternatives].find(items=>items.some(a=>a.id===earlyEverglades.id));
 if(list){
   const at=list.findIndex(a=>a.id===earlyEverglades.id);
   list[at]={...list[at],...clone(earlyEverglades),done:!!list[at].done};
 }else d.activities.unshift(clone(earlyEverglades));
 if(d.summary?.en===previousWalkInSummary.en)d.summary=clone(walkInSummary);
 v.version=11;
 return v;
}
function applyCutoffUpdate(v){
 const d=v.days[2], lists=[d.activities,d.alternatives];
 const replace=(item)=>{
   for(const list of lists){
     const at=list.findIndex(x=>x.id===item.id);
     if(at>=0)list[at]={...list[at],...clone(item),done:!!list[at].done};
   }
 };
 for(const item of [sharkWalk,tramRide,safeWildlife,picnicEverglades,oasis])replace(item);
 if(d.savedTramRide)d.savedTramRide={...d.savedTramRide,...clone(tramRide),done:!!d.savedTramRide.done};
 if(d.savedWildlifeWalk)d.savedWildlifeWalk={...d.savedWildlifeWalk,...clone(safeWildlife),done:!!d.savedWildlifeWalk.done};
 if(!lists.some(l=>l.some(x=>x.id===safeWildlife.id))){
   const index=d.activities.findIndex(x=>x.id===sharkWalk.id);
   d.activities.splice(index>=0?index+1:Math.min(1,d.activities.length),0,{...clone(safeWildlife),done:!!d.savedWildlifeWalk?.done});
 }
 if(!lists.some(l=>l.some(x=>x.id===kirbyWalk.id)))d.alternatives.unshift(clone(kirbyWalk));
 if(d.tramPlan==='airboat'){
   const boat=d.activities.find(x=>x.id===miccosukee.id);
   if(boat&&boat.time==='09:45–11:45 (approx.)')boat.time=pivotAirboatTime;
 }
 if([preCutoffSummary.en,previousWalkInSummary.en,walkInSummary.en].includes(d.summary?.en))d.summary=clone(walkInSummary);
 const ticket=v.tickets.find(x=>x.id===tramTicket.id);
 if(ticket?.status==='consider'&&!ticket.paid)ticket.notes=clone(tramTicket.notes);
 v.version=12;
 return v;
}
function applyModernMiamiUpdate(v){
 const updateDay=(idx,template,previousIds)=>{
   const current=v.days[idx];
   // Preserve a manually selected Kennedy Space Center replacement.
   if(idx===7&&current.title?.en===kscDay.title.en){
     if(current.previousPlan)current.previousPlan={...clone(template),activities:clone(template.activities),alternatives:clone(template.alternatives)};
     return;
   }
   const known=new Set([...previousIds,...template.activities.map(x=>x.id),...template.alternatives.map(x=>x.id)]);
   const old=new Map([...current.activities,...current.alternatives].map(x=>[x.id,x]));
   const copyItem=x=>({...clone(x),done:!!old.get(x.id)?.done});
   const custom=current.activities.filter(x=>!known.has(x.id));
   const customAlt=current.alternatives.filter(x=>!known.has(x.id));
   const main=template.activities.map(copyItem),alt=template.alternatives.map(copyItem);
   if(custom.length)main.splice(Math.max(0,main.length-1),0,...custom);
   v.days[idx]={...current,title:clone(template.title),area:clone(template.area),tag:clone(template.tag),summary:clone(template.summary),activities:main,alternatives:[...alt,...customAlt]};
 };
 updateDay(4,eveMiami,evePreviousIds);
 updateDay(7,sundayMiami,sundayPreviousIds);
 for(const l of [v.days[2].activities,v.days[2].alternatives]){
   const x=l.find(y=>y.id===polishMarket.id);
   if(x){x.title=clone(polishMarket.title);x.note=clone(polishMarket.note);}
 }
 for(const ticket of [vizcayaTicket,oceanicReservation])if(!v.tickets.some(x=>x.id===ticket.id))v.tickets.push(clone(ticket));
 v.version=13;return v;
}
function applyKeysNasaUpdate(v){
 const coast=v.days[5],keys=v.days[6],sun=v.days[7];
 const selectedNASA=sun.title?.en===kscDay.title.en;
 const previous=[coast,keys,...(selectedNASA?[sun]:[])];
 const existing=new Map(previous.flatMap(d=>[...d.activities,...d.alternatives]).map(x=>[x.id,x]));
 const known=new Set([oldChristmasCoast,oldKeysDay,nasaSaturday].flatMap(d=>[...d.activities,...d.alternatives]).map(x=>x.id));
 const custom=day=>[...day.activities,...day.alternatives].filter(x=>!known.has(x.id)&&!x.fixed&&x.id!=="christmas-mass-backup"&&x.id!=="restore-art-plan"&&x.id!=="ksc-optional");
 const revised=(template,extras)=>{const day=clone(template);for(const item of [...day.activities,...day.alternatives]){item.done=!!existing.get(item.id)?.done;}const ids=new Set([...day.activities,...day.alternatives].map(x=>x.id));for(const item of extras){if(!ids.has(item.id)){day.alternatives.push(item);ids.add(item.id);}}return day;};
 v.days[5]=revised(keysChristmas,[...custom(keys),...custom(coast)]);
 v.days[6]=revised(nasaSaturday,selectedNASA?custom(sun):[]);
 if(selectedNASA)v.days[7]=sun.previousPlan?clone(sun.previousPlan):clone(sundayMiami);
 const sunday=v.days[7];
 for(const list of [sunday.activities,sunday.alternatives]){
   for(let i=list.length-1;i>=0;i--)if(["ksc-optional","restore-art-plan"].includes(list[i].id))list.splice(i,1);
 }
 if(sunday.summary?.en?.includes("Kennedy Space Center remain optional")||selectedNASA)sunday.summary=clone(sundayMiami.summary);
 for(const list of [v.days[4].activities,v.days[4].alternatives]){
   for(const item of list){
     if(item.id===pasterka.id&&item.note){item.note.en=item.note.en.replace(" Christmas Day Polish Mass remains separate.","");item.note.pl=item.note.pl.replace(" Polska msza w Boże Narodzenie pozostaje oddzielnie.","");}
     if(item.id===localPasterka.id&&item.note){item.note.en=item.note.en.replace(" Christmas Day Polish Mass is still at 3:30 PM.","");item.note.pl=item.note.pl.replace(" Polska msza 25.12 nadal o 15:30.","");}
   }
 }
 const kt=v.tickets.find(x=>x.id==="ksc");
 if(!kt)v.tickets.push(clone(saturdayKscTicket));
 else if(kt.status==="consider"&&!kt.paid)Object.assign(kt,clone(saturdayKscTicket));
 else if(kt.date!=="2026-12-26"){kt.notes=B((kt.notes?.en||"")+" Itinerary now targets Dec 26. Existing ticket date retained; contact provider to change it if necessary.",(kt.notes?.pl||"")+" Plan jest teraz na 26.12. Zachowano datę istniejącego biletu; skontaktujcie się z obsługą, jeśli trzeba ją zmienić.");}
 v.tickets=v.tickets.filter(x=>x.id!=="water"||x.status!=="consider"||x.paid);
 const wt=v.tickets.find(x=>x.id==="water");
 if(wt)wt.notes=B((wt.notes?.en||"")+" No longer in the active itinerary; existing ticket retained, not canceled.",(wt.notes?.pl||"")+" Poza aktualnym planem; istniejący bilet zachowany, bez anulowania.");
 v.version=14;return v;
}
function applyLocalMassUpdate(v){
 const day=v.days[4],massIds=new Set([pasterka.id,localPasterka.id]);
 const wasDone=[...day.activities,...day.alternatives].some(x=>massIds.has(x.id)&&x.done);
 day.activities=day.activities.filter(x=>!massIds.has(x.id));
 day.alternatives=day.alternatives.filter(x=>!massIds.has(x.id));
 day.activities.push({...clone(miamiMidnightMass),done:wasDone});
 day.summary=clone(revisedEveSummary);
 for(const list of [day.activities,day.alternatives]){
   for(const item of list){
     if(item.id===eveDinner.id&&item.note){
       item.note.en=item.note.en.replace("Leave dinner by 8:45 PM for Mass.",localMassDinnerNote.en);
       item.note.pl=item.note.pl.replace("Wyjście najpóźniej o 20:45 na Pasterkę.",localMassDinnerNote.pl);
     }
     if(item.id===seaWatchAlt.id&&item.note){
       item.note.en=item.note.en.replace("Allow extra time to drive to Pompano for Mass.",localMassDinnerNote.en);
       item.note.pl=item.note.pl.replace("Zostawcie zapas na dojazd na Pasterkę do Pompano.",localMassDinnerNote.pl);
       if(item.travel?.en?.includes("Polish mission"))item.travel=clone(seaWatchAlt.travel);
     }
   }
 }
 v.version=15;return v;
}
function applyRestoredPolishMass(v){
 const day=v.days[4],ids=new Set([pasterka.id,localPasterka.id]);
 const wasDone=[...day.activities,...day.alternatives].some(x=>ids.has(x.id)&&x.done);
 day.activities=day.activities.filter(x=>!ids.has(x.id));
 day.alternatives=day.alternatives.filter(x=>!ids.has(x.id));
 day.activities.push({...clone(polishPasterkaRestored),done:wasDone});
 day.summary=clone(polishEveSummary);
 for(const item of [...day.activities,...day.alternatives])restorePolishMassNotes(item);
 v.version=16;return v;
}
function applyCompressedMiami(v){
 const changed=[4,7,8],oldTemplates=[compressOldEve,compressOldSunday,compressOldDeparture],allTemplates=[...oldTemplates,...changed.map(i=>days[i])];
 const known=new Set(allTemplates.flatMap(day=>[...day.activities,...day.alternatives]).map(x=>x.id));known.add(localPasterka.id);known.add("ksc-optional");known.add("restore-art-plan");
 const records=changed.flatMap(i=>[...v.days[i].activities,...v.days[i].alternatives]),prev=new Map(records.map(x=>[x.id,x]));
 const priorDinner=prev.get(eveDinner.id),oceanicKnown=v.tickets.find(t=>t.id===oceanicReservation.id);
 const hasCustomDinner=priorDinner?.place&&priorDinner.place!==compressOldEve.activities.find(x=>x.id===eveDinner.id)?.place;
 const actualOceanic=!!oceanicKnown&&(oceanicKnown.paid>0||["booked","confirmed"].includes(oceanicKnown.status));
 for(const idx of changed){
   const prior=v.days[idx],template=days[idx],updated=clone(template);
   for(const item of [...updated.activities,...updated.alternatives])if(prev.has(item.id))item.done=!!prev.get(item.id).done;
   if(idx===4){const beach=updated.activities.find(x=>x.id===completedBeach.id);beach.done=true;
     if((hasCustomDinner||actualOceanic)&&priorDinner){
       const p=updated.activities.find(x=>x.id===eveDinner.id);
       Object.assign(p,{title:clone(priorDinner.title),place:priorDinner.place,time:priorDinner.time,source:priorDinner.source,done:!!priorDinner.done,note:B((priorDinner.note?.en||"")+" If dining south of Hallandale, reach Gulfstream around 7:40 PM; if already north, skip the detour.",(priorDinner.note?.pl||"")+" Jeśli kolacja na południe od Hallandale, przyjazd do Gulfstream ok. 19:40; jeśli już na północ, pomińcie objazd.")});
     }
   }
   const extraAct=prior.activities.filter(x=>!known.has(x.id)&&!x.fixed),extraAlt=prior.alternatives.filter(x=>!known.has(x.id)&&!x.fixed);
   const before=idx===4?updated.activities.findIndex(x=>x.id===pasterka.id):idx===8?updated.activities.findIndex(x=>x.id===departAirport.id):updated.activities.length;
   updated.activities.splice(before<0?updated.activities.length:before,0,...extraAct);
   updated.alternatives.push(...extraAlt);
   v.days[idx]=updated;
 }
 const keyDay=v.days[5];
 for(const l of [keyDay.activities,keyDay.alternatives])for(const item of l){
   if(item.id===compressedKeysPark.id&&!item.note.en.includes("Gale Watch"))item.note=B(item.note.en+" "+keysMarineNote.en,item.note.pl+" "+keysMarineNote.pl);
   if(item.id===compressedTarpon.id&&item.note.en.includes("Official Christmas Day hours"))item.note=clone(compressedTarpon.note);
 }
 for(const x of [keysPieMac,keysPieSundowners])if(![...keyDay.activities,...keyDay.alternatives].some(i=>i.id===x.id))keyDay.alternatives.push(clone(x));
 const viz=v.tickets.find(t=>t.id===compressedVizTicket.id);
 if(!viz)v.tickets.push(clone(compressedVizTicket));
 else if(viz.status==="consider"&&!viz.paid)Object.assign(viz,clone(compressedVizTicket));
 else if(viz.date!=="2026-12-27")viz.notes=B((viz.notes?.en||"")+" Visit moved to Dec 27. Existing reservation date kept; contact Vizcaya about changing missed tickets.",(viz.notes?.pl||"")+" Wizyta przeniesiona na 27.12. Data istniejącej rezerwacji zachowana; skontaktujcie się z Vizcaya w sprawie zmiany.");
 if(oceanicKnown?.status==="consider"&&!oceanicKnown.paid)Object.assign(oceanicKnown,clone(compressedDinnerTicket));
 v.version=17;return v;
}
function migrate(v){
 if(!validState(v))return fresh();
 if(v.version===17)return v;
 if(v.version===16)return applyCompressedMiami(v);
 return applyCompressedMiami(migrateBeforeCompression(v));
}
function migrateBeforeCompression(v){
 if(!validState(v))return fresh();
 if(v.version===16)return v;
 if(v.version===15)return applyRestoredPolishMass(v);
 return applyRestoredPolishMass(migrateBeforeLocalMass(v));
}
function migrateBeforeLocalMass(v){
 if(!validState(v))return fresh();
 if(v.version===14)return v;
 if(v.version===13)return applyKeysNasaUpdate(v);
 // Historical migrations expected the old Christmas coast and Keys template slots.
 days[5]=oldChristmasCoast;days[6]=oldKeysDay;
 let updated;
 try{
   if(v.version===12)updated=applyModernMiamiUpdate(v);
   else if(v.version===11)updated=applyModernMiamiUpdate(applyCutoffUpdate(v));
   else {const previous=migratePrevious(v);updated=applyModernMiamiUpdate(applyCutoffUpdate(previous.version===10?applyBreakfastUpdate(previous):previous));}
 }finally{days[5]=keysChristmas;days[6]=nasaSaturday;}
 return applyKeysNasaUpdate(updated);
}
function migratePrevious(v){
 if(!validState(v))return fresh();
 if(v.version===10)return v;
 if(v.version===9)return applyTramDecisionUpdate(v);
 if(v.version===8)return applyHardRockUpdate(v);
 if(v.version===7)return applyFoodMapUpdate(v);
 if(v.version===6)return applyEvergladesUpdate(v);
 if(v.version===5)return applyShoppingUpdate(v);
 if(v.version===4)return applyMassUpdate(v);
 if(v.version===3)return applyChristmasUpdate(v);
 if(v.version===2){
   const revised=clone(days[6]), prior=new Map(v.days.flatMap(d=>[...d.activities,...d.alternatives]).map(a=>[a.id,a]));
   revised.activities.forEach(a=>{if(prior.has(a.id))a.done=!!prior.get(a.id).done});
   // Preserve custom activities rather than retaining the superseded standard NASA schedule.
   revised.activities.push(...v.days[6].activities.filter(a=>!String(a.id).startsWith('ksc-')&&!revised.activities.some(n=>n.id===a.id)&&!a.fixed));
   v.days[6]=revised;
   v.days[7].alternatives=v.days[7].alternatives.filter(a=>a.id!=='keys-alternative'&&a.id!=='ksc-optional');
   v.days[7].alternatives.push(clone(oldKscAlternative));
   v.days[7].activities=v.days[7].activities.filter(a=>a.id!=='keys-alternative');
   const ticket=v.tickets.find(r=>r.id==='ksc');
   if(ticket?.status==='consider'&&!ticket.paid)Object.assign(ticket,clone(tickets.find(r=>r.id==='ksc')));
   return applyChristmasUpdate(v);
 }
 const newState=fresh(), prior=new Map(v.days.flatMap(d=>[...d.activities,...d.alternatives]).map(a=>[a.id,a]));
 newState.lang=v.lang;newState.settings={...defaultSettings,...v.settings};newState.food=v.food;
 // Retain local edits on unaffected days; keep the revised fixed block and changed destination dates.
 for(let i=0;i<9;i++){
   if(![3,6,7].includes(i)){newState.days[i]={...v.days[i],summary:clone(days[i].summary)};}
   else{
     newState.days[i].activities.forEach(a=>{if(prior.has(a.id))a.done=!!prior.get(a.id).done});
     if(i===7){const source=v.days[6];const ids=new Set(newState.days[i].activities.map(a=>a.id));const custom=source.activities.filter(a=>!ids.has(a.id)&&!a.fixed&&!String(a.id).startsWith('day6-'));newState.days[i].activities.push(...custom)}
   }
 }
 newState.days.forEach((d,i)=>{if(i!==3){d.activities=d.activities.filter(a=>!a.fixed&&!String(a.id).startsWith('day3-'));d.alternatives=d.alternatives.filter(a=>!a.fixed&&!String(a.id).startsWith('day3-'))}});
 const oldTickets=new Map(v.tickets.filter(r=>!r.fixed).map(r=>[r.id,r]));
 newState.tickets=newState.tickets.map(r=>oldTickets.has(r.id)?{...oldTickets.get(r.id),date:['booked','confirmed'].includes(oldTickets.get(r.id).status)?oldTickets.get(r.id).date:r.date}:r);
 newState.tickets.push(...v.tickets.filter(r=>!r.fixed&&!newState.tickets.some(n=>n.id===r.id)));
 return applyChristmasUpdate(newState);
}
function protectReserved(v){
 const fixed=days[3].activities.find(a=>a.fixed), day=v.days[3];
 for(const d of v.days){d.alternatives=d.alternatives.filter(a=>!a.fixed&&a.id!==fixed.id);if(d!==day)d.activities=d.activities.filter(a=>!a.fixed&&a.id!==fixed.id)}
 const pos=day.activities.findIndex(a=>a.id===fixed.id||a.fixed), done=pos>=0&&day.activities[pos].done;
 day.activities=day.activities.filter(a=>!a.fixed&&a.id!==fixed.id);
 day.activities.splice(pos>=0?Math.min(pos,day.activities.length):Math.min(2,day.activities.length),0,{...clone(fixed),done:!!done});
 v.tickets=v.tickets.filter(r=>!r.fixed);
 return v;
}
let state=protectReserved(migrate(get(KEY,null)||get('soflo-trip-2026-v1',null)));
state.settings={...defaultSettings,...state.settings};state.lang=state.lang==='pl'?'pl':'en';
try{localStorage.setItem(KEY,JSON.stringify(state));localStorage.removeItem('soflo-trip-2026-v1');localStorage.removeItem('soflo-marine-v1')}catch{}
let tab='plan', editMode=false, weatherExpanded=false;
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let dayIndex=state.days.findIndex(d=>d.date===today);if(dayIndex<0)dayIndex=today>state.days.at(-1).date?8:0;
const $=id=>document.getElementById(id), tr=(en,pl)=>state.lang==='pl'?pl:en, t=obj=>typeof obj==='string'?obj:(obj?.[state.lang]||obj?.en||obj?.pl||'');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateFmt=(date,opts={})=>new Intl.DateTimeFormat(state.lang==='pl'?'pl-PL':'en-US',{timeZone:'UTC',...opts}).format(new Date(date+'T12:00:00Z'));
const usd=x=>new Intl.NumberFormat(state.lang==='pl'?'pl-PL':'en-US',{style:'currency',currency:'USD',maximumFractionDigits:Number.isInteger(+x)?0:2}).format(+x||0);
const dollars=x=>usd(x);
const urlOK=u=>{try{const p=new URL(u);return ['http:','https:'].includes(p.protocol)?p.href:''}catch{return ''}};
const link=(url,label,cls='linkbtn')=>urlOK(url)?'<a class="'+cls+'" href="'+esc(urlOK(url))+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'';
const gm=place=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(place)+'&travelmode=driving';
const am=place=>'https://maps.apple.com/?daddr='+encodeURIComponent(place)+'&dirflg=d';
const mapLinks=place=>place?'<div class="maplinks">'+link(gm(place),'Google Maps')+link(am(place),'Apple Maps')+'</div>':'';
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{toast(tr('Unable to save locally','Nie udało się zapisać lokalnie'));return false}}
function toast(message){$('toast').textContent=message;$('toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.display='none',2700)}
function setLang(lang){state.lang=lang;save();render()}
function go(name){tab=name;editMode=false;render();window.scrollTo({top:0,behavior:'instant'})}
function selectDay(i){dayIndex=i;tab='plan';weatherExpanded=false;render();document.querySelector('.day.active')?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});fetchWeather(i)}
function setToday(){const idx=state.days.findIndex(d=>d.date===today);selectDay(idx>=0?idx:0)}
const btn=(label,action,cls='',disabled=false)=>'<button type="button" class="btn '+cls+'" '+(disabled?'disabled ':'')+'onclick="'+action+'">'+esc(label)+'</button>';
function render(){
 document.documentElement.lang=state.lang;
 $('subtitle').textContent=tr('December 20–28, 2026 · 4 adults · rental car','20–28 grudnia 2026 · 4 dorosłych · wynajęte auto');
 $('en').classList.toggle('active',state.lang==='en');$('pl').classList.toggle('active',state.lang==='pl');
 $('tabs').innerHTML=[['plan','Itinerary','Plan'],['week','Overview','Przegląd'],['tickets','Bookings','Rezerwacje'],['food','Food','Kuchnia'],['foodmap','Food map','Mapa jedzenia'],['settings','Trip','Podróż']].map(([key,en,pl])=>'<button class="'+(key===tab?'active':'')+'" onclick="go(\''+key+'\')">'+tr(en,pl)+'</button>').join('');
 if(tab==='plan')renderPlan();else if(tab==='week')renderWeek();else if(tab==='tickets')renderTickets();else if(tab==='food')renderFood();else if(tab==='foodmap')renderFoodMap();else renderSettings();
 $('footer').innerHTML=tr('EST · Costs and travel times are estimates.','EST · Koszty i czasy przejazdów to szacunki.')+'<br>'+tr('Progress stays on this device.','Postępy zapisują się na tym urządzeniu.');
}
function parkingCard(){
 return '<section class="card parking-card"><h3>'+tr('Parking near Mid-Beach','Parking przy Mid-Beach')+'</h3>'+homeParking.map((p,i)=>'<div class="parking-option"><div class="row space"><strong>'+esc(p.name)+'</strong>'+(i===0?'<span class="tag">'+tr('Overnight','Na noc')+'</span>':'')+'</div><div class="muted small">'+esc(p.place)+'</div><p class="small">'+esc(t(p.note))+'</p>'+mapLinks(p.place)+'<div class="small">'+link(p.source,tr('Official rates','Oficjalne stawki'),'small')+'</div></div>').join('')+'</section>'
}
function renderPlan(){
 const d=state.days[dayIndex], done=d.activities.filter(a=>a.done).length, next=d.activities.find(a=>!a.done), pct=d.activities.length?100*done/d.activities.length:100;
 const dates=state.days.map((day,i)=>'<button class="day '+(i===dayIndex?'active ':'')+(day.date===today?'today':'')+'" onclick="selectDay('+i+')" aria-label="'+esc(dateFmt(day.date,{weekday:'long',month:'long',day:'numeric'}))+'"><span class="weekday">'+esc(dateFmt(day.date,{weekday:'short'}))+'</span><strong>'+day.date.slice(-2)+'</strong><span class="tiny">'+(day.date===today?tr('Today','Dzisiaj'):day.activities.filter(a=>a.done).length+'/'+day.activities.length)+'</span></button>').join('');
 const route=d.title.en===kscDay.title.en?t(B('Mid-Beach → Kennedy Space Center: ~212 mi / 3h 45m each way; allow 4–4.5h.','Mid-Beach–Centrum Kosmiczne: ok. 341 km / 3 godz. 45 min w jedną stronę; zapas 4–4,5 godz.')):(!state.settings.lodging||/miami beach|mid.beach/i.test(state.settings.lodging))?t(baseLegs[dayIndex]):tr('Use maps from your current location.','Użyjcie map z aktualnej lokalizacji.');
 const shortNext=next?'<div class="next-bar"><div><span class="kicker">'+tr('Next','Następne')+'</span><strong>'+esc(next.time)+' · '+esc(t(next.title))+'</strong></div>'+(next.place?link(gm(next.place),tr('Directions','Dojazd'),'btn primary'):'')+'</div>':'';
 $('main').innerHTML='<div class="heading-row" style="align-items:center"><span class="date-label">'+tr('DECEMBER 2026','GRUDZIEŃ 2026')+'</span>'+btn(tr('Today','Dzisiaj'),'setToday()')+'</div><div class="dates">'+dates+'</div><section class="card day-head"><div class="heading-row"><div><div class="kicker">'+esc(dateFmt(d.date,{weekday:'long',month:'long',day:'numeric'}))+'</div><h2>'+esc(t(d.title))+'</h2><div class="muted">'+esc(t(d.area))+'</div></div>'+btn(editMode?tr('Done','Gotowe'):tr('Edit plan','Edytuj plan'),'toggleEdit()',editMode?'primary':'')+'</div><p>'+esc(t(d.summary))+'</p><p class="route-line">🚗 '+esc(route)+'</p>'+shortNext+'<div class="progress" aria-label="'+done+'/'+d.activities.length+'"><i style="width:'+pct+'%"></i></div><div class="row space"><span class="small muted">'+done+'/'+d.activities.length+' '+tr('completed','ukończone')+'</span>'+(editMode?btn(tr('Edit day','Edytuj dzień'),'editDay()'):'')+'</div></section><div class="content-grid'+(d.alternatives.length||editMode?'':' no-alternatives')+'"><div><div id="wx"></div>'+(dayIndex===0?parkingCard():'')+(d.date==='2026-12-22'?tramDecisionCard(d):'')+'<div class="section-heading"><h3>'+tr('Day plan','Plan dnia')+'</h3>'+(editMode?btn('+ '+tr('Add','Dodaj'),'editActivity(-1)','primary'):'')+'</div>'+(d.activities.length?d.activities.map((a,i)=>activityCard(a,i,false,a===next)).join(''):'<div class="card">'+tr('No activities yet.','Brak atrakcji.')+'</div>')+'</div>'+(d.alternatives.length||editMode?'<aside class="side">'+'<div class="section-heading"><h3>'+tr('Alternatives','Alternatywy')+'</h3>'+(editMode?btn('+ '+tr('Add','Dodaj'),'editActivity(-1,true)'):'')+'</div>'+d.alternatives.map((a,i)=>activityCard(a,i,true,false)).join('')+'</aside>':'')+'</div>';
 renderWeather();
}
function tramDecisionCard(d){
 const plan=d.tramPlan||'try';
 const message=plan==='airboat'?tr('Plan B: Miccosukee after the short walk.','Plan B: Miccosukee po krótkim spacerze.'):plan==='late'?tr('Airboat first only with confirmed late tickets and enough time to re-enter Shark Valley 1.5–2 hours before the tram.','Airboat przed tramwajem tylko z potwierdzonymi późnymi biletami i powrotem pod bramę Shark Valley 1,5–2 godz. wcześniej.'):plan==='tram'?tr('Plan A: follow the confirmed departure; check in 30 min early.','Plan A: według potwierdzonej godziny; odprawa 30 min wcześniej.'):tr('Ask at 8:30; recheck at 9:00. No confirmed tickets by 9:15? Switch to Miccosukee.','Zapytajcie o 8:30 i ponownie o 9:00. Brak potwierdzonych biletów do 9:15? Wybierzcie Miccosukee.');
 return '<section class="card tram-decision"><h3>'+tr('Tram decision · 9:15 cutoff','Decyzja o tramwaju · do 9:15')+'</h3><p class="small">'+message+'</p><div class="row tram-choices">'+btn(tr('Tram tickets','Mamy bilety'),"chooseTramPlan('tram')",plan==='tram'?'primary':'')+btn(tr('Late tram → airboat first','Późny tramwaj → najpierw airboat'),"chooseTramPlan('late')",plan==='late'?'primary':'')+btn(tr('No tram → airboat','Brak tramwaju → airboat'),"chooseTramPlan('airboat')",plan==='airboat'?'primary':'')+'</div></section>';
}
function chooseTramPlan(plan){
 const d=state.days[dayIndex];if(d.date!=='2026-12-22'||!['tram','late','airboat'].includes(plan))return;
 if(d.tramPlan===plan)return;
 // Keep branch activities (including edits and completion) when they are moved off the active schedule.
 const extract=(id)=>{const i=d.activities.findIndex(x=>x.id===id);return i>=0?d.activities.splice(i,1)[0]:null;};
 const extractAlt=(id)=>{const i=d.alternatives.findIndex(x=>x.id===id);return i>=0?d.alternatives.splice(i,1)[0]:null;};
 const ride=extract(tramRide.id)||extractAlt(tramRide.id)||d.savedTramRide||clone(tramRide);
 const wildlife=extract(safeWildlife.id)||extractAlt(safeWildlife.id)||d.savedWildlifeWalk||clone(safeWildlife);
 const air=extract(miccosukee.id)||extractAlt(miccosukee.id)||clone(miccosukee);
 d.savedTramRide=ride;d.savedWildlifeWalk=wildlife;
 const movedLunch=d.tramPlan==='late'&&plan!=='late'?extract(picnicEverglades.id):null;
 const counter=d.activities.findIndex(a=>a.id===sharkWalk.id);
 const at=counter>=0?counter+1:Math.min(1,d.activities.length);
 if(plan==='airboat'){
   air.time=pivotAirboatTime;d.activities.splice(at,0,wildlife,air);
 }else if(plan==='late'){
   air.time=pivotAirboatTime;
   // Lunch before the afternoon tram; keep the existing picnic's content and completion.
   const lunch=extract(picnicEverglades.id);
   d.activities.splice(at,0,wildlife,air,...(lunch?[lunch]:[]),ride);
 }else{
   air.time=optionalAirboatTime;d.activities.splice(at,0,wildlife,ride);d.alternatives.unshift(air);
 }
 if(movedLunch)d.activities.splice(at+2,0,movedLunch);
 d.tramPlan=plan;save();renderPlan();toast(plan==='airboat'?tr('Switched to Plan B','Przełączono na plan B'):plan==='late'?tr('Airboat first; return early for the tram','Najpierw airboat; wróćcie wcześniej na tramwaj'):tr('Switched to Plan A','Przełączono na plan A'));
}
function toggleEdit(){editMode=!editMode;renderPlan()}
function costItems(arr){return arr.filter(x=>x[2]>0)}
function activityCard(a,i,alt,next){
 const fixed=a.fixed, name=esc(t(a.title)), check=alt?'':'<input type="checkbox" class="check" aria-label="'+esc(tr('Complete ','Ukończ ')+t(a.title))+'" '+(a.done?'checked ':'')+'onchange="toggleActivity('+i+',this.checked)">';
 const d=state.days[dayIndex];let controls='';
 if(alt&&a.id!=='keys-v3-alt1'&&a.id!=='pasterka-local-alternative')controls=btn(a.id==='ksc-optional'?tr('Replace Sunday plan','Zastąp plan niedzieli'):a.id==='restore-art-plan'?tr('Restore Wynwood plan','Przywróć plan Wynwood'):tr('Add to day','Dodaj do dnia'),'addAlternative('+i+')','primary')+(editMode?btn(tr('Edit','Edytuj'),'editActivity('+i+',true)')+btn(tr('Remove','Usuń'),'removeActivity('+i+',true)','danger'):'');
 else if(editMode&&!fixed)controls=btn(tr('Edit','Edytuj'),'editActivity('+i+')')+btn('↑','moveActivity('+i+',-1)','icon',i===0||d.activities[i-1]?.fixed)+btn('↓','moveActivity('+i+',1)','icon',i===d.activities.length-1||d.activities[i+1]?.fixed)+btn(tr('Move day','Przenieś dzień'),'moveDay('+i+')')+btn(tr('Delete','Usuń'),'removeActivity('+i+',false)','danger');
 const fee=(+a.fee||0),park=(+a.park||0);
 const costs=costItems([['Admission','Wstęp',fee],['Parking','Parking',park]]).map(([en,pl,v])=>tr(en,pl)+' '+usd(v)).join(' · ');
 const note=t(a.note), drive=t(a.travel), walk=a.walk&&a.walk!=='—';
 const travel=(drive||walk)?'<div class="travel">'+(drive?'<div>🚗 <span>'+esc(drive)+'</span></div>':'')+(walk?'<div>🚶 <span>'+esc(a.walk)+'</span></div>':'')+'</div>':'';
 const actions=(a.place?link(gm(a.place),tr('Google Maps','Google Maps'))+link(am(a.place),'Apple Maps'):'')+(a.source?link(a.source,tr('Hours / tickets','Godziny / bilety')):'');
 return '<article class="card activity '+(alt?'alt ':a.done?'done ':next?'next ':'')+(fixed?'locked':'')+'"><div class="'+(alt?'':'act-top')+'">'+check+'<div><div class="row"><span class="act-time">'+esc(a.time)+'</span>'+(fixed?'<span class="tag fixed">🔒 '+tr('Reserved','Zarezerwowane')+'</span>':'')+'</div><div class="act-title">'+name+'</div>'+(a.place?'<div class="muted small">'+esc(a.place)+'</div>':'')+'</div></div><div class="'+(alt?'':'act-body')+'">'+(note?'<p>'+esc(note)+'</p>':'')+travel+(costs?'<div class="cost">'+costs+'</div>':'')+(actions?'<div class="maplinks">'+actions+'</div>':'')+(controls?'<div class="edit-actions">'+controls+'</div>':'')+'</div></article>';
}
function toggleActivity(i,value){state.days[dayIndex].activities[i].done=value;save();renderPlan()}
function moveActivity(i,dir){let a=state.days[dayIndex].activities,j=i+dir;if(j<0||j>=a.length||a[i].fixed||a[j].fixed)return;[a[i],a[j]]=[a[j],a[i]];save();renderPlan()}
function removeActivity(i,alt){const a=state.days[dayIndex][alt?'alternatives':'activities'];if(a[i].fixed)return;if(confirm(tr('Remove this activity?','Usunąć tę aktywność?'))){a.splice(i,1);save();renderPlan()}}
function addAlternative(i){const d=state.days[dayIndex], selected=d.alternatives[i];
 if(selected.id==='ksc-optional'){
   if(!confirm(tr('Replace Sunday’s Miami plan with the full NASA day trip?','Zastąpić niedzielny plan Miami całodzienną wycieczką do NASA?')))return;
   const replacement=clone(kscDay);replacement.date=d.date;replacement.previousPlan=clone(d);
   const back=A('All day','Restore Wynwood day','Przywróć dzień Wynwood','','Return to the previous Sunday plan.','Wróć do poprzedniego planu niedzieli.','','','');back.id='restore-art-plan';
   replacement.alternatives.push(back);state.days[dayIndex]=replacement;save();renderPlan();return;
 }
 if(selected.id==='restore-art-plan'&&d.previousPlan){state.days[dayIndex]=d.previousPlan;save();renderPlan();return}
 if(selected.id==='keys-v3-alt1'){
   alert(tr('Move the Keys to Sunday only if needed; use Edit plan to move activities. Check Sunday restaurant hours first.','Przenieście Keys na niedzielę tylko w razie potrzeby; użyjcie Edytuj plan. Najpierw sprawdźcie niedzielne godziny restauracji.'));return;
 }
const a=d.alternatives.splice(i,1)[0];
 if(d.date==='2026-12-22'&&a.id===oasis.id){
   const airAt=d.activities.findIndex(x=>x.id===miccosukee.id),lunchAt=d.activities.findIndex(x=>x.id===picnicEverglades.id);
   a.time=d.tramPlan==='airboat'?'10:00 (optional)':'After tram (if time)';
   if(d.tramPlan==='airboat'&&airAt>=0)d.activities[airAt].time='11:00–13:00 (approx.)';
   d.activities.splice(airAt>=0?airAt:lunchAt>=0?lunchAt:d.activities.length,0,a);
 }else d.activities.push(a);save();renderPlan();toast(tr('Added to the day','Dodano do planu'))}
function modal(title,body,onSubmit){const m=$('modal');$('dialogContent').innerHTML='<div class="heading-row"><h2>'+esc(title)+'</h2>'+btn('✕','closeModal()','icon')+'</div>'+body+'<div class="modal-footer">'+btn(tr('Cancel','Anuluj'),'closeModal()')+'<button type="submit" class="btn primary">'+tr('Save','Zapisz')+'</button></div>';$('dialogForm').onsubmit=e=>{e.preventDefault();onSubmit(Object.fromEntries(new FormData(e.currentTarget)));m.close();save();render();toast(tr('Saved','Zapisano'))};if(!m.open)m.showModal()}
function closeModal(){$('modal').close()}
function fld(name,label,value='',type='text',extra=''){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function area(name,label,value=''){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><textarea id="f-'+name+'" name="'+name+'">'+esc(value)+'</textarea></div>'}
function editActivity(i,alt=false){
 const arr=state.days[dayIndex][alt?'alternatives':'activities'], a=arr[i]||A('','','','','','','','','');if(a.fixed)return;
 modal(i<0?tr('New activity','Nowa aktywność'):tr('Edit activity','Edytuj aktywność'),
 '<div class="form-grid">'+fld('time',tr('Time','Godzina'),a.time)+fld('place',tr('Place / address','Miejsce / adres'),a.place)+fld('en','Title (EN)',a.title.en,'text','required')+fld('pl','Tytuł (PL)',a.title.pl)+area('noteEn','Notes (EN)',a.note.en)+area('notePl','Opis (PL)',a.note.pl)+area('travelEn','Drive / parking (EN)',a.travel.en)+area('travelPl','Dojazd / parking (PL)',a.travel.pl)+fld('walk',tr('Walking distance','Dystans pieszo'),a.walk)+fld('fee',tr('Admission ($)','Wstęp ($)'),a.fee,'number','min="0" step=".01"')+fld('park',tr('Parking ($)','Parking ($)'),a.park,'number','min="0" step=".01"')+fld('food',tr('Food ($)','Posiłki ($)'),a.food,'number','min="0" step=".01"')+fld('source',tr('Official / ticket URL','Strona / bilety'),a.source,'url')+'</div>',
 f=>{const item={...a,time:f.time,title:B(f.en,f.pl||f.en),place:f.place,note:B(f.noteEn,f.notePl||f.noteEn),travel:B(f.travelEn,f.travelPl||f.travelEn),walk:f.walk,fee:+f.fee||0,park:+f.park||0,food:+f.food||0,source:f.source};if(i<0)arr.push(item);else arr[i]=item});
}
function editDay(){const d=state.days[dayIndex];modal(tr('Edit day','Edytuj dzień'),'<div class="form-grid">'+fld('en','Title (EN)',d.title.en,'text','required')+fld('pl','Tytuł (PL)',d.title.pl)+fld('areaEn','Area (EN)',d.area.en)+fld('areaPl','Okolica (PL)',d.area.pl)+area('summaryEn','Summary (EN)',d.summary.en)+area('summaryPl','Opis (PL)',d.summary.pl)+fld('tagEn','Pace (EN)',d.tag.en)+fld('tagPl','Tempo (PL)',d.tag.pl)+'</div>',f=>{d.title=B(f.en,f.pl||f.en);d.area=B(f.areaEn,f.areaPl||f.areaEn);d.summary=B(f.summaryEn,f.summaryPl||f.summaryEn);d.tag=B(f.tagEn,f.tagPl||f.tagEn)})}
function moveDay(i){const orig=state.days[dayIndex],a=orig.activities[i];if(a.fixed)return;modal(tr('Move activity to another day','Przenieś aktywność'),'<div class="field"><label>'+tr('Destination day','Dzień docelowy')+'</label><select name="dest">'+state.days.map((d,j)=>j===dayIndex?'':'<option value="'+j+'">'+esc(dateFmt(d.date,{month:'short',day:'numeric'})+' · '+t(d.title))+'</option>').join('')+'</select></div>',f=>{orig.activities.splice(i,1);state.days[+f.dest].activities.push(a)})}
function renderWeek(){$('main').innerHTML='<div class="week-list">'+state.days.map((d,i)=>'<button class="week-btn" onclick="selectDay('+i+')"><span class="kicker">'+esc(dateFmt(d.date,{weekday:'short',month:'short',day:'numeric'}))+'</span><strong>'+esc(t(d.title))+'</strong><div class="muted small">'+esc(t(d.area))+' · '+d.activities.filter(a=>a.done).length+'/'+d.activities.length+' '+tr('completed','ukończone')+'</div></button>').join('')+'</div>'}
function renderTickets(){
 const statusLabel=s=>({confirmed:tr('Confirmed','Potwierdzona'),consider:tr('Not booked','Bez rezerwacji'),booked:tr('Booked','Zarezerwowana'),cancelled:tr('Cancelled','Anulowana')})[s]||s;
 $('main').innerHTML='<div class="section-heading"><h2>'+tr('Tickets & bookings','Bilety i rezerwacje')+'</h2>'+btn('+ '+tr('Add','Dodaj'),'editTicket(-1)','primary')+'</div>'+state.tickets.map((r,i)=>'<section class="card ticket"><div class="row space"><span class="tag status-'+esc(r.status)+'">'+esc(statusLabel(r.status))+'</span></div><h3>'+esc(r.name)+'</h3><div class="muted">'+esc(r.date)+(r.time?' · '+esc(r.time):'')+'</div>'+(r.cost>0?'<div class="row"><strong>'+usd(r.cost)+'</strong>'+(r.paid>0?'<span class="muted">'+tr('Paid','Zapłacone')+' '+usd(r.paid)+' · '+tr('Remaining','Pozostało')+' '+usd(Math.max(0,r.cost-r.paid))+'</span>':'')+'</div>':'')+(t(r.notes)?'<p class="small">'+esc(t(r.notes))+'</p>':'')+'<div class="row">'+link(r.url,tr('Booking page','Strona rezerwacji'))+btn(tr('Edit','Edytuj'),'editTicket('+i+')')+btn(tr('Delete','Usuń'),'deleteTicket('+i+')','danger')+'</div></section>').join('')
}
function editTicket(i){const r=state.tickets[i]||{id:crypto.randomUUID(),name:'',date:state.days[dayIndex].date,time:'',status:'consider',cost:0,paid:0,notes:'',url:''};if(r.fixed)return;modal(tr('Reservation / ticket','Rezerwacja / bilet'),fld('name',tr('Name','Nazwa'),r.name,'text','required')+'<div class="form-grid">'+fld('date',tr('Date','Data'),r.date,'date')+fld('time',tr('Time','Godzina'),r.time)+fld('cost',tr('Total ($)','Razem ($)'),r.cost,'number','min="0" step=".01"')+fld('paid',tr('Paid ($)','Zapłacono ($)'),r.paid,'number','min="0" step=".01"')+'</div><div class="field"><label>'+tr('Status','Status')+'</label><select name="status">'+[['consider','Not booked','Bez rezerwacji'],['booked','Booked','Zarezerwowana'],['confirmed','Confirmed','Potwierdzona'],['cancelled','Cancelled','Anulowana']].map(([s,a,b])=>'<option value="'+s+'" '+(r.status===s?'selected':'')+'>'+tr(a,b)+'</option>').join('')+'</select></div>'+area('notes',tr('Notes / confirmation number','Notatki / numer potwierdzenia'),t(r.notes))+fld('url',tr('Booking link','Link rezerwacji'),r.url,'url'),f=>{const n={...r,...f,notes:f.notes===t(r.notes)?r.notes:f.notes,cost:+f.cost||0,paid:+f.paid||0};if(i<0)state.tickets.push(n);else state.tickets[i]=n})}
function deleteTicket(i){if(state.tickets[i].fixed)return;if(confirm(tr('Delete reservation entry?','Usunąć wpis?'))){state.tickets.splice(i,1);save();renderTickets()}}
function renderFood(){$('main').innerHTML='<section class="card"><div class="heading-row"><div><div class="kicker">'+tr('Taste South Florida','Spróbuj Florydy')+'</div><h2>'+tr('Local food bucket list','Lista lokalnych smaków')+'</h2></div>'+btn('+ '+tr('Add','Dodaj'),'addFood()','primary')+'</div>'+state.food.map((f,i)=>'<div class="food-row '+(f.done?'checked':'')+'"><input class="check" type="checkbox" '+(f.done?'checked ':'')+'onchange="foodCheck('+i+',this.checked)" aria-label="'+esc(t(f.title))+'"><div style="flex:1"><strong>'+esc(t(f.title))+'</strong><div class="muted small">'+esc(f.place)+'</div></div>'+btn(tr('Edit','Edytuj'),'addFood('+i+')')+'</div>').join('')+'</section>'}
function foodCheck(i,v){state.food[i].done=v;save();renderFood()}
function addFood(i=-1){const f=state.food[i]||{id:crypto.randomUUID(),title:B('',''),place:'',done:false};modal(tr('Food to try','Danie do spróbowania'),fld('en','Name (EN)',f.title.en,'text','required')+fld('pl','Nazwa (PL)',f.title.pl)+fld('place',tr('Place','Miejsce'),f.place),v=>{const x={...f,title:B(v.en,v.pl||v.en),place:v.place};if(i<0)state.food.push(x);else state.food[i]=x})}
function renderSettings(){const d=state.settings;$('main').innerHTML=parkingCard()+'<section class="card"><h2>'+tr('Trip details','Szczegóły podróży')+'</h2><div class="field"><label>'+tr('Accommodation','Zakwaterowanie')+'</label><strong>'+esc(d.lodging||tr('Not provided','Brak'))+'</strong>'+mapLinks(d.lodging)+'</div><div class="field"><label>'+tr('Departure','Wylot')+'</label><strong>'+esc(d.departureAirport||'—')+' · '+esc(d.departureTime||'—')+'</strong></div><div class="field"><label>'+tr('Checkout','Wymeldowanie')+'</label><strong>'+esc(d.checkout||tr('Not provided','Nie podano'))+'</strong></div><p>'+esc(d.notes)+'</p>'+btn(tr('Edit trip details','Edytuj szczegóły'),'editSettings()','primary')+'</section><section class="card"><h3>'+tr('Install on iPhone','Zainstaluj na iPhone')+'</h3><p>'+tr('Open this site in Safari, tap Share, select Add to Home Screen, then Add. After opening once online, the itinerary can work offline; fresh weather, maps and tickets require internet.','Otwórz stronę w Safari, wybierz Udostępnij, Dodaj do ekranu początkowego, a następnie Dodaj. Po pierwszym otwarciu online plan działa offline; świeża pogoda, mapy i bilety wymagają internetu.')+'</p></section><section class="card"><h3>'+tr('Backup / transfer','Kopia / przenoszenie')+'</h3><p class="muted">'+tr('Changes are stored on this device, not synced between phones. Export a backup and import it on another device.','Zmiany zapisują się na tym urządzeniu, bez synchronizacji między telefonami. Eksportuj kopię i importuj na innym urządzeniu.')+'</p><div class="row">'+btn(tr('Export JSON','Eksport JSON'),'exportBackup()')+btn(tr('Import JSON','Import JSON'),'document.getElementById(\'importfile\').click()')+'<input type="file" accept=".json,application/json" id="importfile" class="hidden" onchange="importBackup(this)">'+btn(tr('Reset trip','Resetuj plan'),'resetTrip()','danger')+'</div></section><details class="card sources"><summary>'+tr('Planning sources','Źródła planu')+'</summary><p class="small muted">'+tr('Checked December 20–21, 2026. Attraction schedules and holiday closures can change. Restaurant holiday hours must be confirmed directly.','Sprawdzone 20–21 grudnia 2026. Godziny atrakcji i zamknięcia mogą się zmienić. Świąteczne godziny restauracji potwierdźcie bezpośrednio.')+'</p><ul>'+[[KSC.hours,'Kennedy Space Center hours'],[KSC.bus,'KSC bus tour queue'],[KSC.tickets,'KSC tickets'],[S.nps,'Everglades fees / nonresident entry'],[S.hours,'Everglades hours'],[S.tram,'Shark Valley Tram'],[S.airboat,'Miccosukee Airboat Rides'],['https://www.nps.gov/ever/planyourvisit/conditions.htm','Everglades conditions'],[S.parking,'Miami Beach parking'],[S.flparking,'Fort Lauderdale parking'],[S.walls,'Wynwood Walls'],[S.waterTaxi,'Water Taxi'],[S.birch,'Hugh Taylor Birch State Park'],[S.north,'North Beach Oceanside Park'],[S.pennekamp,'John Pennekamp State Park'],[S.pamm,'Pérez Art Museum'],[S.holiday,'Luminosa / Jungle Island'],[S.marine,'NOAA coastal marine forecasts'],[S.beach,'NWS beach forecast'],['https://open-meteo.com/','Open-Meteo weather']].map(([u,l])=>'<li>'+link(u,l,'')+'</li>').join('')+'</ul></details>'}
function editSettings(){const d=state.settings;modal(tr('Trip details','Szczegóły podróży'),fld('lodging',tr('Accommodation address','Adres noclegu'),d.lodging)+fld('departureAirport',tr('Departure airport','Lotnisko'),d.departureAirport)+fld('departureTime',tr('Departure time','Godzina wylotu'),d.departureTime)+fld('checkout',tr('Checkout time','Wymeldowanie'),d.checkout)+area('notes',tr('Notes','Notatki'),d.notes),f=>{state.settings=f})}
function exportBackup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='south-florida-trip-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function importBackup(input){const file=input.files?.[0];if(!file)return;try{const incoming=JSON.parse(await file.text());if(!validState(incoming))throw Error('format');const next=protectReserved(migrate(incoming));if(!confirm(tr('Replace local changes with backup?','Zastąpić lokalne zmiany kopią?')))return;state=next;state.lang=state.lang==='pl'?'pl':'en';save();render();toast(tr('Imported','Zaimportowano'))}catch{toast(tr('Invalid backup','Nieprawidłowa kopia'))}}
function resetTrip(){if(!confirm(tr('Reset all local edits and completed activities?','Usunąć wszystkie lokalne zmiany i ukończone aktywności?')))return;const lang=state.lang;state=fresh();state.lang=lang;save();render()}
// Forecasts are fetched from public data services on the user's device. Cache only successful responses.
const wxCache=get('soflo-wx-v2',{}), beachCache=get('soflo-beach-v1',{});
const loading=new Set();
let beachLoading=false;
const persist=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}};
const fmtTemp=x=>x==null?'—':state.lang==='pl'?Math.round(x)+'°C':Math.round(x*9/5+32)+'°F';
const wind=x=>x==null?'—':state.lang==='pl'?Math.round(x)+' km/h':Math.round(x/1.609344)+' mph';
const compass=x=>x==null?'':(['N','NE','E','SE','S','SW','W','NW'][Math.round(x/45)%8]);
const when=x=>new Intl.DateTimeFormat(state.lang==='pl'?'pl-PL':'en-US',{timeZone:'America/New_York',dateStyle:'short',timeStyle:'short'}).format(new Date(x));
function codeWx(c){if(c==null)return ['—',tr('Unavailable','Brak')];if(c===0)return ['☀️',tr('Clear','Słonecznie')];if(c<3)return ['🌤️',tr('Partly cloudy','Częściowo pochmurno')];if(c===3)return ['☁️',tr('Cloudy','Pochmurno')];if(c<50)return ['🌫️',tr('Fog','Mgła')];if(c<70)return ['🌧️',tr('Rain','Deszcz')];if(c<80)return ['🌨️',tr('Snow','Śnieg')];if(c<95)return ['🌦️',tr('Showers','Przelotny deszcz')];return ['⛈️',tr('Thunderstorms','Burze')]}
const weatherEndpoint=(d)=>'https://api.open-meteo.com/v1/forecast?latitude='+d.lat+'&longitude='+d.lon+'&timezone=America%2FNew_York&forecast_days=16&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max,sunset&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m,wind_direction_10m,uv_index';
async function fetchJson(url){const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);try{const r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(timeout)}}
async function fetchWeather(i,force=false){const d=state.days[i];const id=d.date;if(!loading.has(id)&&(force||!wxCache[id]||Date.now()-wxCache[id].at>1800000)){loading.add(id);if(dayIndex===i&&tab==='plan')renderWeather();try{const data=await fetchJson(weatherEndpoint(d));if(!data.daily||!data.hourly)throw Error('no forecast');wxCache[id]={at:Date.now(),data};persist('soflo-wx-v2',wxCache)}catch{if(!wxCache[id])wxCache[id]={error:true,at:Date.now()}}finally{loading.delete(id);if(dayIndex===i&&tab==='plan')renderWeather()}}
 fetchBeach(force);
}
async function fetchBeach(force=false){if(beachLoading||(!force&&beachCache.at&&Date.now()-beachCache.at<1800000))return;beachLoading=true;try{const data=await fetchJson('https://marine-api.open-meteo.com/v1/marine?latitude=25.81&longitude=-80.08&timezone=America%2FNew_York&forecast_days=7&daily=wave_height_max,wave_period_max,sea_surface_temperature_max');if(!data.daily)throw Error('no marine');beachCache.data=data.daily;beachCache.at=Date.now();persist('soflo-beach-v1',beachCache)}catch{}finally{beachLoading=false;if(tab==='plan')renderWeather()}}
function renderWeather(){
 if(!$('wx'))return;const d=state.days[dayIndex], c=wxCache[d.date], data=c?.data, j=data?.daily?.time?.indexOf(d.date)??-1, daily=data?.daily, hourly=data?.hourly, busy=loading.has(d.date);
 const beach=beachCache.data;const bi=beach?.time?.indexOf(d.date)??-1;
 const wave=bi>=0?beach.wave_height_max?.[bi]:null,period=bi>=0?beach.wave_period_max?.[bi]:null,sea=bi>=0?beach.sea_surface_temperature_max?.[bi]:null;
 const beachSection='<details '+(weatherExpanded?'open':'')+' ontoggle="weatherExpanded=this.open"><summary>'+tr('Beach conditions · Miami Beach','Warunki na plaży · Miami Beach')+'</summary><div class="wx-grid"><div><span>'+tr('Max wave','Maks. fala')+'</span><strong>'+(wave==null?'—':state.lang==='pl'?wave.toFixed(1)+' m':(wave*3.28084).toFixed(1)+' ft')+'</strong></div><div><span>'+tr('Wave period','Okres fali')+'</span><strong>'+(period==null?'—':period.toFixed(0)+' s')+'</strong></div><div><span>'+tr('Sea temp','Temp. wody')+'</span><strong>'+fmtTemp(sea)+'</strong></div><div><span>'+tr('Flags','Flagi')+'</span><strong>'+tr('Check on site','Sprawdź na plaży')+'</strong></div></div><p class="small muted">'+tr('Offshore model, not surf conditions. Check lifeguard flags and rip-current forecast every day.','Model przybrzeżny, nie warunki kąpielowe. Codziennie sprawdźcie flagi ratowników i prognozę prądów wstecznych.')+'</p><div class="row">'+link(S.beach,tr('NWS beach / rip risk','NWS plaża / prądy'))+link(S.marine,tr('Marine forecast','Prognoza morska'))+'</div></details>';
 let content='<div class="heading-row"><div><div class="kicker">'+tr('Weather · local forecast','Pogoda · prognoza lokalna')+'</div><h3>'+esc(t(d.area))+'</h3></div>'+btn(busy?'…':'↻ '+tr('Refresh','Odśwież'),'fetchWeather(dayIndex,true)','',busy)+'</div>';
 if(j<0){content+='<p class="muted">'+(busy?tr('Loading forecast…','Pobieranie prognozy…'):tr('Forecast is not available for this date right now. Try refresh or use the NWS link.','Prognoza na ten dzień jest obecnie niedostępna. Odśwież lub otwórz NWS.'))+'</p>'+link('https://www.weather.gov/mfl/',tr('NWS Miami forecast','Prognoza NWS Miami'))+beachSection}
 else{
 const code=codeWx(daily.weather_code[j]);const vals=[['Rain','Deszcz',(daily.precipitation_probability_max[j]??'—')+'%'],['Wind','Wiatr',wind(daily.wind_speed_10m_max[j])+' '+compass(daily.wind_direction_10m_dominant[j])],['UV','UV',daily.uv_index_max[j]??'—'],['Sunset','Zachód',daily.sunset[j]?.slice(11,16)||'—']];
 content+='<div class="wx-top"><span class="wx-icon">'+code[0]+'</span><div><div class="wx-temp">'+fmtTemp(daily.temperature_2m_max[j])+' <small class="muted">/ '+fmtTemp(daily.temperature_2m_min[j])+'</small></div><strong>'+code[1]+'</strong></div></div><div class="wx-grid">'+vals.map(([en,pl,v])=>'<div><span>'+tr(en,pl)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div><div class="hours" aria-label="'+tr('Hourly forecast','Prognoza godzinowa')+'">'+hourly.time.map((x,k)=>x.startsWith(d.date)?'<div class="hour"><span>'+x.slice(11,16)+'</span><div class="icon">'+codeWx(hourly.weather_code[k])[0]+'</div><strong>'+fmtTemp(hourly.temperature_2m[k])+'</strong><span>💧 '+(hourly.precipitation_probability[k]??'—')+'%</span><div>'+wind(hourly.wind_speed_10m[k])+'</div><div>UV '+(hourly.uv_index?.[k]??'—')+'</div></div>':'').join('')+'</div><p class="small muted">'+tr('Open-Meteo · updated ','Open-Meteo · aktualizacja ')+esc(when(c.at))+(Date.now()-c.at>3600000?' · '+tr('Cached','Z pamięci'):'')+'</p>'+beachSection;
 }
 $('wx').innerHTML='<section class="card weather">'+content+'</section>';
 const hourStrip=$('wx').querySelector?.('.hours');if(hourStrip&&hourStrip.children.length>7)hourStrip.scrollLeft=hourStrip.children[7].offsetLeft-hourStrip.children[0].offsetLeft;
}
save();render();fetchWeather(dayIndex);if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
