import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
VO=['bf_emma','bm_george','bf_isabella','af_heart']
def load():
    np.savez('/tmp/kok/voices.npz',**{v:np.fromfile(f'/tmp/kok/{v}.bin',dtype=np.float32).reshape(-1,1,256) for v in VO})
    return Kokoro('/tmp/kok/k.onnx','/tmp/kok/voices.npz')
