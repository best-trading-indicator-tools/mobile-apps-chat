"""Local vocals-only cleanup for short cloning references; no provider/API calls."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np
import torch
from scipy.signal import resample_poly
from demucs.pretrained import get_model
from demucs.apply import apply_model

parser = argparse.ArgumentParser()
parser.add_argument('--input', required=True)
parser.add_argument('--output', required=True)
parser.add_argument('--speech-denoise', action='store_true', help='Apply DNS64 after vocal separation for residual background noise.')
args = parser.parse_args()
source, target = Path(args.input), Path(args.output)
if target.exists():
    raise SystemExit('Output already exists; choose a new candidate path.')
with wave.open(str(source)) as wav:
    if wav.getnchannels() != 1 or wav.getsampwidth() != 2:
        raise SystemExit('Input must be mono 16-bit PCM WAV.')
    rate = wav.getframerate()
    samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').astype(np.float32) / 32768
if not 10 <= len(samples) / rate <= 30:
    raise SystemExit('Select a 10–30 second excerpt first.')
model = get_model('htdemucs').eval()
device = 'mps' if torch.backends.mps.is_available() else 'cpu'
model.to(device)
audio = resample_poly(samples, model.samplerate, rate)
mix = torch.from_numpy(np.stack([audio, audio]))
mean, std = mix.mean(), mix.std()
if std < 0.0001:
    raise SystemExit('Reference is silent.')
with torch.no_grad():
    stems = apply_model(model, ((mix - mean) / std)[None], device=device, shifts=0, split=True, overlap=0.25)[0]
    vocals = (stems[model.sources.index('vocals')].cpu() * std + mean).mean(0).numpy()
vocals = resample_poly(vocals, 16000, model.samplerate)
if args.speech_denoise:
    # Demucs and DNS64 require incompatible Hydra/OmegaConf versions.
    # Keep their dependency environments separate, with only PCM exchanged.
    with tempfile.TemporaryDirectory(prefix='sauce-dns64-') as temp:
        raw, cleaned = Path(temp) / 'input.npy', Path(temp) / 'output.npy'
        np.save(raw, vocals)
        subprocess.run(['uv', 'run', '--python', '3.11', '--with', 'denoiser==0.1.5',
                        'python', str(Path(__file__).with_name('denoise-voice-reference.py')),
                        str(raw), str(cleaned)], check=True, timeout=180)
        vocals = np.load(cleaned, allow_pickle=False)
if not np.isfinite(vocals).all() or np.sqrt(np.mean(vocals ** 2)) < 0.0001:
    raise SystemExit('Cleanup produced unusable audio; choose a different source.')
peak = float(np.max(np.abs(vocals)))
if peak > 0.95:
    vocals *= 0.95 / peak
# Avoid boundary clicks without removing speech or interior pauses.
fade = min(80, len(vocals) // 2)
vocals[:fade] *= np.linspace(0, 1, fade)
vocals[-fade:] *= np.linspace(1, 0, fade)
target.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(target), 'wb') as wav:
    wav.setnchannels(1)
    wav.setsampwidth(2)
    wav.setframerate(16000)
    wav.writeframes((vocals * 32767).astype('<i2').tobytes())
record = {
    'method': 'htdemucs vocals stem, 16 kHz mono PCM',
    'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
    'outputSha256': hashlib.sha256(target.read_bytes()).hexdigest(),
    'duration': len(vocals) / 16000,
    'speechDenoiser': 'dns64' if args.speech_denoise else None,
    'review': 'Candidate only. Check identity, complete words, transcript, residual music/other voices and separation artifacts. Then test generated speech. Do not publish an unsuitable reference.',
}
target.with_suffix('.processing.json').write_text(json.dumps(record, indent=2))
print(json.dumps(record, indent=2))
