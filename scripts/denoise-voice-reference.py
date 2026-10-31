"""DNS64 worker, isolated from Demucs' incompatible Hydra dependencies.

Called by clean-voice-reference.py; input/output are local mono 16 kHz PCM arrays.
"""
import sys
from pathlib import Path

import numpy as np
import torch
from denoiser import pretrained

source, target = map(Path, sys.argv[1:])
if target.exists():
    raise SystemExit('Output already exists; choose a new candidate path.')
samples = np.load(source, allow_pickle=False)
if samples.ndim != 1 or not 160000 <= len(samples) <= 480000 or not np.isfinite(samples).all():
    raise SystemExit('Expected 10–30 seconds of finite mono 16 kHz PCM.')
model = pretrained.dns64().eval()
with torch.no_grad():
    speech = model(torch.from_numpy(samples.astype(np.float32))[None, None])[0, 0].numpy()
np.save(target, speech)
