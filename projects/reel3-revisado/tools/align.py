"""Alinha o texto do roteiro ao áudio: usa as pausas detectadas (silencedetect) como limites de frase e distribui
as palavras por peso de sílabas, ajustando cada borda ao mínimo de energia mais próximo. Gera assets/words.js."""
import numpy as np, json, re, sys, subprocess, argparse
from pathlib import Path
R=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description='Heuristic phrase/word timing; review the results against the narration.')
parser.add_argument('--out', type=Path, default=R/'assets', help='Output directory; use build/alignment-check to review before replacing assets.')
args=parser.parse_args()
raw_path=R/'assets/env.raw'
if not raw_path.exists():
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(R/'assets/narration.mp3'),'-ac','1','-ar','16000','-f','f32le',str(raw_path)],check=True)

raw=np.fromfile(raw_path,dtype='<f4'); hop=160; n=len(raw)//hop
rms=np.sqrt((raw[:n*hop].reshape(n,hop)**2).mean(1)); db=20*np.log10(rms+1e-9)
voiced=np.where(db>-38)[0]; start=voiced[0]/100; end=(voiced[-1]+1)/100
print('fala de',start,'a',end,file=sys.stderr)
S=[
(start,1.889,"Seu anúncio pode estar funcionando"),
(2.191,4.751,"e mesmo assim ajudando seu concorrente a vender"),
(5.201,5.844,"Pensa comigo"),
(6.049,9.602,"Uma pessoa vê seu anúncio, se interessa e entra no seu perfil"),
(9.887,12.404,"Só que pra entender melhor o que você vende"),
(12.498,14.479,"ela precisa ficar procurando informação"),
(14.803,17.758,"Abre os destaques olha algumas publicações"),
(17.985,19.653,"e ainda fica com dúvidas"),
(19.934,24.044,"Aí ela sai e aparece outro negócio anunciando praticamente a mesma coisa"),
(24.281,25.666,"Só que dessa vez é diferente"),
(25.837,29.352,"Ela encontra tudo bem estruturado vê avaliações de outros clientes"),
(29.474,32.214,"entende como funciona e tem um direcionamento claro"),
(32.481,33.190,"Agora pensa"),
(33.402,35.792,"qual dessas duas empresas passou mais confiança?"),
(36.056,38.551,"Às vezes o cliente até gostou do que você oferece"),
(38.705,41.233,"mas a outra empresa conseguiu passar mais segurança"),
(41.451,44.947,"E o problema nem sempre está no seu anúncio no produto ou no preço"),
(45.133,48.885,"Pode estar na forma como seu negócio se apresenta pra quem ainda não te conhece"),
(49.117,51.022,"Porque atrair cliente é uma parte"),
(51.254,52.908,"Fazer ele comprar é outra"),
(53.181,55.594,"As maiores datas de vendas do ano estão chegando"),
(55.803,57.073,"Seu negócio está preparado?"),
(57.264,60.772,"Estruture sua presença digital agora e chegue à Black Friday"),
(60.863,end,"ao Natal e ao Ano Novo pronto para transformar interesse em vendas"),
]
OV={'black':1,'friday':2,'natal':2,'ao':.8,'às':1,'à':.6,'vê':1,'aí':1.5,'só':1,'ela':1.6,'seu':1,'sua':1.2,'30':2,'reels':1.2,'stories':2,'landing':2,'page':1,'google':2,'posts':1,'instagram':3,'marketing':3,'tá':1,'pra':1,'mês':1,'não':1,'e':.6,'a':.6,'o':.6,'um':.8,'de':.8,'que':.9,'do':.8,'no':.8,'na':.8,'em':.8,'os':.8,'é':.8}
def syl(w):
    k=re.sub(r'[^\wáéíóúâêôãõàü]','',w.lower())
    if k in OV: return OV[k]
    g=re.findall(r'[aeiouáéíóúâêôãõàü]+',k); return max(1,len(g))+(.2 if len(k)>7 else 0)
out=[]
for a,b,t in S:
    ws=t.split(); wt=np.array([syl(w)+.35 for w in ws]); wt/=wt.sum()
    # pausa de vírgula: pequeno vazio depois de palavras com vírgula não é modelado; o snap de energia corrige
    e=a+np.concatenate([[0],np.cumsum(wt)])*(b-a)
    for i in range(1,len(ws)):
        c=int(e[i]*100); lo,hi=max(c-10,0),min(c+10,n-1); e[i]=(lo+int(np.argmin(db[lo:hi+1])))/100
    # Snapping must not collapse adjacent words onto the same boundary.
    for i in range(1,len(ws)):
        e[i]=np.clip(e[i], e[i-1]+.04, b-(len(ws)-i)*.04)
    for i,w in enumerate(ws):
        out.append({"w":re.sub(r'[,.:]$','',w),"s":round(float(e[i]),3),"e":round(float(e[i+1]),3)})
# Keep the acoustic boundaries monotonic; do not extend short words into the next one.
for item in json.loads((R/'assets/caption-breaks.json').read_text()):
    idx=item['index']
    if idx>=len(out) or out[idx]['w']!=item['word']:
        raise ValueError('Caption boundary no longer matches transcript; review it before export')
    out[idx]['breakBefore']=True
args.out.mkdir(parents=True,exist_ok=True)
(args.out/'words.json').write_text(json.dumps(out,ensure_ascii=False))
(args.out/'words.js').write_text('window.WORDS='+json.dumps(out,ensure_ascii=False)+';\n')
print(len(out),'palavras; tempos estimados, não alinhamento fonético verificado')
