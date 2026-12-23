#!/bin/bash
# Runs every test; exits non-zero if any fails. Deploy only when this passes.
cd "$(dirname "$0")/.."; fail=0
export TZ=Asia/Riyadh
for f in docs/js/*.js docs/sw.js; do node --check "$f" 2>/dev/null || { echo "✗ syntax: $f"; node --check "$f" 2>&1 | head -4; fail=1; }; done
for t in check-imports; do out=$(node tools/$t.mjs 2>&1); code=$?; if [ $code -ne 0 ]; then echo "✗ $t"; echo "$out" | head -8; fail=1; else echo "✓ $t"; fi; done
# the whole app in jsdom, for a machine without a browser: JSDOM_DIR=<folder with jsdom> (skipped without it)
for k in "bare" "known" "kept" "new" "busy 2026-11-16T09:30:00+03:00" "known 2026-12-24T22:00:00+03:00 1280"; do out=$(timeout 300 node test/walk.mjs $k 2>&1); if [ $? -ne 0 ]; then echo "✗ walk $k"; echo "$out" | head -6; fail=1; else echo "✓ walk $k"; fi; done
BROWSER="checkin hub quiet cloud smoke taps wide pages"; [ -f /opt/npm-tools/node_modules/playwright/index.mjs ] || { echo "– no Playwright here: not run: $BROWSER"; BROWSER=""; }
for t in help citrus-in autolime sw updates $BROWSER; do
  out=$(timeout 600 node test/$t.mjs 2>&1); code=$?
  if [ $code -ne 0 ] || echo "$out" | grep -q "✗\|FAILED"; then echo "✗ $t"; echo "$out" | grep -E "✗|FAILED|Error" | head -6; fail=1; else echo "✓ $t"; fi
done
exit $fail
