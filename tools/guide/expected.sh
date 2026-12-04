#!/bin/sh
# SPDX-License-Identifier: MIT
# npm run guide:expected: regenerates tests/guide/expected/ from the current guide and prints what changed.
set -e
GUIDE_EXPECTED=1 npx vitest run tests/guide/regen-expected.test.ts --reporter=dot
echo
echo "tests/guide/expected/ changed:"
git diff --stat -- tests/guide/expected/ | cat
