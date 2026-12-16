#!/usr/bin/env bash
# Checks that the action installed Scala CLI, and not sbtn, in the coursier bin directory.
set -euo pipefail

: "${COURSIER_BIN_DIR:?COURSIER_BIN_DIR should have been set by the action}"

echo "COURSIER_BIN_DIR=$COURSIER_BIN_DIR"
ls -la "$COURSIER_BIN_DIR"
ls "$COURSIER_BIN_DIR" | grep -i '^scala-cli'
if ls "$COURSIER_BIN_DIR" | grep -i '^sbtn'; then
  echo "sbtn shouldn't have been installed"
  exit 1
fi
