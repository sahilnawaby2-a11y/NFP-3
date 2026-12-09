#!/usr/bin/env bash
# Whisper (local speech-to-text, no ElevenLabs credits) for the cloud VM: CPU PyTorch + openai-whisper + one model.
# Idempotent: a second run only checks. Needs these hosts allowed in the environment's network settings:
#   download.pytorch.org, download-r2.pytorch.org (CPU torch, ~200 MB instead of ~3 GB of CUDA from PyPI)
#   openaipublic.azureedge.net (the Whisper models)
# Usage: bash my-tools/whisper-setup.sh [model]     (default: turbo — fast, good for Persian; medium / large-v3 also work)
set -e
export TQDM_DISABLE=1
MODEL="${1:-turbo}"
PIP="python3 -m pip install -q --disable-pip-version-check"
$PIP --help >/dev/null 2>&1 || { echo "✗ pip missing"; exit 1; }
# Debian/Ubuntu system Python refuses plain installs (PEP 668); this VM is throwaway, so allow it
python3 -m pip install --help 2>/dev/null | grep -q break-system-packages && PIP="$PIP --break-system-packages"
if ! python3 -c "import torch" 2>/dev/null; then
  echo "· installing CPU PyTorch…"
  $PIP torch --index-url https://download.pytorch.org/whl/cpu
fi
if ! command -v whisper >/dev/null 2>&1 || ! python3 -c "import whisper" 2>/dev/null; then
  echo "· installing openai-whisper…"
  $PIP openai-whisper
fi
echo "· model $MODEL (downloaded once per session into ~/.cache/whisper)…"
python3 -c "import whisper,sys; whisper.load_model(sys.argv[1], device='cpu'); print('✓ whisper', sys.argv[1], 'ready')" "$MODEL"
