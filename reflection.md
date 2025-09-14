While building this project, I learned about the SOCKS5 protocol flow:

1.Client greeting and authentication method negotiation.
2.Username/password authentication handshake.
3.Handling CONNECT requests for TCP tunneling.
4.Forwarding traffic between client and destination.

Debugging was done using curl with the socks5h flag.
At first, authentication failed because Windows environment variables (USERNAME) conflicted with my code.
I fixed this by renaming variables to PROXY_USER and PROXY_PASS.

If I had more time, I would:

Add support for UDP ASSOCIATE and BIND commands.
Implement async/await style with better error handling.
Add unit tests and Docker support for easier deployment.