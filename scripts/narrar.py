"""Genera el audio narrado de la presentación a partir de src/narracion.md (voz local con Piper).

Salida:
  public/audio/NN-id.mp3        un archivo por diapositiva (la app lo reproduce)
  src/data/narracion.json       texto por frase con su instante de inicio (transcripción sincronizada)
  ../narracion_completa.mp3     todo el guion en un solo archivo, para estudiar fuera de la app

Uso (desde presentacion_react/):  npm run narrar            solo regenera las diapositivas cuyo texto cambió
                                  npm run narrar -- --todo  regenera todo
                                  npm run narrar -- --voz es_MX-ald-medium --velocidad 0.95
Requiere el entorno ~/.local/share/pres-tts (venv con piper-tts y voces en voices/).
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TTS_HOME = Path.home() / '.local/share/pres-tts'
SRC = ROOT / 'src/narracion.md'
OUT_JSON = ROOT / 'src/data/narracion.json'
OUT_DIR = ROOT / 'public/audio'
FULL = ROOT.parent / 'narracion_completa.mp3'
INDEX = ROOT / 'src/slides/index.jsx'

PAUSE_START, PAUSE_SENT, PAUSE_PARA, PAUSE_END = 0.25, 0.38, 0.75, 0.6

# Pronunciación: se aplica solo al texto que se envía a la voz; la transcripción conserva la grafía original.
LEXICON = [
    (r'ARK4\(3\)6L(\[2\]SA)?', 'a erre ka cuatro tres seis ele'),
    (r'ARS\(2,\s?2,\s?2\)', 'a erre ese dos dos dos'),
    (r'ARS\(4,\s?4,\s?3\)', 'a erre ese cuatro cuatro tres'),
    (r'\bETDRK4\b', 'e te de erre ka cuatro'),
    (r'\bIFRK4\b', 'i efe erre ka cuatro'),
    (r'\bSSP-RK3\b', 'ese ese pe erre ka tres'),
    (r'\bCN/RK3\b', 'Crank-Nicolson erre ka tres'),
    (r'\bCN/AB2\b', 'Crank-Nicolson a be dos'),
    (r'\bSBDF([234])\b', lambda m: 'ese be de efe ' + 'dos tres cuatro'.split()[int(m[1]) - 2]),
    (r'\bBDF([234])\b', lambda m: 'be de efe ' + 'dos tres cuatro'.split()[int(m[1]) - 2]),
    (r'\bBDF\b', 'be de efe'),
    (r'\bAB([23])\b', lambda m: 'a be ' + ('dos' if m[1] == '2' else 'tres')),
    (r'\bRK([34])\b', lambda m: 'erre ka ' + ('tres' if m[1] == '3' else 'cuatro')),
    (r'\bIMEX-RK\b', 'ímex erre ka'),
    (r'\bIMEX\b', 'ímex'),
    (r'\bCN\b', 'Crank-Nicolson'),
    (r'\bSDC\b', 'ese de ce'),
    (r'\bLGL\b', 'ele ge ele'),
    (r'\bCGL\b', 'ce ge ele'),
    (r'\bLU\b', 'ele u'),
    (r'\bEDOs?\b', lambda m: 'e de o' + ('s' if m[0].endswith('s') else '')),
    (r'\bEDPs?\b', lambda m: 'e de pe' + ('s' if m[0].endswith('s') else '')),
    (r'\bDF\b', 'de efe'),
    (r'\bEF\b', 'e efe'),
    (r'\bKdV\b', 'ka de ve'),
    (r'\bGauss-2\b', 'Gauss dos'),
    (r'\bRadau-5\b', 'Radau cinco'),
    (r'Korteweg-de Vries', 'Kórteveg de Fris'),
    (r'\bFourier\b', 'Furié'),
    (r'\bChebyshev\b', 'Chébishef'),
    (r'Allen-Cahn', 'Álen Kan'),
    (r'\bPython\b', 'Páiton'),
    (r'Δt', 'delta t'),
    # en español "2.785" se lee como miles: decimales de tres cifras, dígito a dígito
    (r'\b(\d+)\.(\d{3})\b', lambda m: m[1] + ' punto ' + ' '.join('cero uno dos tres cuatro cinco seis siete ocho nueve'.split()[int(d)] for d in m[2])),
]


def speakable(text):
    for pat, rep in LEXICON:
        text = re.sub(pat, rep, text)
    return text


def slide_ids():
    src = INDEX.read_text(encoding='utf8')
    return [m[1] for m in re.finditer(r"S\('([^']+)',", src)]


def parse(md):
    secs, cur = {}, None
    for line in md.splitlines():
        h = re.match(r'^##\s+(\S+)\s*$', line)
        if h:
            cur = h[1]
            secs[cur] = []
        elif cur and not line.startswith('#'):
            secs[cur].append(line)
    out = {}
    for k, lines in secs.items():
        paras = [re.sub(r'\s+', ' ', p).strip() for p in '\n'.join(lines).split('\n\n')]
        out[k] = [split_sentences(p) for p in paras if p]
    return out


def split_sentences(p):
    parts = re.split(r'(?<=[.!?…])\s+(?=[¿¡"“A-ZÁÉÍÓÚÑ0-9])', p)
    return [s.strip() for s in parts if s.strip()]


def silence(sec, rate):
    return b'\x00\x00' * int(sec * rate)


def synth(voice, cfg, text):
    return b''.join(c.audio_int16_bytes for c in voice.synthesize(speakable(text), syn_config=cfg))


def to_mp3(pcm, rate, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name, '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '48k', str(path)], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voz', default='es_MX-claude-high')
    ap.add_argument('--velocidad', type=float, default=1.0, help='>1 más rápido, <1 más lento')
    ap.add_argument('--todo', action='store_true', help='regenera aunque el texto no haya cambiado')
    ap.add_argument('--solo', nargs='*', help='ids de diapositiva a regenerar')
    ap.add_argument('--sin-completo', action='store_true', help='no rearmar ../narracion_completa.mp3')
    a = ap.parse_args()

    from piper import PiperVoice, SynthesisConfig
    model = TTS_HOME / 'voices' / f'{a.voz}.onnx'
    if not model.exists():
        sys.exit(f'No existe la voz {model}')
    voice = PiperVoice.load(str(model))
    rate = voice.config.sample_rate
    cfg = SynthesisConfig(length_scale=1 / a.velocidad)

    ids = slide_ids()
    secs = parse(SRC.read_text(encoding='utf8'))
    missing = [i for i in ids if i not in secs]
    if missing:
        sys.exit(f'Faltan secciones en narracion.md: {missing}')
    old = json.loads(OUT_JSON.read_text(encoding='utf8')) if OUT_JSON.exists() else {}
    out = {}
    for n, sid in enumerate(ids, 1):
        paras = secs[sid]
        fname = f'audio/{n:02d}-{sid}.mp3'
        key = hashlib.sha1(json.dumps([a.voz, a.velocidad, PAUSE_SENT, PAUSE_PARA, [[speakable(s) for s in p] for p in paras]]).encode()).hexdigest()[:12]
        prev = old.get(sid)
        redo = a.todo or (a.solo and sid in a.solo) or not prev or prev.get('hash') != key or prev.get('file') != fname or not (ROOT / 'public' / fname).exists()
        if a.solo and sid not in a.solo and prev:
            redo = False
        if not redo:
            out[sid] = prev
            continue
        pcm = bytearray(silence(PAUSE_START, rate))
        tparas = []
        for pi, p in enumerate(paras):
            tp = []
            for si, s in enumerate(p):
                tp.append({'t': round(len(pcm) / 2 / rate, 3), 'text': s})
                pcm += synth(voice, cfg, s)
                pcm += silence(PAUSE_SENT if si < len(p) - 1 else (PAUSE_PARA if pi < len(paras) - 1 else PAUSE_END), rate)
            tparas.append(tp)
        to_mp3(bytes(pcm), rate, ROOT / 'public' / fname)
        dur = round(len(pcm) / 2 / rate, 2)
        out[sid] = {'file': fname, 'dur': dur, 'hash': key, 'paras': tparas}
        print(f'{n:2d}/{len(ids)} {sid:10s} {dur:6.1f} s  {sum(len(s["text"].split()) for p in tparas for s in p)} palabras', flush=True)

    keep = {Path(v['file']).name for v in out.values()}
    for f in OUT_DIR.glob('*.mp3'):
        if f.name not in keep:
            f.unlink()
    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    total = sum(v['dur'] for v in out.values())
    print(f'Total: {total / 60:.1f} min en {len(out)} diapositivas → {OUT_JSON.relative_to(ROOT)}')

    if not a.sin_completo:
        with tempfile.NamedTemporaryFile('w', suffix='.txt') as lst:
            for sid in ids:
                lst.write(f"file '{ROOT / 'public' / out[sid]['file']}'\n")
            lst.flush()
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst.name, '-c', 'copy', str(FULL)], check=True)
        print(f'Audio completo: {FULL}')


if __name__ == '__main__':
    main()
