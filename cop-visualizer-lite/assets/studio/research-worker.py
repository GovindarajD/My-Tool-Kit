"""One headed g-query call; no credentials/profile bytes leave this process."""
import contextlib, json, sys
from pathlib import Path

def main():
    request=json.loads(sys.stdin.read())
    question=request.get('question','')
    if not isinstance(question,str) or not 1<=len(question)<=1200:
        raise ValueError('question length')
    cancel=Path(request['cancelFile'])
    if cancel.exists():
        print(json.dumps({'status':'cancelled'})); return
    try:
        from g_query import GQueryClient
        with contextlib.redirect_stdout(sys.stderr):
            with GQueryClient(headless=False,timeout=20.0,interactive_wait_seconds=5.0) as client:
                result=client.query(question).to_dict()
        if cancel.exists():
            print(json.dumps({'status':'cancelled'})); return
        answer=result.get('answer_markdown') or result.get('answer_text') or ''
        sources=[{'title':s.get('title','')[:200],'url':s.get('url','')[:2048]} for s in result.get('sources',[])[:20]]
        partial=len(answer.strip())<500 or len(sources)<2
        print(json.dumps({'status':'partial' if partial else 'needs-review','answer':answer[:24000],'citations':sources,'limitations':'Automated extraction; source coverage needs agent review.'+(' Short answer or fewer than two sources.' if partial else ''),'metadata':{'provider':'g-query','fetched_at':result.get('fetched_at'),'extraction_method':result.get('extraction_method'),'ai_mode_triggered':result.get('ai_mode_triggered'),'answer_chars':len(answer),'truncated':len(answer)>24000}},ensure_ascii=False))
    except Exception as exc:
        name=type(exc).__name__
        status='needs-human' if any(k in name.lower() for k in ['signin','captcha','profile','aimodeunavailable']) else 'failed'
        print(json.dumps({'status':status,'answer':'','citations':[],'limitations':name+': '+str(exc)[:300],'metadata':{'provider':'g-query','error_type':name}}))

if __name__=='__main__':
    main()
