"""Narration with ElevenLabs: one take of the script, plus word-level timestamps for the captions.

  python scripts/tts.py <script.txt> <out_prefix> <voice_id> [--seed=N] [--model=ID] [--stability=X]
  -> <out_prefix>.mp3 and <out_prefix>.words.json ([{word, start, end}], seconds from the start of the take)

Needs ELEVENLABS_API_KEY in the environment (your own key). Pick a voice in the ElevenLabs voice library and pass its id.
Script tips: one sentence per line, "..." for a pause, numbers spelled out as words, CAPS on one word for emphasis.
Different --seed values give different reads of the same text.
No key? Record the script yourself and get word times with a speech-to-text model that returns word timestamps
(for example faster-whisper with word_timestamps=True); save them in the same words.json shape.
"""
import base64, json, os, pathlib, re, sys, urllib.request

API = "https://api.elevenlabs.io/v1"
SETTINGS = {"stability": 0.3, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}


def call(path, body=None):
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("set ELEVENLABS_API_KEY")
    req = urllib.request.Request(API + path, headers={"xi-api-key": key, "Content-Type": "application/json"},
                                 data=json.dumps(body).encode() if body else None)
    try:
        with urllib.request.urlopen(req) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"{e.code}: {e.read().decode()}")


def words(al):
    out, cur = [], None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            cur = None
            continue
        if cur is None:
            cur = {"word": "", "start": s, "end": e}
            out.append(cur)
        cur["word"] += ch
        cur["end"] = e
    return [w for w in out if not re.fullmatch(r"\[[^\]]*\]\W*", w["word"])]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 3: sys.exit(__doc__)
    text_file, prefix, voice_id = args[0], pathlib.Path(args[1]), args[2]
    opt = lambda k, d: next((a.split("=", 1)[1] for a in sys.argv if a.startswith(f"--{k}=")), d)
    text = pathlib.Path(text_file).read_text(encoding="utf-8").strip()
    body = {
        "text": text, "model_id": opt("model", "eleven_multilingual_v2"), "seed": int(opt("seed", 42)),
        "voice_settings": {**SETTINGS, "stability": float(opt("stability", SETTINGS["stability"])),
                           "similarity_boost": float(opt("similarity", SETTINGS["similarity_boost"])),
                           "style": float(opt("style", SETTINGS["style"])),
                           "use_speaker_boost": opt("boost", "1") != "0",
                           "speed": float(opt("speed", SETTINGS["speed"]))}}
    lang = opt("lang", "")
    if lang: body["language_code"] = lang
    res = call(f"/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128", body)
    prefix.parent.mkdir(parents=True, exist_ok=True)
    prefix.with_suffix(".mp3").write_bytes(base64.b64decode(res["audio_base64"]))
    ws = words(res["alignment"])
    prefix.with_suffix(".words.json").write_text(json.dumps(ws, indent=1), encoding="utf-8")
    print(f"saved {prefix}.mp3  {ws[-1]['end']:.1f} s  {len(ws)} words")


if __name__ == "__main__":
    main()
