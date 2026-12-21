import pathlib, base64
root = pathlib.Path(__file__).parent
tpl = (root / "src/index.template.html").read_text(encoding="utf-8")
three = (root / "src/three.min.js").read_text(encoding="utf-8")
game = (root / "src/game.js").read_text(encoding="utf-8")
assert "/*__THREE_JS__*/" in tpl and "/*__GAME_JS__*/" in tpl
music_path = root / "assets/bus-driver-song.mp3"
if music_path.exists():
    data_uri = "data:audio/mpeg;base64," + base64.b64encode(music_path.read_bytes()).decode()
else:
    data_uri = ""
    print("No assets/bus-driver-song.mp3 found; building without embedded song.")
game = game.replace("/*__MUSIC_DATA__*/", data_uri)
out = tpl.replace("/*__THREE_JS__*/", three).replace("/*__GAME_JS__*/", game)
(root / "BangladeshBusSimulator.html").write_text(out, encoding="utf-8")
assets = root / "android/app/src/main/assets"
assets.mkdir(parents=True, exist_ok=True)
(assets / "index.html").write_text(out, encoding="utf-8")
print("standalone bytes", len(out))
