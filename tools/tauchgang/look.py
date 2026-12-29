import sys;sys.path.insert(0,'/home/user/dive/tools')
from extract import *
for f in ['m_fish','m_shark','m_octopus_customRig','ScatterAnemone','BarramundiFish','fish_greySnapper_vertColor']:
  g=G('/tmp/dl/bab/'+f+'.glb')
  print('##',f)
  for m in g.j['materials']: print('  mat',json.dumps(m)[:420])
  print('  tex',[t['source'] for t in g.j.get('textures',[])])
  for a in [None]+([0] if g.j.get('animations') else []):
    for p in g.parts(a): print('  ',a,p['name'],p['mat'],p['P'].min(0).round(2),p['P'].max(0).round(2),len(p['I'])//3)
