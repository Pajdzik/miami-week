/* Food suggestions from the linked community thread, with a key-free street map. */
const foodThread="https://www.reddit.com/r/miamibeach/comments/1wdzok0/best_walkable_food_spots_that_arent_tourist_traps/";
const cuisineLabels={
 all:["All","Wszystkie"],latin:["Cuban & Latin","Kubańska i latynoska"],quick:["Coffee & quick bites","Kawa i przekąski"],
 med:["Mediterranean","Śródziemnomorska"],italian:["Italian & pizza","Włoska i pizza"],sea:["Seafood & fine dining","Ryby i wykwintna kuchnia"],other:["Other","Inne"]
};
const foodView={filter:"all",query:"",selected:"cubaton",lat:25.7789,lon:-80.136,zoom:14};
let foodMapObserver=null;
function foodCategory(key){return tr(...cuisineLabels[key]);}
function visibleFoodSpots(){const query=foodView.query.toLocaleLowerCase().trim();return foodSpots.filter(s=>(foodView.filter==="all"||s.category===foodView.filter)&&(!query||[s.name,s.street,s.note.en,s.note.pl,...cuisineLabels[s.category]].join(" ").toLocaleLowerCase().includes(query)));}
function foodAddress(s){return s.name+", "+s.street+", Miami Beach, FL 33139";}
function foodDirections(s){const d=encodeURIComponent(foodAddress(s));return '<div class="maplinks">'+link('https://www.google.com/maps/dir/?api=1&destination='+d+'&travelmode=walking','Google Maps')+link('https://maps.apple.com/?daddr='+d+'&dirflg=w','Apple Maps')+'</div>';}
function foodDetails(s){if(!s)return '';return '<div class="food-map-detail-top"><span class="food-pin-number '+s.category+'">'+s.number+'</span><div><strong>'+esc(s.name)+'</strong><div class="small muted">'+esc(s.street)+' · '+esc(foodCategory(s.category))+(s.source==="guide"?' · '+tr('Guide pick','Propozycja przewodnika'):'')+'</div></div></div><p>'+esc(t(s.note))+'</p>'+foodDirections(s);}
function renderFoodMap(){
 if(foodMapObserver)foodMapObserver.disconnect();
 $('main').innerHTML='<section class="card food-map-card"><div class="heading-row"><h2>'+tr('Miami Beach food map','Mapa kulinarna Miami Beach')+'</h2></div><p class="muted small">'+tr('Cubatón + Reddit community recommendations. Street locations verified; holiday hours may differ.','Cubatón + polecenia z Reddita. Adresy sprawdzone; godziny w święta mogą się różnić.')+' '+link(foodThread,tr('Original thread','Oryginalny wątek'),'')+'</p><input type="search" id="foodMapSearch" class="food-map-search" aria-label="'+tr('Search food spots','Szukaj lokali')+'" placeholder="'+tr('Search places, dishes…','Szukaj lokali, potraw…')+'" value="'+esc(foodView.query)+'"><div class="food-map-filters" id="foodMapFilters"></div><div id="foodMapViewport" class="food-map-viewport" role="region" aria-label="'+tr('Interactive restaurant map','Interaktywna mapa restauracji')+'" tabindex="0"><div id="foodMapTiles" class="food-map-tiles"></div><div id="foodMapPins" class="food-map-pins"></div><div class="food-map-controls"><button type="button" aria-label="'+tr('Zoom in','Przybliż')+'" onclick="foodZoom(1)">+</button><button type="button" aria-label="'+tr('Zoom out','Oddal')+'" onclick="foodZoom(-1)">−</button><button type="button" aria-label="'+tr('Fit all','Pokaż wszystkie')+'" onclick="foodFit()">⌖</button></div><div class="food-map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></div></div><div id="foodMapDetail" class="food-map-detail" aria-live="polite"></div><div id="foodMapCount" class="small muted food-map-count"></div><div id="foodMapList" class="food-map-list"></div></section>';
 $('foodMapSearch').addEventListener("input",e=>{foodView.query=e.target.value;foodUpdateResults();});
 foodSetupGestures();foodUpdateResults();
 if(typeof ResizeObserver==="function"){foodMapObserver=new ResizeObserver(()=>{if($('foodMapViewport'))foodDrawMap();else foodMapObserver?.disconnect();});foodMapObserver.observe($('foodMapViewport'));}
}
function foodUpdateResults(){
 const items=visibleFoodSpots();
 if(!items.some(s=>s.id===foodView.selected))foodView.selected=items[0]?.id||null;
 $('foodMapFilters').innerHTML=Object.keys(cuisineLabels).map(c=>'<button type="button" class="food-filter '+(foodView.filter===c?'active':'')+'" aria-pressed="'+(foodView.filter===c)+'" onclick="foodFilter(\''+c+'\')">'+esc(foodCategory(c))+'</button>').join('');
 $('foodMapCount').textContent=tr(items.length+' places · tap a place to see it on the map',items.length+' lokali · wybierz lokal na mapie');
 foodRenderList(items);foodDrawMap();
}
function foodRenderList(items=visibleFoodSpots()){
 const selected=items.find(s=>s.id===foodView.selected);
 $('foodMapDetail').hidden=!selected;
 $('foodMapDetail').innerHTML=foodDetails(selected);
 $('foodMapList').innerHTML=items.length?items.map(s=>'<div class="food-map-row '+(s.id===foodView.selected?'selected':'')+'"><button type="button" class="food-map-row-button" aria-pressed="'+(s.id===foodView.selected)+'" onclick="foodSelect(\''+s.id+'\',true)"><span class="food-pin-number '+s.category+'">'+s.number+'</span><span class="food-map-row-copy"><strong>'+esc(s.name)+'</strong><span class="muted small">'+esc(s.street)+' · '+esc(foodCategory(s.category))+'</span><span class="small">'+esc(t(s.note))+'</span></span></button>'+foodDirections(s)+'</div>').join(''):'<p class="muted">'+tr('No matching places.','Brak pasujących lokali.')+'</p>';
}
function foodFilter(c){foodView.filter=c;foodUpdateResults();foodFit();}
function foodSelect(id,center=false){
 const s=foodSpots.find(s=>s.id===id);if(!s)return;
 foodView.selected=id;
 if(center){foodView.lat=s.lat;foodView.lon=s.lon;foodView.zoom=Math.max(foodView.zoom,16);}
 foodRenderList();foodDrawMap();
 if(center)$('foodMapViewport').scrollIntoView({block:"center",behavior:"smooth"});
}
function foodProject(lat,lon,z){
 const size=256*2**z,rad=Math.max(-85,Math.min(85,lat))*Math.PI/180;
 return {x:(lon+180)/360*size,y:(1-Math.asinh(Math.tan(rad))/Math.PI)/2*size};
}
function foodUnproject(x,y,z){
 const size=256*2**z;return {lon:x/size*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y/size)))*180/Math.PI};
}
function foodZoom(delta){foodView.zoom=Math.max(12,Math.min(19,foodView.zoom+delta));foodDrawMap();}
function foodFit(){
 const items=visibleFoodSpots(),vp=$('foodMapViewport');if(!items.length||!vp)return;
 const west=Math.min(...items.map(s=>s.lon)),east=Math.max(...items.map(s=>s.lon)),south=Math.min(...items.map(s=>s.lat)),north=Math.max(...items.map(s=>s.lat));
 foodView.lat=(south+north)/2;foodView.lon=(west+east)/2;
 for(let z=17;z>=12;z--){const a=foodProject(north,west,z),b=foodProject(south,east,z);if(b.x-a.x<vp.clientWidth-72&&b.y-a.y<vp.clientHeight-72){foodView.zoom=z;break;}}
 foodDrawMap();
}
function foodDrawMap(){
 const vp=$('foodMapViewport');if(!vp)return;
 const w=vp.clientWidth,h=vp.clientHeight,z=foodView.zoom,size=2**z;if(!w||!h)return;
 const c=foodProject(foodView.lat,foodView.lon,z),left=c.x-w/2,top=c.y-h/2,tiles=$('foodMapTiles'),keep=new Set();
 for(let x=Math.floor(left/256);x<=Math.floor((left+w)/256);x++)for(let y=Math.floor(top/256);y<=Math.floor((top+h)/256);y++){
   if(y<0||y>=size)continue;
   const key=z+'-'+x+'-'+y;keep.add(key);let img=tiles.querySelector('[data-tile="'+key+'"]');
   if(!img){img=document.createElement("img");img.alt="";img.draggable=false;img.dataset.tile=key;img.src='https://tile.openstreetmap.org/'+z+'/'+((x%size+size)%size)+'/'+y+'.png';img.addEventListener('error',()=>{img.style.visibility='hidden';});tiles.appendChild(img);}
   img.style.transform='translate('+Math.round(x*256-left)+'px,'+Math.round(y*256-top)+'px)';
 }
 [...tiles.children].forEach(img=>{if(!keep.has(img.dataset.tile))img.remove();});
 const nodes=visibleFoodSpots().map(s=>{const p=foodProject(s.lat,s.lon,z);return {...s,x:p.x-left,y:p.y-top};}).filter(p=>p.x>-20&&p.x<w+20&&p.y>-20&&p.y<h+20);
 const clusters=[];
 // Cluster nearby pins at overview zoom; individual pins appear as you zoom in.
 for(const p of nodes){let g=z<19&&clusters.find(c=>Math.hypot(c.x-p.x,c.y-p.y)<33);if(g){g.items.push(p);g.x=g.items.reduce((a,v)=>a+v.x,0)/g.items.length;g.y=g.items.reduce((a,v)=>a+v.y,0)/g.items.length;}else clusters.push({x:p.x,y:p.y,items:[p]});}
 $('foodMapPins').innerHTML=clusters.map(g=>{
   const active=g.items.some(s=>s.id===foodView.selected),single=g.items.length===1,s=g.items[0];
   return '<button type="button" class="food-map-pin '+(single?s.category:'cluster')+(active?' selected':'')+'" style="left:'+g.x+'px;top:'+g.y+'px" title="'+esc(single?s.name:g.items.map(s=>s.name).join(', '))+'" aria-label="'+esc(single?s.name:tr(g.items.length+' places; zoom in',g.items.length+' lokali; przybliż'))+'" onclick="'+(single?'foodSelect(\''+s.id+'\')':'foodCluster(\''+g.items.map(s=>s.id).join(',')+'\')')+'">'+(single?s.number:g.items.length)+'</button>';
 }).join('');
}
function foodCluster(ids){
 const items=ids.split(",").map(id=>foodSpots.find(s=>s.id===id)).filter(Boolean);
 foodView.lat=items.reduce((a,s)=>a+s.lat,0)/items.length;foodView.lon=items.reduce((a,s)=>a+s.lon,0)/items.length;foodZoom(2);
}
function foodSetupGestures(){
 const vp=$('foodMapViewport'),pointers=new Map();let gesture=null,queued=false;
 const invalidate=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;foodDrawMap();});}};
 const restart=()=>{const values=[...pointers.values()],c=foodProject(foodView.lat,foodView.lon,foodView.zoom);gesture=values.length?{x:values[0].x,y:values[0].y,c,z:foodView.zoom,pinch:values.length>1?Math.hypot(values[1].x-values[0].x,values[1].y-values[0].y):0}:null;};
 vp.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;vp.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});restart();});
 vp.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const values=[...pointers.values()];
   if(values.length>1&&gesture.pinch>0){const d=Math.hypot(values[1].x-values[0].x,values[1].y-values[0].y);foodView.zoom=Math.max(12,Math.min(19,gesture.z+Math.round(Math.log2(Math.max(1,d)/gesture.pinch))));}else{Object.assign(foodView,foodUnproject(gesture.c.x-(e.clientX-gesture.x),gesture.c.y-(e.clientY-gesture.y),gesture.z));}invalidate();
 });
 const end=e=>{pointers.delete(e.pointerId);restart();};
 vp.addEventListener('pointerup',end);vp.addEventListener('pointercancel',end);vp.addEventListener('lostpointercapture',end);
 vp.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();foodZoom(e.deltaY<0?1:-1);},{passive:false});
 vp.addEventListener('keydown',e=>{const c=foodProject(foodView.lat,foodView.lon,foodView.zoom),d={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(d){e.preventDefault();Object.assign(foodView,foodUnproject(c.x+d[0],c.y+d[1],foodView.zoom));foodDrawMap();}else if(e.key==='+'||e.key==='-'){e.preventDefault();foodZoom(e.key==='+'?1:-1);}});
}
