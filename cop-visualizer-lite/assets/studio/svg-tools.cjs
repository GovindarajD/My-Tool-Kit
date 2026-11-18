// All functions execute in an isolated browser DOM utility, never in the model.
exports.context=function({svg,elementID}){
 const d=new DOMParser().parseFromString(svg,'image/svg+xml'),root=d.documentElement,target=elementID?d.getElementById(elementID):root;
 if(!target)throw Error('Selected SVG element no longer exists');
 const out=document.implementation.createDocument('http://www.w3.org/2000/svg','svg'),r=out.documentElement;r.setAttribute('viewBox',root.getAttribute('viewBox'));
 for(const defs of root.querySelectorAll('defs'))if(!defs.parentElement.closest('defs'))r.append(out.importNode(defs,true));
 r.append(out.importNode(target,true));const xml=elementID?new XMLSerializer().serializeToString(out):svg;
 return {svg:xml.length<=64000?xml:null,complete:xml.length<=64000,bytes:xml.length,title:root.querySelector('title')?.textContent||'SVG',elementTag:target.localName};
};
exports.edit=function({svg,elementID,operations}){
 const d=new DOMParser().parseFromString(svg,'image/svg+xml'),root=d.documentElement,scope=elementID?d.getElementById(elementID):root;
 if(!scope)throw Error('Target no longer exists');const summary=[];
 for(const op of operations){if(!op||typeof op.elementID!=='string')throw Error('Exact SVG element ID required');const el=d.getElementById(op.elementID);if(!el||!(el===scope||scope.contains(el)))throw Error('Proposed edit is outside the selected SVG scope');
  if(op.op==='setText'){if(!['text','tspan'].includes(el.localName)||el.childElementCount||typeof op.text!=='string'||op.text.length>500||Object.keys(op).some(k=>!['op','elementID','text'].includes(k)))throw Error('Text edits require a leaf SVG text/tspan and at most 500 characters');summary.push({elementID:el.id,before:el.textContent,after:op.text});el.textContent=op.text;
  }else if(op.op==='setAttributes'){const attrs=op.attributes;if(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||!Object.keys(attrs).length||Object.keys(op).some(k=>!['op','elementID','attributes'].includes(k)))throw Error('Attributes required');for(const [key,v] of Object.entries(attrs)){if(!['fill','stroke','stroke-width','opacity','font-size','font-weight','rx','ry'].includes(key)||typeof v!=='string'||v.length>100)throw Error('Unsupported styling attribute');if(['fill','stroke'].includes(key)&&!(/^(#[a-f0-9]{3,8}|[a-z]{1,20}|rgb\([\d.,% ]+\))$/i.test(v)))throw Error('Use a literal color, not a URL or expression');if(['stroke-width','font-size','rx','ry','opacity'].includes(key)&&(!Number.isFinite(+v)||+v<0||+v>(key==='opacity'?1:500)))throw Error('Style value outside bounds');if(key==='font-weight'&&!/^(normal|bold|[1-9]00)$/.test(v))throw Error('Invalid font weight');summary.push({elementID:el.id,attribute:key,before:el.getAttribute(key),after:v});el.setAttribute(key,v);}
  }else throw Error('This slice supports SVG text and style edits only');
 }
 return {svg:new XMLSerializer().serializeToString(d),summary};
};
exports.materialize=function({assembly,documentID,revision,sha256,svg}){
 const d=new DOMParser().parseFromString(assembly,'image/svg+xml');let count=0;
 for(const g of d.querySelectorAll('[data-vs-document]')){if(g.getAttribute('data-vs-document')!==documentID)continue;
  const old=[...g.children].find(e=>e.localName==='svg');if(!old)throw Error('Assembly instance has no SVG payload');const source=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement,instance=g.getAttribute('data-vs-instance'),map=new Map();
  const scoped=id=>instance+'__'+Array.from(id,c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');for(const el of [source,...source.querySelectorAll('[id]')])if(el.id)map.set(el.id,scoped(el.id));
  for(const el of [source,...source.querySelectorAll('*')]){el.removeAttribute('data-board-item');if(el.id)el.id=map.get(el.id);for(const attr of [...el.attributes]){let v=attr.value.replace(/url\(\s*['"]?#([^)'"\s]+)['"]?\s*\)/g,(_,id)=>`url(#${map.get(id)||id})`);if(attr.name==='href'&&v.startsWith('#'))v='#'+(map.get(v.slice(1))||v.slice(1));if(v!==attr.value)el.setAttribute(attr.name,v);}}
  for(const k of ['x','y','width','height'])if(old.hasAttribute(k))source.setAttribute(k,old.getAttribute(k));g.replaceChild(d.importNode(source,true),old);g.setAttribute('data-vs-revision',revision);g.setAttribute('data-vs-source-sha256',sha256);count++;
 }
 return {svg:new XMLSerializer().serializeToString(d),instances:count};
};
exports.normalize=function({svg,title}){const d=new DOMParser().parseFromString(svg,'image/svg+xml'),r=d.documentElement,used=new Set([...d.querySelectorAll('[id]')].map(e=>e.id));let n=0;for(const el of d.querySelectorAll('*')){for(const key of ['data-vs-document','data-vs-instance','data-vs-revision','data-vs-source-sha256'])el.removeAttribute(key);if(!el.id){let value;do{value='element-'+(++n);}while(used.has(value));el.id=value;used.add(value);}}if(![...r.children].some(e=>e.localName==='title')){const t=d.createElementNS(r.namespaceURI,'title');t.textContent=title;r.insertBefore(t,r.firstChild);}return new XMLSerializer().serializeToString(d);};
exports.assemblyPins=function(svg){const d=new DOMParser().parseFromString(svg,'image/svg+xml');return [...d.querySelectorAll('[data-vs-document]')].map(g=>({documentID:g.getAttribute('data-vs-document'),revision:Number(g.getAttribute('data-vs-revision')),hash:g.getAttribute('data-vs-source-sha256'),instance:g.getAttribute('data-vs-instance')}));};
exports.rename=function({svg,elementID,text}){
 const match=text.match(/\b(?:to|into|with)\s*["“]([^"”\r\n]{1,500})["”]\s*[.!]?\s*$/i);
 if(!match||!(/\b(?:wording|label|text|name)\b/i.test(text)||/^\s*(?:please\s+)?rename\b/i.test(text)))return null;
 if(!/^\s*(?:please\s+)?(?:rename|change|update|replace)\b/i.test(text))return null;
 const d=new DOMParser().parseFromString(svg,'image/svg+xml'),scope=elementID?d.getElementById(elementID):d.documentElement;if(!scope)throw Error('Selected element no longer exists');
 let leaves=[scope,...scope.querySelectorAll('text,tspan')].filter(e=>['text','tspan'].includes(e.localName)&&!e.childElementCount&&!e.closest('defs')&&e.textContent.trim());
 const prefix=text.slice(0,match.index).toLowerCase(),named=leaves.filter(e=>prefix.includes(e.textContent.trim().toLowerCase()));if(named.length===1)leaves=named;
 if(leaves.length!==1)return {ambiguous:true};
 return {operations:[{op:'setText',elementID:leaves[0].id,text:match[1]}],before:leaves[0].textContent,after:match[1]};
};
exports.insert=function({assembly,documentID,sha256,svg,instance}){
 const d=new DOMParser().parseFromString(assembly,'image/svg+xml'),r=d.documentElement,source=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement,NS=r.namespaceURI,index=r.querySelectorAll('[data-vs-instance]').length;
 const b=source.getAttribute('viewBox').split(/[ ,]+/).map(Number),scale=Math.min(720/b[2],400/b[3],1),w=Math.max(100,b[2]*scale),h=Math.max(80,b[3]*scale),x=40+(index%3)*820,y=40+Math.floor(index/3)*520;
 const map=new Map(),scoped=id=>instance+'__'+Array.from(id,c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');for(const el of [source,...source.querySelectorAll('[id]')])if(el.id)map.set(el.id,scoped(el.id));
 for(const el of [source,...source.querySelectorAll('*')]){if(el.id)el.id=map.get(el.id);for(const attr of [...el.attributes]){let v=attr.value.replace(/url\(\s*['"]?#([^)'"\s]+)['"]?\s*\)/g,(_,id)=>`url(#${map.get(id)||id})`);if(attr.name==='href'&&v.startsWith('#'))v='#'+(map.get(v.slice(1))||v.slice(1));if(v!==attr.value)el.setAttribute(attr.name,v);}}
 const g=d.createElementNS(NS,'g');for(const [key,val] of Object.entries({id:instance,'data-vs-instance':instance,'data-vs-document':documentID,'data-vs-revision':'1','data-vs-source-sha256':sha256,transform:`translate(${x} ${y})`}))g.setAttribute(key,val);
 const frame=d.createElementNS(NS,'rect');for(const [key,val] of Object.entries({width:w,height:h+28,rx:8,fill:'#fff',stroke:'#b9cbd8'}))frame.setAttribute(key,val);g.append(frame);const label=d.createElementNS(NS,'text');for(const [key,val] of Object.entries({x:12,y:19,'font-family':'Segoe UI','font-size':12,fill:'#344c63'}))label.setAttribute(key,val);label.textContent=source.querySelector('title')?.textContent||'SVG';g.append(label);for(const [key,val] of Object.entries({x:0,y:28,width:w,height:h}))source.setAttribute(key,val);g.append(d.importNode(source,true));r.append(g);const old=r.getAttribute('viewBox').split(/[ ,]+/).map(Number),right=Math.max(old[0]+old[2],x+w+40),bottom=Math.max(old[1]+old[3],y+h+68);r.setAttribute('viewBox',`${old[0]} ${old[1]} ${right-old[0]} ${bottom-old[1]}`);return new XMLSerializer().serializeToString(d);
};
