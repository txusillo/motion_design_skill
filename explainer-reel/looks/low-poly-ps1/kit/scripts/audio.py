"""Sound effects and a music bed from ElevenLabs.

  python scripts/audio.py sfx  <out.mp3> "<prompt>" [seconds]
  python scripts/audio.py music <out.mp3> "<prompt>" [seconds]

Needs ELEVENLABS_API_KEY. Retries while the service reports heavy traffic.
"""
import json, os, sys, time, urllib.request, urllib.error

API = "https://api.elevenlabs.io/v1"


def post(path, body, out):
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("set ELEVENLABS_API_KEY")
    for attempt in range(6):
        req = urllib.request.Request(API + path, data=json.dumps(body).encode(),
                                     headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req) as r:
                open(out, "wb").write(r.read())
                return print(f"saved {out}  {os.path.getsize(out)//1024} KB")
        except urllib.error.HTTPError as e:
            msg = e.read().decode()
            if e.code == 429 and attempt < 5:
                wait = 8 * (attempt + 1)
                print(f"  ocupado, reintento en {wait}s")
                time.sleep(wait)
                continue
            sys.exit(f"{e.code}: {msg[:300]}")


kind, out, prompt = sys.argv[1], sys.argv[2], sys.argv[3]
secs = float(sys.argv[4]) if len(sys.argv) > 4 else 4.0
if kind == "sfx":
    post("/sound-generation", {"text": prompt, "duration_seconds": secs, "prompt_influence": 0.45}, out)
else:
    post("/music", {"prompt": prompt, "music_length_ms": int(secs * 1000)}, out)
