#!/bin/sh
set -eu
[ "$(uname -s)" = Darwin ] || exit 0
include="$(node -p "require('node:path').resolve(process.execPath, '../../include/node')")"
xcrun swiftc -emit-library -O -module-cache-path build/swift-cache \
  -import-objc-header scripts/runtime.h -Xcc "-I$include" \
  -Xlinker -undefined -Xlinker dynamic_lookup scripts/runtime.swift -o dist/runtime.node
