"""Builds the final audio: narration, music bed and effects, each one loudness-normalised
first and then balanced, so no effect ever sits above the narrator.

  python scripts/mezclar.py            -> assets/mezcla.mp3

Generated effects arrive anywhere between -15 and -28 dB, so raw volume multipliers on
them mean nothing. Everything is normalised to a common target, then balanced against
the voice (which measures about -19.7 dB mean).
"""
import subprocess, sys, pathlib

A = pathlib.Path(__file__).resolve().parent.parent / "assets"
NORM = "loudnorm=I=-17:TP=-2.0:LRA=11"
VOICE_MEAN = -19.7          # every effect stays under this

# (file, when it lands, level after normalising, optional fades)
BEDS = [("marcha.mp3",    7.55, 0.50, "afade=t=in:st=0:d=0.4,afade=t=out:st=4.3:d=0.7"),
        ("disparos.mp3", 18.90, 0.45, ""),
        ("aviones.mp3",  18.30, 0.38, "afade=t=in:st=0:d=1.2,afade=t=out:st=6.4:d=1.6"),
        ("timbre.mp3",   34.70, 0.45, "")]
ZOOM_IN  = [12.90, 34.84]   # in to the number, in to the stamp
ZOOM_OUT = [16.80, 36.68]
CUTS     = [17.21, 24.90, 37.21, 45.02]   # war, escape, globe, close
WHOOSH = [("whoosh_in.mp3", ZOOM_IN, 0.42, .25),
          ("whoosh_out.mp3", ZOOM_OUT, 0.36, .15),
          ("whoosh_cut.mp3", CUTS, 0.40, .18)]

ins, parts, labels, n = ["-i", str(A / "voz.mp3"), "-i", str(A / "sfx/musica.mp3")], [
    "[0:a]volume=1.0[v]",
    "[1:a]volume=0.13,atrim=0:49.6,afade=t=in:st=0:d=2.5,afade=t=out:st=46.6:d=3[m]",
], ["[v]", "[m]"], 2

for src, at, vol, fade in BEDS:
    ins += ["-i", str(A / "sfx" / src)]
    ms = int(at * 1000)
    parts.append(f"[{n}:a]{NORM},volume={vol}" + (f",{fade}" if fade else "") + f",adelay={ms}|{ms}[b{n}]")
    labels.append(f"[b{n}]"); n += 1

for src, times, vol, lead in WHOOSH:
    for at in times:
        ins += ["-i", str(A / "sfx" / src)]
        ms = int(max(0, at - lead) * 1000)
        parts.append(f"[{n}:a]{NORM},volume={vol},adelay={ms}|{ms}[w{n}]")
        labels.append(f"[w{n}]"); n += 1

chain = ";".join(parts) + ";" + "".join(labels) + f"amix=inputs={n}:duration=longest:normalize=0,alimiter=limit=0.95[out]"
out = str(A / "mezcla.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", chain,
                "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "2", out], check=True)
print(f"saved {out}  (voz {VOICE_MEAN} dB; ningun efecto por encima)")
