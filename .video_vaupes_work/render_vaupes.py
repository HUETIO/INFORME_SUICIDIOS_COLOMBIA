from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import math
import subprocess
import sys
import textwrap
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path.cwd()
WORK = ROOT / '.video_vaupes_work'
ASSETS = ROOT / 'ENTREGA_FINAL/05_Multimedia/IMAGENES_USAR_IA'
OUT = ROOT / 'ENTREGA_FINAL/05_Multimedia/Vaupes_una_tierra_llena_de_vida.mp4'
ART = WORK / 'art'
ART.mkdir(exist_ok=True)
W, H, FPS = 1920, 1080, 30
SIZE = (W, H)
SOURCES = sorted(ASSETS.glob('*.png'))
assert len(SOURCES) == 18
FONT_ROOT = Path('C:/Windows/Fonts')
IVORY = '#fff7e6'
GOLD = '#f8cf88'
GREEN = '#0d1a15'
LANCZOS = Image.Resampling.LANCZOS

# Durations are cut-to-cut in seconds. Dissolves extend a shot over the next cut.
SCENES = [
    (1, 5.5, 'cover', None),
    (2, 5.0, 'wide', None),
    (3, 4.3, 'gallery', None),
    (4, 4.2, 'gallery', None),
    (5, 4.2, 'gallery', None),
    (6, 4.4, 'gallery', None),
    (7, 6.2, 'wide', ('CAPITAL DEL VAUPÉS', 'Mitú')),
    (8, 4.6, 'wide', None),
    (9, 4.5, 'wide', None),
    (10, 5.0, 'wide', (None, 'Fauna amazónica')),
    (11, 6.0, 'wide', ('MAMÍFERO', 'Jaguar')),
    (12, 5.3, 'wide', ('MAMÍFERO', 'Perezoso')),
    (13, 5.3, 'wide', ('MAMÍFERO', 'Mono ardilla')),
    (16, 6.0, 'wide', ('AVES', 'Guacamayas')),
    (17, 5.3, 'wide', ('ANFIBIO', 'Rana arborícola')),
    (18, 5.3, 'wide', ('INSECTO', 'Mariposa azul')),
    (14, 5.4, 'wide', ('REPTIL', 'Caimán')),
    (15, 6.4, 'wide', ('MAMÍFERO ACUÁTICO', 'Delfín rosado')),
    (8, 8.7, 'reflection', None),
    (2, 8.3, 'closing', None),
]
GROUPS = [(0, 4), (4, 8), (8, 10), (10, 14), (14, 18), (18, 20)]
DURATION = round(sum(scene[1] for scene in SCENES), 4)
NARRATION = [
    (0.70, ['Hay lugares que nos enseñan', 'a mirar de nuevo.']),
    (5.72, ['En el Vaupés, la selva y los ríos dibujan', 'el paisaje de la Amazonía colombiana.']),
    (14.65, ['Entre las comunidades indígenas,', 'el conocimiento del territorio pasa', 'de generación en generación.']),
    (27.72, ['Mitú, la capital del Vaupés,', 'también forma parte de esta historia.']),
    (35.00, ['Si te detienes a observar,', 'cada rincón te revela una forma distinta de vivir.']),
    (48.15, ['El jaguar se mueve en silencio', 'entre la vegetación.']),
    (55.05, ['En las ramas, los perezosos avanzan despacio', 'y los monos ardilla saltan de árbol en árbol.']),
    (65.02, ['Las guacamayas llenan el cielo de color.']),
    (70.85, ['Entre las hojas, las ranas arborícolas', 'y las mariposas azules', 'invitan a mirar más de cerca.']),
    (81.34, ['En las orillas, el caimán se confunde', 'con el paisaje.']),
    (86.80, ['En los ríos de la Amazonía, el delfín rosado', 'nos recuerda cuánto depende la vida del agua.']),
    (93.08, ['Lo que hoy nos maravilla', 'puede seguir vivo mañana.']),
    (97.35, ['Respetemos la fauna, cuidemos el agua', 'y escuchemos a quienes protegen este territorio.']),
    (104.04, ['El Vaupés nos inspira.', 'Cuidarlo también está en nuestras manos.']),
]

def font(file, size):
    return ImageFont.truetype(str(FONT_ROOT / file), size)

def tracked(draw, position, words, color=GOLD, spacing=3, size=23):
    face = font('segoeuib.ttf', size)
    x, y = position
    for char in words:
        draw.text((round(x), y), char, font=face, fill=color, anchor='lt')
        x += draw.textlength(char, font=face) + spacing

def shade(base, shade_color, alpha):
    tinted = Image.new('RGB', base.size, shade_color)
    return Image.blend(base, tinted, alpha)

def gallery_background(source):
    blurred = ImageOps.fit(source.resize((400, 280), LANCZOS), SIZE, method=LANCZOS)
    blurred = blurred.filter(ImageFilter.GaussianBlur(60))
    return shade(blurred, GREEN, 0.80)

def edge_gradient(layer, direction='bottom'):
    yy, xx = np.ogrid[:H, :W]
    if direction == 'bottom':
        strength = np.clip((yy - 585) / 495, 0, 1) ** 1.10
        strength = strength * (0.84 - 0.43 * (xx / W))
        strength = strength + np.clip((yy - 975) / 105, 0, 1) * 0.12
    else:
        strength = np.broadcast_to(np.clip((yy - 840) / 240, 0, 1) ** 1.5 * 0.55, (H, W))
    alpha = Image.fromarray(np.uint8(np.clip(strength, 0, 1) * 255))
    shadow = Image.new('RGBA', SIZE, (7, 18, 13, 0))
    shadow.putalpha(alpha)
    layer.alpha_composite(shadow)

def make_art():
    for idx, (source_id, _, design, name) in enumerate(SCENES):
        with Image.open(SOURCES[source_id-1]) as original:
            source = original.convert('RGB')
        overlay = Image.new('RGBA', SIZE, (0, 0, 0, 0))
        panel = ImageDraw.Draw(overlay)
        if design == 'cover':
            base = gallery_background(source)
            photo = source.resize((1086, 724), LANCZOS)
            base.paste(photo, (78, 150))
            panel.rectangle((77, 149, 1164, 874), outline='#a78855', width=2)
            tracked(panel, (1241, 303), 'AMAZONÍA COLOMBIANA')
            panel.text((1235, 368), 'Una tierra\nllena de vida', font=font('georgia.ttf', 83),
                       fill=IVORY, spacing=16, anchor='la')
            panel.line((1240, 631, 1320, 631), fill=GOLD, width=3)
            panel.text((1240, 677), 'Ilustraciones generadas con IA',
                       font=font('segoeui.ttf', 28), fill='#eee3ca', anchor='lt')
        elif design == 'gallery':
            base = gallery_background(source)
            photo = ImageOps.contain(source, (1776, 982), LANCZOS)
            x, y = (W-photo.width)//2, (H-photo.height)//2 - 12
            base.paste(photo, (x, y))
            ImageDraw.Draw(base).rectangle((x-1, y-1, x+photo.width, y+photo.height),
                                           outline='#917e5e', width=2)
            edge_gradient(overlay, 'soft')
        elif design == 'reflection':
            focus = source.crop((12, 55, 735, 901))
            image = ImageOps.fit(focus, (1030, 1030), LANCZOS, centering=(0.55, 0.45))
            base = Image.new('RGB', SIZE, GREEN)
            base.paste(image.resize((854, 854), LANCZOS), (95, 84))
            panel.rectangle((94, 83, 949, 938), outline='#a78855', width=2)
            panel.line((1056, 354, 1136, 354), fill=GOLD, width=3)
            panel.text((1051, 413), 'Cuidemos\nla vida', font=font('georgia.ttf', 114),
                       fill=IVORY, spacing=16, anchor='la')
        elif design == 'closing':
            focus = source.crop((810, 179, 1605, 932))
            image = ImageOps.fit(focus, (1040, 1080), LANCZOS, centering=(0.51, 0.50))
            base = Image.new('RGB', SIZE, GREEN)
            base.paste(image, (880, 0))
            x = np.arange(W)[None, :]
            y = np.arange(H)[:, None]
            left_fade = (np.clip((1140-x) / 260, 0, 1)**1.5) * (x >= 880)
            bottom_fade = np.clip((y-860)/220, 0, 1)**1.45 * 0.7
            alpha = Image.fromarray(np.uint8((1-(1-left_fade)*(1-bottom_fade)) * 255))
            backdrop = Image.new('RGBA', SIZE, (13, 26, 21, 0))
            backdrop.putalpha(alpha)
            overlay.alpha_composite(backdrop)
            panel.line((98, 287, 178, 287), fill=GOLD, width=3)
            panel.text((90, 347), 'El Vaupés\nnos inspira', font=font('georgia.ttf', 132),
                       fill=IVORY, spacing=13, anchor='la')
            panel.text((99, 673), 'Cuidarlo está en nuestras manos.',
                       font=font('segoeui.ttf', 41), fill='#eee3ca', anchor='lt')
            panel.text((100, 899), 'Ilustraciones generadas con IA',
                       font=font('segoeui.ttf', 24), fill='#e6d5b8', anchor='lt')
        else:
            base = ImageOps.fit(source, SIZE, LANCZOS)
            edge_gradient(overlay, 'bottom' if name else 'soft')
        if name:
            category, heading = name
            if category:
                tracked(panel, (99, 787), category, size=27)
            panel.text((94, 829), heading, font=font('georgia.ttf', 85),
                       fill=IVORY, stroke_width=1, stroke_fill='#192721', anchor='lt')
        base.save(ART / f'scene-{idx:02}.jpg', quality=96, subsampling=0)
        overlay.save(ART / f'overlay-{idx:02}.png')

def ffmpeg(args):
    subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error',
                    '-y', *map(str, args)], cwd=WORK, check=True)

def group_video(bounds):
    first, last = bounds
    inputs, filters = [], []
    elapsed = 0
    is_final = last == len(SCENES)
    for i in range(first, last):
        j = i-first
        _, duration, design, _ = SCENES[i]
        has_transition = i < last-1
        dissolve = 0.5 if has_transition else 0.0
        frames = round((duration + dissolve) * FPS)
        inputs.extend(['-threads', '1', '-i', f'art/scene-{i:02}.jpg',
                       '-threads', '1', '-i', f'art/overlay-{i:02}.png'])
        # The slow, subpixel push keeps faces and captions inside the frame.
        if design in ('cover', 'reflection', 'closing'):
            limit = 0.011
        elif design == 'gallery':
            limit = 0.016
        else:
            limit = 0.033
        zoom = f"1+{limit}*(0.5-0.5*cos(PI*on/{frames-1}))"
        if i % 4 == 2:
            zoom = f"1+{limit}*(0.5+0.5*cos(PI*on/{frames-1}))"
        x_fraction = (0.36, 0.61, 0.48)[i%3]
        filt = (
            f"[{2*j}:v]scale=3840:2160:flags=bicubic,"
            f"zoompan=z='{zoom}':x='(iw-iw/zoom)*{x_fraction}':y='(ih-ih/zoom)*0.41':"
            f"d={frames}:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p[v{j}];"
            f"[{2*j+1}:v]format=rgba[o{j}];"
            f"[v{j}][o{j}]overlay=0:0:format=yuv420,format=yuv444p[s{j}]"
        )
        filters.append(filt)
        if j:
            prior = '[s0]' if j == 1 else f'[mix{j-1}]'
            filters.append(f'{prior}[s{j}]xfade=transition=fade:duration=0.5:offset={elapsed:.3f}[mix{j}]')
        elapsed += duration
    tail = f'[mix{last-first-1}]'
    final_filters = []
    if first == 0:
        final_filters.append('fade=t=in:st=0:d=0.7')
    if is_final:
        final_filters.append(f'fade=t=out:st={elapsed-1.35:.3f}:d=1.35')
    final_filters.append('format=yuv420p')
    filters.append(tail + ','.join(final_filters) + '[video]')
    ffmpeg(['-filter_complex_threads', '3', *inputs, '-filter_complex', ';'.join(filters),
            '-map', '[video]', '-an', '-c:v', 'libx264', '-threads', '3', '-preset', 'veryfast',
            '-crf', '15', '-color_primaries', 'bt709', '-colorspace', 'bt709',
            '-color_trc', 'bt709', '-frames:v', round(elapsed*FPS), f'chunk-{first:02}.mp4'])
    print(f'Chunk {first:02}–{last-1:02} complete ({elapsed:.1f}s)', flush=True)

def stamp(seconds):
    ticks = round(seconds * 100)
    hour, ticks = divmod(ticks, 360000)
    minute, ticks = divmod(ticks, 6000)
    second, sub = divmod(ticks, 100)
    return f'{hour}:{minute:02}:{second:02}.{sub:02}'

def audio_and_captions():
    sample_rate = 48000
    sample_count = round(DURATION * sample_rate)
    voice = np.zeros(sample_count, dtype=np.float32)
    cues = []
    for i, (start, phrases) in enumerate(NARRATION, 1):
        with wave.open(str(WORK / f'locucion/wav/{i:02}.wav'), 'rb') as stem:
            assert (stem.getframerate(), stem.getnchannels(), stem.getsampwidth()) == (sample_rate, 1, 2)
            values = np.frombuffer(stem.readframes(stem.getnframes()), '<i2').astype(np.float32)/32768
        begin = round(start*sample_rate)
        end = min(sample_count, begin + len(values))
        voice[begin:end] += values[:end-begin]
        cue_start = start+0.12
        cue_end = min(DURATION-0.7, start+len(values)/sample_rate-0.54)
        weights = [len(phrase)+7 for phrase in phrases]
        time_per_weight = (cue_end-cue_start)/sum(weights)
        for j, (phrase, weight) in enumerate(zip(phrases, weights)):
            next_cue = cue_start + weight*time_per_weight
            cues.append(f'Dialogue: 0,{stamp(cue_start)},{stamp(next_cue)},Default,,0,0,0,,{phrase}')
            cue_start = next_cue
    with wave.open(str(WORK / 'voice.wav'), 'wb') as stem:
        stem.setparams((1, 2, sample_rate, 0, 'NONE', 'not compressed'))
        stem.writeframes((np.clip(voice, -1, 1)*32767).astype('<i2').tobytes())

    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Segoe UI,43,&H00FFFFFF,&H00FFFFFF,&H40101A10,&H70101A10,-1,0,0,0,100,100,0,0,3,13,0,2,120,120,53,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    (WORK / 'captions.ass').write_text(header + '\n'.join(cues) + '\n', encoding='utf-8')
    mix = (
        '[0:a]highpass=f=75,acompressor=threshold=0.125:ratio=2.3:attack=10:release=150:makeup=1.65:'
        'knee=2,pan=stereo|c0=c0|c1=c0,asplit=2[lead][key];'
        f'[1:a]atrim=duration={DURATION},volume=0.42,afade=t=in:st=0:d=1.6,'
        f'afade=t=out:st={DURATION-3.5}:d=3.5[bed];'
        '[bed][key]sidechaincompress=threshold=0.033:ratio=3.5:attack=30:release=650[damped];'
        '[lead][damped]amix=inputs=2:normalize=0:duration=first,'
        'alimiter=limit=0.83:attack=5:release=70:level=0:latency=1[mix]'
    )
    ffmpeg(['-i', 'voice.wav', '-i', 'musica/Vaupes_musica_original.wav',
            '-filter_complex', mix, '-map', '[mix]', '-c:a', 'pcm_s16le', 'mix.wav'])

def compile_video():
    (WORK / 'concat.txt').write_text(''.join(f"file 'chunk-{a:02}.mp4'\n" for a, _ in GROUPS), encoding='ascii')
    ffmpeg(['-f', 'concat', '-safe', '0', '-i', 'concat.txt', '-i', 'mix.wav',
            '-map', '0:v:0', '-map', '1:a:0', '-vf', 'ass=captions.ass',
            '-c:v', 'libx264', '-preset', 'fast', '-threads', 6, '-crf', 17,
            '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-colorspace', 'bt709',
            '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k',
            '-metadata', 'title=Vaupés, una tierra llena de vida',
            '-metadata:s:a:0', 'language=spa', '-movflags', '+faststart', OUT])

if __name__ == '__main__':
    if sys.argv[1] == 'art':
        make_art()
    elif sys.argv[1] == 'preview':
        for i in (0, 4, 6, 9, 10, 14, 17, 18, 19):
            ffmpeg(['-i', f'art/scene-{i:02}.jpg', '-i', f'art/overlay-{i:02}.png',
                    '-filter_complex', 'overlay,scale=960:540', '-frames:v', 1,
                    '-update', 1, f'preview-{i:02}.jpg'])
    elif sys.argv[1] == 'video':
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(group_video, GROUPS))
    elif sys.argv[1] == 'audio':
        audio_and_captions()
    else:
        compile_video()


