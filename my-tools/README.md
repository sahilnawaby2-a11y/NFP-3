# my-tools — the user's own tools (not part of the NFP-Alvana kit; a kit update must keep this folder)

Local Whisper speech-to-text, so ElevenLabs credits go only to making voices (user rule, see CLAUDE.md).

| file | replaces | what |
|---|---|---|
| `whisper-setup.sh [model]` | — | CPU PyTorch + openai-whisper + model (default `turbo`), once per cloud session, ~2 min |
| `whisper-stt.py <audio> <out.json> [--prompt …]` | `tools/eleven-stt.mjs` | words with timestamps, Scribe JSON shape + `.srt` |
| `whisper-align.py <audio> <script.txt> <words.json>` | `tools/eleven-align.mjs` | script words timed against a recording, `[{si, wi, w, s, e}]` |
| `whisper-verify.py <dir>` | step 2 of `tools/doc-voices.mjs` | scores every take, writes `vo/verify.json` |

Measured on the Farkhunda narration (Persian, 100 s, 4 CPU cores):
- `turbo` hears 30 s of speech in ~40 s (+15 s to load the model).
- Word starts are within 44 ms of the ElevenLabs timestamps (median), with p90 at 0.21 s.
- Spelling is by ear ("فرخونده"); `--prompt` with the names fixes it.
