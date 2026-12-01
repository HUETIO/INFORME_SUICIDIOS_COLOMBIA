import argparse
import json
import wave
from pathlib import Path

import win32com.client


VOICE_TOKENS = {
    "sabina": "MSTTS_V110_esMX_SabinaM",
    "raul": "MSTTS_V110_esMX_RaulMM",
}
VOICE_REGISTRY = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech_OneCore\\Voices\\Tokens\\"


def synthesize(segments, output_dir, voice_name, rate):
    speaker = win32com.client.Dispatch("SAPI.SpVoice")
    voice = win32com.client.Dispatch("SAPI.SpObjectToken")
    voice.SetId(VOICE_REGISTRY + VOICE_TOKENS[voice_name])
    speaker.Voice = voice
    speaker.Rate = rate
    output_dir.mkdir(parents=True, exist_ok=True)

    durations = {}
    for index, text in segments.items():
        output = output_dir / f"{index}.wav"
        audio_stream = win32com.client.Dispatch("SAPI.SpFileStream")
        audio_stream.Format.Type = 38  # SAFT48kHz16BitMono
        audio_stream.Open(str(output.resolve()), 3)  # SSFMCreateForWrite
        speaker.AudioOutputStream = audio_stream
        try:
            speaker.Speak(text, 16)  # SPF_IS_NOT_XML
        finally:
            audio_stream.Close()
        with wave.open(str(output), "rb") as audio:
            durations[index] = round(audio.getnframes() / audio.getframerate(), 3)
    return durations


def main():
    parser = argparse.ArgumentParser(description="Synthesizes a sequence of Spanish WAV files.")
    parser.add_argument("segments", type=Path, help="UTF-8 JSON with scene IDs and spoken strings")
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("--voz", default="sabina", choices=VOICE_TOKENS)
    parser.add_argument("--velocidad", type=int, default=-1)
    args = parser.parse_args()
    segments = json.loads(args.segments.read_text(encoding="utf-8-sig"))
    print(json.dumps(synthesize(segments, args.output_dir, args.voz, args.velocidad), indent=2))


if __name__ == "__main__":
    main()
