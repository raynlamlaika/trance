#!/usr/bin/env bash

set -e

NVM_DIR="/goinfre/$USER/.nvm"

echo "==> Creating NVM directory..."
mkdir -p "$NVM_DIR"

echo "==> Installing NVM..."
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

echo "==> Loading NVM..."
export NVM_DIR="$NVM_DIR"

if [ -s "$NVM_DIR/nvm.sh" ]; then
    source "$NVM_DIR/nvm.sh"
else
    echo "ERROR: nvm.sh was not found."
    exit 1
fi

echo "==> Installing Node.js 22..."
nvm install 22

echo "==> Using Node.js 22..."
nvm use 22

echo "==> Setting Node.js 22 as default..."
nvm alias default 22

echo
echo "==> Installation complete!"
echo "Node: $(node -v)"
echo "npm:  $(npm -v)"
echo "nvm:  $(nvm --version)"
