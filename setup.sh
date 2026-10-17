#!/usr/bin/env bash

set -e

NVM_DIR="/goinfre/$USER/.nvm"
NVM_VERSION="v0.40.3"
NODE_VERSION="22"

echo "==> Creating NVM directory..."
mkdir -p "$NVM_DIR"

echo "==> Installing NVM..."
export NVM_DIR="$NVM_DIR"

if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    curl -o- "https://raw.githubusercontent.com/nvm-sh/nvm/$NVM_VERSION/install.sh" | bash
else
    echo "==> NVM already installed, skipping..."
fi

echo "==> Loading NVM..."

if [ -s "$NVM_DIR/nvm.sh" ]; then
    # shellcheck disable=SC1090
    source "$NVM_DIR/nvm.sh"
else
    echo "ERROR: nvm.sh was not found."
    exit 1
fi

echo "==> Installing Node.js $NODE_VERSION..."

if ! nvm ls "$NODE_VERSION" >/dev/null 2>&1; then
    nvm install "$NODE_VERSION"
else
    echo "==> Node.js $NODE_VERSION is already installed."
fi

echo "==> Using Node.js $NODE_VERSION..."
nvm use "$NODE_VERSION"

echo "==> Setting Node.js $NODE_VERSION as default..."
nvm alias default "$NODE_VERSION"


# ============================================================
# Shell configuration
# ============================================================

echo
echo "==> Configuring Bash..."

BASHRC="$HOME/.bashrc"

NVM_CONFIG='
# NVM configuration
export NVM_DIR="/goinfre/$USER/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && . "$NVM_DIR/bash_completion"
'

if ! grep -q 'NVM configuration' "$BASHRC" 2>/dev/null; then
    printf '%s\n' "$NVM_CONFIG" >> "$BASHRC"
    echo "    Added NVM configuration to $BASHRC"
else
    echo "    NVM configuration already exists in $BASHRC"
fi


echo "==> Configuring Zsh..."

ZSHRC="$HOME/.zshrc"

ZSH_CONFIG='
# NVM configuration
export NVM_DIR="/goinfre/$USER/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && . "$NVM_DIR/bash_completion"
'

if ! grep -q 'NVM configuration' "$ZSHRC" 2>/dev/null; then
    printf '%s\n' "$ZSH_CONFIG" >> "$ZSHRC"
    echo "    Added NVM configuration to $ZSHRC"
else
    echo "    NVM configuration already exists in $ZSHRC"
fi


echo "==> Configuring sh..."

PROFILE="$HOME/.profile"

SH_CONFIG='
# Node.js / NVM configuration
export NVM_DIR="/goinfre/$USER/.nvm"

# Add the current NVM Node version to PATH for POSIX sh
if [ -d "$NVM_DIR/versions/node" ]; then
    NVM_NODE_VERSION=$(ls -1 "$NVM_DIR/versions/node" 2>/dev/null | sort -V | tail -n 1)
    if [ -n "$NVM_NODE_VERSION" ] && [ -d "$NVM_DIR/versions/node/$NVM_NODE_VERSION/bin" ]; then
        PATH="$NVM_DIR/versions/node/$NVM_NODE_VERSION/bin:$PATH"
        export PATH
    fi
fi
'

if ! grep -q 'Node.js / NVM configuration' "$PROFILE" 2>/dev/null; then
    printf '%s\n' "$SH_CONFIG" >> "$PROFILE"
    echo "    Added Node.js configuration to $PROFILE"
else
    echo "    Node.js configuration already exists in $PROFILE"
fi


# ============================================================
# Reload current shell
# ============================================================

echo
echo "==> Reloading NVM in current shell..."

export NVM_DIR="$NVM_DIR"

if [ -s "$NVM_DIR/nvm.sh" ]; then
    # shellcheck disable=SC1090
    source "$NVM_DIR/nvm.sh"
fi

nvm use "$NODE_VERSION" >/dev/null


# ============================================================
# Verification
# ============================================================

echo
echo "==> Installation complete!"
echo
echo "Node: $(node -v)"
echo "npm:  $(npm -v)"
echo "npx:  $(npx -v)"
echo "nvm:  $(nvm --version)"

echo
echo "==> NVM has been configured for:"
echo "    Bash : ~/.bashrc"
echo "    Zsh  : ~/.zshrc"
echo "    sh   : ~/.profile"

echo
echo "==> Open a new terminal or run:"
echo "    source ~/.bashrc    # Bash"
echo "    source ~/.zshrc     # Zsh"
echo "    . ~/.profile        # sh"
