# SOCKS5 Proxy Server (Node.js)

A simple SOCKS5 proxy server implementation in **Node.js**.  
Supports:
- Basic username/password authentication
- TCP tunneling (CONNECT command)
- Logging of client connections
- Configurable port & credentials via environment variables

---

## How to Run

1. Clone this repo and install Node.js (>=14).
2. Set environment variables and start the server:

```powershell
# Windows PowerShell
$env:PROXY_USER="test"
$env:PROXY_PASS="1234"
$env:PROXY_PORT="1080"
node .\server.js
