#!/usr/bin/env bash
# HyperFrames CLI (HeyGen, Apache-2.0), kept apart from the Remotion kit. Once per cloud session, ~10 s.
# Needs cdn.jsdelivr.net in the environment's network (blocks load GSAP, three.js and fonts from it).
set -e
cd "$(dirname "$0")/hyperframes"
npm install --no-audit --no-fund --silent
export HYPERFRAMES_SKIP_SKILLS=1
npx hyperframes telemetry disable >/dev/null 2>&1 || true
npx hyperframes --version
