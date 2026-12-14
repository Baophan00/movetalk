# python render.py MODEL VOICES DEST. Requires kokoro-onnx, ffmpeg and the Kokoro v1.0 model.
import sys,json,subprocess,os
from pathlib import Path
import onnxruntime as ort,numpy as np
from kokoro_onnx import Kokoro
from concurrent.futures import ThreadPoolExecutor
opt=ort.SessionOptions()
opt.intra_op_num_threads=1
opt.inter_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession(sys.argv[1],sess_options=opt,providers=['CPUExecutionProvider']),sys.argv[2])
lines=json.loads(Path('clips.json').read_text())
dest=Path(sys.argv[3]);dest.mkdir(exist_ok=True,parents=True)
def generate(item):
 t,name,voice,gender=item
 p=dest/(gender+name+'.mp3')
 if p.exists() and p.stat().st_size>1000:return
 text=t.replace('Da Nang','Dah Nahng').replace('Linh','Lynn').replace('Mai.', 'My.').replace('Anh.', 'Ann.')
 if text=='live':text='lɪv'
 wav,sr=k.create(text,voice,speed=.96,lang='en-us',is_phonemes=t=='live',trim=False)
 assert np.isfinite(wav).all() and abs(wav).max()>.025,t
 wav=wav*(.88/abs(wav).max())
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-threads','1','-b:a','64k',str(p)],input=wav.astype('float32').tobytes(),check=True)
 print(p.name,round(len(wav)/sr,2),flush=True)
with ThreadPoolExecutor(4) as pool:list(pool.map(generate,[(t,n,v,g) for t,n in lines.items() for v,g in [('af_heart','f'),('am_michael','m')]]))
