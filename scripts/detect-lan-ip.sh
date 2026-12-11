#!/usr/bin/env bash
#
# Print the host's LAN IPv4 address.
#
# An explicit LAN_IP always wins. Otherwise the default-route interface is
# preferred, then the route source address, then the first usable hostname IP.
#
set -euo pipefail

is_ipv4() {
  [[ "$1" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]
}

is_usable() {
  [[ "$1" != 127.* && "$1" != 169.254.* ]]
}

detect_from_default_interface() {
  local dev ip
  dev="$(ip route show default 2>/dev/null | awk '/^default/ {print $5; exit}')"
  [[ -n "$dev" ]] || return 1
  ip="$(ip -4 -o addr show dev "$dev" scope global 2>/dev/null \
    | awk '{print $4}' \
    | cut -d/ -f1 \
    | head -n1)"
  [[ -n "$ip" ]] || return 1
  printf '%s\n' "$ip"
}

detect_from_route_source() {
  local ip
  ip="$(ip -4 route get 1.1.1.1 2>/dev/null \
    | awk '{for (i = 1; i <= NF; i++) if ($i == "src") {print $(i + 1); exit}}')"
  [[ -n "$ip" ]] || return 1
  printf '%s\n' "$ip"
}

detect_from_hostname() {
  local ip
  for ip in $(hostname -I 2>/dev/null || true); do
    if is_ipv4 "$ip" && is_usable "$ip"; then
      printf '%s\n' "$ip"
      return 0
    fi
  done
  return 1
}

if [[ -n "${LAN_IP:-}" ]]; then
  if ! is_ipv4 "$LAN_IP"; then
    echo "ERROR: LAN_IP is not a valid IPv4 address: $LAN_IP" >&2
    exit 1
  fi
  printf '%s\n' "$LAN_IP"
  exit 0
fi

detected=""

if command -v ip >/dev/null 2>&1; then
  detected="$(detect_from_default_interface || detect_from_route_source || true)"
fi

if [[ -z "$detected" ]] && command -v hostname >/dev/null 2>&1; then
  detected="$(detect_from_hostname || true)"
fi

if [[ -z "$detected" ]] || ! is_ipv4 "$detected"; then
  echo "ERROR: could not detect a LAN IPv4 address." >&2
  echo "Set LAN_IP explicitly, e.g. LAN_IP=192.168.39.14 make up" >&2
  exit 1
fi

printf '%s\n' "$detected"
