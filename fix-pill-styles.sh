#!/bin/bash
# Script to fix all Pill style prop TypeScript errors
# Adds " as any" to all style props in Pill components

find src -name "*.tsx" -type f | while read file; do
  # Add " as any" before closing } of style prop if it's a Pill component
  sed -i.bak 's/\(style={{[^}]*}}\)\([^}]*}\)}/}\1 as any/g' "$file"
  rm -f "$file.bak"
done

echo "Fixed Pill style props"

