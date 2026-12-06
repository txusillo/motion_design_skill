# Renders any canvas page frame by frame in headless Chromium and encodes with ffmpeg.
# Page contract: a <canvas id="c">, window.ready (a promise), window.drawFrame(t), window.END (seconds).
#   uv run --with playwright python tools/render.py <page.html> --out <dir> --name ep02-x --audio sfx=sfx.wav --audio review=review.wav
#   uv run --with playwright python tools/render.py <page.html> --out <dir> --stills 0.5,3.2
# --gpu runs WebGL on the real GPU (ANGLE d3d11) instead of SwiftShader; needed for heavy shaders (EP02).
# One-time: uv run --with playwright playwright install chromium
import argparse, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('page')
ap.add_argument('--out', required=True)
ap.add_argument('--name', default='video')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--audio', action='append', default=[], help='label=path.wav, one output file per audio track')
ap.add_argument('--stills', default='')
ap.add_argument('--size', default='1080x1920')
ap.add_argument('--gpu', action='store_true')
ap.add_argument('--freeze-raf', action='store_true', help='stop the page autoplaying via requestAnimationFrame, so only drawFrame(t) paints')
args = ap.parse_args()
out = Path(args.out); out.mkdir(parents=True, exist_ok=True)
w, h = map(int, args.size.split('x'))

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files'] + (['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] if args.gpu else []))
    page = b.new_page(viewport={'width': w, 'height': h})
    page.on('console', lambda m: print('[page]', m.text) if m.type in ('error', 'warning') else None)
    page.on('pageerror', lambda e: print('[pageerror]', e))
    if args.freeze_raf: page.add_init_script('window.requestAnimationFrame = () => 0;')
    page.goto(Path(args.page).resolve().as_uri())
    page.evaluate('window.ready')
    canvas = page.locator('#c')
    if args.stills:
        for t in [float(x) for x in args.stills.split(',')]:
            page.evaluate(f'drawFrame({t})')
            (out / f'still-{t:.2f}.jpg').write_bytes(canvas.screenshot(type='jpeg', quality=88))
        print('stills done')
    else:
        n = int(page.evaluate('window.END') * args.fps)
        silent = out / f'{args.name}-frames.mp4'
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(args.fps), '-i', '-',
                               '-vf', 'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
                               '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
                               '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '30M', '-bufsize', '60M',
                               '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off', str(silent)], stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(n):
            page.evaluate(f'drawFrame({f / args.fps})')
            ff.stdin.write(canvas.screenshot(type='jpeg', quality=95))
            if f % 90 == 0: print(f'frame {f}/{n}  {time.time() - t0:.0f}s', flush=True)
        ff.stdin.close(); ff.wait()
        for spec in args.audio:
            label, wav = spec.split('=', 1)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(silent), '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                            '-af', 'apad', '-shortest', '-movflags', '+faststart', str(out / f'{args.name}-{label}.mp4')], check=True)
        if args.audio: silent.unlink()
        print(f'done {n} frames in {time.time() - t0:.0f}s')
    b.close()
