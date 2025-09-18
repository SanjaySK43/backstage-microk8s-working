#!/bin/bash

# Set NODE_OPTIONS for Node.js 20+ compatibility with scaffolder
export NODE_OPTIONS="--no-node-snapshot"

# Verify NODE_OPTIONS is set
echo "NODE_OPTIONS set to: $NODE_OPTIONS"

# Start Backstage
yarn start
