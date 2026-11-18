"""Build a deterministic portable skill ZIP. Runtime/user data are never packaged."""
from pathlib import Path
import hashlib,json,zipfile

root=Path(__file__).resolve().parent.parent
version=json.loads((root/'assets/studio/package.json').read_text(encoding='utf-8'))['version']
excluded={'node_modules','workspaces','runtime','__pycache__','.git','dist'}
files=[]
for p in root.rglob('*'):
    if not p.is_file(): continue
    rel=p.relative_to(root)
    if any(part in excluded for part in rel.parts): continue
    if rel.as_posix().startswith('assets/studio/evidence/'): continue
    if p.name=='MANIFEST.json' or p.suffix=='.pyc': continue
    if p.suffix=='.sqlite' and rel.parent.as_posix()!='assets/templates':
        raise SystemExit('Unexpected database: '+str(rel))
    if p.name.endswith(('.sqlite-wal','.sqlite-shm','.sqlite-journal')):
        raise SystemExit('SQLite sidecar must not be distributed: '+str(rel))
    files.append(p)
files.sort(key=lambda p:p.relative_to(root).as_posix())
manifest={'package':'cop-visualizer-lite','version':version,'files':[
    {'path':p.relative_to(root).as_posix(),'bytes':p.stat().st_size,
     'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]}
mp=root/'MANIFEST.json';mp.write_bytes((json.dumps(manifest,indent=2)+'\n').encode('utf-8'))
dist=root/'dist';dist.mkdir(exist_ok=True)
target=dist/('cop-visualizer-lite-'+version+'.zip')
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
    for p in files+[mp]:
        info=zipfile.ZipInfo('cop-visualizer-lite/'+p.relative_to(root).as_posix(),date_time=(2026,11,18,0,0,0))
        info.compress_type=zipfile.ZIP_DEFLATED
        info.external_attr=0o100644<<16
        archive.writestr(info,p.read_bytes())
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    for row in manifest['files']:
        data=archive.read('cop-visualizer-lite/'+row['path'])
        assert len(data)==row['bytes'] and hashlib.sha256(data).hexdigest()==row['sha256']
checksum=hashlib.sha256(target.read_bytes()).hexdigest()
(target.with_suffix('.zip.sha256')).write_bytes((checksum+'  '+target.name+'\n').encode('utf-8'))
print(json.dumps({'archive':target.name,'files':len(files)+1,'bytes':target.stat().st_size,'sha256':checksum,'verified':True}))
