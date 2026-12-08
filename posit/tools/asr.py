"""Transcribe narration.mp3 with word timestamps -> asr_words.json (used by align.py)."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

HERE = Path(__file__).resolve().parent
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(HERE.parent / 'narration.mp3'), '-f', 's16le', '-ac', '1',
                      '-ar', '16000', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else 'small', device='cpu', compute_type='int8')
segs, info = model.transcribe(audio, language='zh', word_timestamps=True,
                              vad_filter=False, beam_size=5,
                              initial_prompt='明数科技，Posit，Workbench，Connect，Package Manager，因子，回测，POC，OMS，EMS，等保 2.0。')
words = []
for s in segs:
    for w in s.words:
        words.append({'w': w.word, 's': round(w.start, 3), 'e': round(w.end, 3)})
    print(f'{s.start:7.2f}-{s.end:7.2f} {s.text}', flush=True)
(HERE / 'asr_words.json').write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
