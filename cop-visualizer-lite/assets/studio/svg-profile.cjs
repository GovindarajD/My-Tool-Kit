// Reused passive qualifier from experiment 001, with bounded assembly sizes/long projected IDs.
// Bounded passive SVG reference profile. Script, stylesheet rules, animations,
// external resources and executable namespaces are rejected before insertion.
module.exports=function qualifySVG(input){
 if(typeof input.svg!=='string'||input.svg.length>(input.assembly?8388608:2097152))throw Error('SVG reference exceeds 2 MB');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120||/[\x00-\x1f/\\]/.test(input.name))throw Error('invalid SVG reference name');
 let text=input.svg.replace(/^\s*<\?xml[^?]*\?>/i,'');
 if(/<!DOCTYPE|<!ENTITY|<\?/i.test(text)||/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(text))throw Error('SVG reference rejects declarations/entities');
 const doc=new DOMParser().parseFromString(text,'image/svg+xml');
 if(doc.querySelector('parsererror')||doc.documentElement.localName!=='svg'||doc.documentElement.namespaceURI!=='http://www.w3.org/2000/svg')throw Error('invalid SVG XML/namespace');
 const tags=new Set(['svg','g','defs','marker','filter','feDropShadow','linearGradient','radialGradient','stop','clipPath','mask','symbol','use','rect','circle','ellipse','line','polyline','polygon','path','text','tspan','title','desc']);
 const attrs=new Set(['visibility','role','tabindex','aria-label','aria-labelledby','aria-describedby','text-decoration','xmlns','version','desc','id','viewBox','preserveAspectRatio','class','x','y','dx','dy','width','height','cx','cy','r','rx','ry','x1','y1','x2','y2','points','d','fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','fill-rule','clip-rule','opacity','fill-opacity','stroke-opacity','font-size','font-family','font-weight','text-anchor','dominant-baseline','letter-spacing','transform','filter','marker-start','marker-mid','marker-end','refX','refY','markerWidth','markerHeight','orient','stdDeviation','flood-color','flood-opacity','gradientUnits','gradientTransform','offset','stop-color','stop-opacity','clip-path','mask','href','style','xml:space','pointer-events']);
 const css=new Set(['text-decoration','fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','fill-rule','opacity','fill-opacity','stroke-opacity','font-size','font-family','font-weight','text-anchor','dominant-baseline','letter-spacing','filter','marker-start','marker-end','clip-path','mask','transform','display','visibility','pointer-events']);
 const ids=new Set(),qualified=[],refs=[];let count=0;
 function safeValue(v){if(v.length>131072||/[\\@<>]|(?:javascript|https?|data|file):|expression\s*\(/i.test(v))throw Error('unsupported SVG value or external resource');for(const m of v.matchAll(/url\s*\(([^)]*)\)/gi)){const r=m[1].trim().replace(/^['"]|['"]$/g,'');if(!/^#[a-zA-Z0-9_][\w.:-]{0,2047}$/.test(r))throw Error('unsupported SVG URL');refs.push(r.slice(1));}}
 for(const el of doc.querySelectorAll('*')){
  if(++count>12000||!tags.has(el.localName)||el.namespaceURI!=='http://www.w3.org/2000/svg'||el.prefix)throw Error('unsupported SVG element/namespace or 12000-element limit');
  for(const a of [...el.attributes]){const v=a.value;if(a.name==='data-board-item'){el.removeAttribute(a.name);continue;}if(a.name.startsWith('data-')){if(v.length>500)throw Error('SVG metadata too long');continue;}if(!attrs.has(a.name))throw Error('unsupported SVG attribute '+a.name);
   if(a.name==='xmlns'){if(el.localName!=='svg'||v!=='http://www.w3.org/2000/svg')throw Error('unsupported namespace');}
   else if(a.name==='role'||a.name.startsWith('aria-')){if(v.length>2048)throw Error('SVG accessibility text too long');}
   else if(a.name==='tabindex'){if(!['0','-1'].includes(v))throw Error('Unsupported SVG tab order');}
   else if(a.name==='id'){if(!/^[a-zA-Z0-9_][\w.:-]{0,2047}$/.test(v)||ids.has(v))throw Error('invalid/duplicate SVG reference ID');ids.add(v);if(!el.closest('defs'))qualified.push({id:v,label:el.textContent.trim().slice(0,80)||v,kind:'reference-element'});}
   else if(a.name==='href'){if(!/^#[a-zA-Z0-9_][\w.:-]{0,2047}$/.test(v))throw Error('unsupported SVG external link');refs.push(v.slice(1));}
   else if(a.name==='style'){safeValue(v);for(let i=0;i<el.style.length;i++)if(!css.has(el.style[i]))throw Error('Unsupported SVG style: '+el.style[i]+'. This reference was not imported.');}
   else safeValue(v);
  }
 }
 for(const ref of refs)if(!ids.has(ref))throw Error('missing SVG internal reference '+ref);
 let box=doc.documentElement.getAttribute('viewBox')?.trim().split(/[ ,]+/).map(Number);
 if(!box){const w=parseFloat(doc.documentElement.getAttribute('width')),h=parseFloat(doc.documentElement.getAttribute('height'));if(Number.isFinite(w)&&Number.isFinite(h))box=[0,0,w,h];}
 if(!box||box.length!==4||box.some(n=>!Number.isFinite(n)||Math.abs(n)>20000)||box[2]<1||box[3]<1)throw Error('SVG requires bounded viewBox or numeric dimensions');
 doc.documentElement.setAttribute('viewBox',box.join(' '));return {svg:new XMLSerializer().serializeToString(doc),qualified,viewBox:box.join(' ')};
};
