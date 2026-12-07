import sys,os
here=os.path.dirname(os.path.abspath(__file__))
FILES=['data.js', 'mineure.js', 'extra.js', 'pharma.js', 'cours.js', 'si.js', 'keypoints.js', 'w6.js']
data='\n'.join(open(os.path.join(here,f)).read() for f in FILES)
page=open(os.path.join(here,'page.html')).read()
frag=page.replace('/*__DATA__*/',data)
open(os.path.join(here,'planning-s1.html'),'w').write(frag)
head_end=frag.index('</style>')+len('</style>')
standalone=('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
 '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
 '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)} body{margin:0} img{max-width:100%} [hidden]{display:none!important}</style>\n'
 + frag[:head_end] + '\n</head>\n<body>\n' + frag[head_end:] + '\n</body>\n</html>\n')
out=sys.argv[1]
os.makedirs(os.path.dirname(out),exist_ok=True)
open(out,'w').write(standalone)
print(len(frag), len(standalone))
