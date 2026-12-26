"""Run from project root with Node.js, ffmpeg and espeakng-loader 0.2.4 installed."""
import base64
import ctypes as c
import json
from pathlib import Path
import subprocess

import espeakng_loader as ng

lib = ng.load_library()
hz = lib.espeak_Initialize(2, 0, ng.get_data_path().encode(), 0)
assert hz > 0 and lib.espeak_SetVoiceByName(b'it') == 0
lib.espeak_SetParameter(1, 145, 0)
samples = bytearray()


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def record(ptr, size, _events):
    if ptr and size > 0:
        samples.extend(c.string_at(ptr, size * 2))
    return 0


lib.espeak_SetSynthCallback(record)
# Isolated spellings can have a different sound in context (e.g. zio, doc, se).
sounds = {
    'za': "ts'a", 'zio': "tsj'o", 'ze': "ts'e", 'doc': "d'ot",
    'cia': "tS'a", 'gia': "dZ'a", 'chia': "kj'a", 'gliet': "l^'et",
    'se': "z'E", 'rio': "R'jo", 'duo': "dw'O", 'ro': "R'o",
    'gres': "gR'Es", 'tre': "tR'E", 'no': "n'o", 'so': "s'o",
    'o': "'o", 'ren': "R'En", 'scen': "S'en", 'fer': "f'eR", 're': "R'e",
    'ri': "R'i", 'tar': "t'aR", 'ra': "R'a", 'in': "'in", 'ac': "'ak",
    'piz': "p'its", 'piaz': "pj'ats", 'not': "n'Ot"
}


def encode(text):
    samples.clear()
    data = text.encode('utf-8') + b'\0'
    assert lib.espeak_Synth(data, len(data), 0, 1, 0, 1 | 16, None, None) == 0
    assert len(samples) > 1000, text
    result = subprocess.run([
        'ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(hz),
        '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '40k',
        '-f', 'mp3', '-'
    ], input=samples, capture_output=True, check=True).stdout
    return base64.b64encode(result).decode()


data = json.loads(subprocess.check_output(['node', '-e', Path('dist/lessons.js').read_text() +
    ';console.log(JSON.stringify({words,lessons,conversations}))']))
clips = {}
for word in data['words']:
    for part in word['split']:
        part = part.lower()
        clips['syllable:'+part] = '[['+sounds[part]+']]' if part in sounds else part
    clips[word['it']] = word['it']
    clips[word['example']] = word['example']
for title, rows in data['lessons']:
    for stem, _, _, choices in rows:
        for tail, _ in choices:
            phrase = stem+' '+tail
            clips[phrase] = phrase
for row in data['conversations']:
    clips[row['it']] = row['it']
    for part in row['parts']:
        part = part.translate(str.maketrans('', '', ',.?!'))
        clips[part] = part
clips['Buongiorno! Un caffè, per favore.'] = 'Buongiorno! Un caffè, per favore.'
with open('dist/voice.js', 'w') as out:
    out.write('const audioClips = {\n')
    for key, text in clips.items():
        out.write(json.dumps(key, ensure_ascii=False)+':"'+encode(text)+'",\n')
    out.write('};\n')
print('Audio clips:', len(clips))
