const net = require('net');

// Hardcoded credentials
const PROXY_USER = process.env.PROXY_USER || "test";
const PROXY_PASS = process.env.PROXY_PASS || "1234";
const PORT = process.env.PROXY_PORT || 1080;

const server = net.createServer((clientSocket) => {
    clientSocket.once('data', (data) => {
        // Step 1: Client Greeting
        if (data[0] !== 0x05) {
            clientSocket.end();
            return;
        }

        // Reply: VER=5, METHOD=2 (username/password)
        clientSocket.write(Buffer.from([0x05, 0x02]));

        clientSocket.once('data', (authData) => {
            // Step 2: Authentication (Username and Password)
            const ulen = authData[1];
            const uname = authData.subarray(2, 2 + ulen).toString();
            const plen = authData[2 + ulen];
            const pass = authData.subarray(3 + ulen, 3 + ulen + plen).toString();

            if (uname !== PROXY_USER || pass !== PROXY_PASS) {
                // Reply: VER=1, STATUS=1 (failure)
                clientSocket.write(Buffer.from([0x01, 0x01]));
                clientSocket.end();
                return;
            }

            // Reply: VER=1, STATUS=0 (success)
            clientSocket.write(Buffer.from([0x01, 0x00]));

            clientSocket.once('data', (req) => {
                // Step 3: Parse request
                const cmd = req[1];
                const atyp = req[3];
                let addr, port;

                if (cmd !== 0x01) { // Only support CONNECT command
                    clientSocket.end();
                    return;
                }

                if (atyp === 0x01) { // IPv4
                    addr = req.subarray(4, 8).join('.');
                    port = req.readUInt16BE(8);
                } else if (atyp === 0x03) { // Domain name
                    const len = req[4];
                    addr = req.subarray(5, 5 + len).toString();
                    port = req.readUInt16BE(5 + len);
                } else if (atyp === 0x04) { // IPv6 (optional)
                    addr = req.subarray(4, 20).toString("hex").match(/.{1,4}/g).join(":");
                    port = req.readUInt16BE(20);
                } else {
                    clientSocket.end();
                    return;
                }

                // Step 4: Connect to target server
                const remoteSocket = net.createConnection({ host: addr, port: port }, () => {
                    // Success reply
                    const reply = Buffer.from([0x05, 0x00, 0x00, 0x01, 0, 0, 0, 0, 0, 0]);
                    clientSocket.write(reply);

                    console.log(`Proxy: ${clientSocket.remoteAddress}:${clientSocket.remotePort} -> ${addr}:${port}`);

                    // Pipe traffic
                    clientSocket.pipe(remoteSocket);
                    remoteSocket.pipe(clientSocket);
                });

                remoteSocket.on('error', () => {
                    // Failure reply
                    const reply = Buffer.from([0x05, 0x01, 0x00, 0x01, 0, 0, 0, 0, 0, 0]);
                    clientSocket.write(reply);
                    clientSocket.end();
                });
            });
        });
    });

    clientSocket.on('error', (err) => {
        console.error('Client Socket Error:', err.message);
    });
});

server.listen(PORT, () => {
    console.log(`SOCKS5 proxy server listening on port ${PORT}`);
});
