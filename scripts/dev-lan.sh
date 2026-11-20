#!/usr/bin/env bash
# Runs the dev server for testing from other devices on the LAN (phone, tablet).
# The browser talks to Supabase directly, so it must get the LAN address too, not 127.0.0.1.
# Ports: Next on 3000, Supabase API on 57321; both must be open in the host firewall.
# Override the detected address with LAN_IP=... if it picks the wrong one.
set -euo pipefail

NEXT_PORT=3000
SUPABASE_PORT=57321

# This machine's own outbound address (the WSL VM's address when WSL uses NAT).
own_ip="$(ip -4 route get 1.1.1.1 | awk '{for (i = 1; i < NF; i++) if ($i == "src") print $(i + 1)}')"

if command -v wslinfo >/dev/null && [ "$(wslinfo --networking-mode)" = "nat" ]; then
  # WSL behind NAT: other devices reach Windows' LAN address, which Windows forwards to WSL.
  lan_ip="${LAN_IP:-$(/mnt/c/Windows/System32/ipconfig.exe | tr -d '\r' |
    awk '/IPv4 Address/ {ip = $NF} /Default Gateway/ && $NF ~ /^[0-9.]+$/ && ip {print ip; exit} /^[^ ]/ {ip = ""}')}"
  cat <<MSG
WSL uses NAT: Windows must forward ports $NEXT_PORT and $SUPABASE_PORT to WSL ($own_ip).
WSL's address changes on restart, so re-run this in an admin PowerShell when it does:

  netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$NEXT_PORT connectaddress=$own_ip connectport=$NEXT_PORT
  netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$SUPABASE_PORT connectaddress=$own_ip connectport=$SUPABASE_PORT

(Check with: netsh interface portproxy show v4tov4)

MSG
else
  lan_ip="${LAN_IP:-$own_ip}"
fi

echo "Open http://$lan_ip:$NEXT_PORT on your other device (Google sign-in only works on 127.0.0.1)."
export NEXT_PUBLIC_SUPABASE_URL="http://$lan_ip:$SUPABASE_PORT"
# The server stays on loopback: WSL behind NAT can't reach Windows' LAN address.
export SUPABASE_URL="http://127.0.0.1:$SUPABASE_PORT"
export DEV_ORIGINS="$lan_ip${DEV_ORIGINS:+,$DEV_ORIGINS}"
exec npx --no-install next dev --hostname 0.0.0.0 --port "$NEXT_PORT"
