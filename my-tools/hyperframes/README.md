# HyperFrames next to the kit (user's choice: "use it where needed")

Remotion stays the main engine. HyperFrames is only for ready-made catalog blocks (448: maps, charts,
handwritten notes, lower thirds, tickers, split-flap, exploded layers, transitions) that the kit lacks.

- Setup each session: `bash my-tools/hyperframes-setup.sh` (always `export HYPERFRAMES_SKIP_SKILLS=1`,
  or `init` installs global skills that hijack video requests away from nfp-alvana).
- Projects live in `out/hf/<name>` (not committed): `hyperframes init <name> --example blank --non-interactive --skip-skills`,
  then `hyperframes add <block>`; `hyperframes catalog --json` lists blocks.
- Edit text through `--variables '{...}'` when the block declares them, else the `CONFIG` object or the HTML.
- Render: `hyperframes render -c compositions/<block>.html -o file.mp4 --quiet`.
  Overlay with transparency: `--format mov` (ProRes 4444) or `--format webm`;
  in Remotion use `<OffthreadVideo transparent src={staticFile(...)} />`.
- Speed on this VM (4 CPU, no GPU): a 5 s 1080p block, 3D included, renders in 15-30 s.
- Not used: `reverse-any-video` on other people's videos (kit rule 0), HeyGen paid media, `media-use`
  (voice is ElevenLabs/Fish; music and SFX are made in code).
