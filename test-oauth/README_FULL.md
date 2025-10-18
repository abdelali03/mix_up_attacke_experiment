# test-oauth — OAuth / OIDC demo ecosystem

This repository contains a small set of example servers and clients that demonstrate OAuth 2.0 / OpenID Connect flows and interactions. It is intended for learning, experimentation, and security demonstrations (the code is intentionally simple and not production ready).

Important: this demo assumes an entry in your hosts file that maps the hostname `example` to `127.0.0.1` (localhost). See the Setup section below for details.

## What is in this project

- `authorizationServer.js` — example Authorization Server (AuthZ) implementing an authorization endpoint and token endpoint.
- `attacker_server.js` / `attacker.js` — example attacker / malicious servers used to demonstrate attack scenarios.
- `client.js` / `client1.js` — example OAuth client applications (web client that requests authorization and a small request script).
- `protectedResource.js` / `protectedRes.mjs` — example Resource Server that protects an API using bearer tokens.
- `idp.mjs`, `AiDP.mjs`, `RP.mjs` — simple IdP / intermediary and relying party examples (ES module variants).
- `files/` — static HTML pages used by the example servers (authorization UI, client pages, etc.).
- `database.nosql` — small file used by the nosql in-memory/file DB used in examples.
- `package.json` — Node dependencies and project metadata.

## Quick concepts covered

- Authorization Code flow (authorization endpoint → user approval → token exchange).
- Resource server protecting endpoints with bearer tokens.
- Examples of safe and unsafe redirect URIs, and a few intentionally vulnerable configurations for testing.

## Prerequisites

- Node.js (14+ recommended). The project uses CommonJS and ES modules in different files; Node must support both (the `package.json` sets "type": "module").
- npm (or pnpm/yarn) to install dependencies.
- On Windows: edit `C:\\Windows\\System32\\drivers\\etc\\hosts` as Administrator and add an entry:

```powershell
# Add the following line to the end of the file (requires admin privileges):
127.0.0.1    example
```

This mapping is used because the sample servers use the host `example` (for clarity) instead of `localhost`.

## Install

Open a PowerShell terminal in the project root and run:

```powershell
npm install
```

If you prefer a single command that ensures dependencies for both CommonJS and ESM scripts, use the project's `package.json` as-is.

## Run the demo servers

Below are the main servers you can run. Open separate terminals for each process. The commands assume you are in the repository root.

PowerShell-friendly commands:

```powershell
# Authorization Server (AuthZ)
node authorizationServer.js

# Resource Server (example using CommonJS)
node protectedResource.js

# Example RP (relying party) implemented as an ES module
node RP.mjs

# HIdP (simple IdP implemented as ES module)
node idp.mjs

# AIdP (intermediary IdP / attacker-like behavior)
node AiDP.mjs

# Example attacker server (if you want to run it)
node attacker_server.js
# or the other attacker demo (attacker.js)
node attacker.js
```

Notes:
- Some files are CommonJS (use `require`) and others are ESM (`import`). The repo sets `"type": "module"` so Node will treat `.mjs` files as ES modules and `.js` files as ESM only when explicitly written that way. If you see syntax errors, try running the `.js` files with `node` (they should work) or rename files consistently. The included files were provided as examples and may mix styles.

## Demo flows and useful endpoints

1. Open the IdP selection page in your browser:

   - `http://example:3000/idp.html` (or open the file `idp.html` directly) — choose an IdP and start the login.

2. Authorization Server (AuthZ):

   - Authorization endpoint: `http://example:9001/authorize`
   - Token endpoint: `http://example:9001/token`
   - UI and static files: served from `files/authorizationServer` when the server is running.

3. Resource Server (produce API):

   - Produce API (protected): `http://example:9002/produce`

4. Relying Party (RP) / Client:

   - Example RP listening at `http://example:3000` (see `RP.mjs`). It provides `/login` to initiate login and `/callback` to receive the authorization code.

5. Simple IdP (HIdP):

   - HIdP authorization: `http://example:3001/authorize`
   - HIdP token: `http://example:3001/token`

6. AIdP (intermediary):

   - AIdP authorization: `http://example:3002/authorize` (forwards to HIdP in some flows)
   - AIdP token exchange and proxy endpoints: `AiDP.mjs` exposes endpoints like `/token`, `/accesstoken`, and `/protected-resource` in its example usage.

7. Attacker examples:

   - `attacker_server.js` and `attacker.js` are example malicious servers demonstrating attacker-controlled endpoints; only run these in a safe testing environment.

## How to test the flow (simple)

1. Ensure the hosts file includes `127.0.0.1 example`.
2. Start the Authorization Server: `node authorizationServer.js` (listens on `example:9001`).
3. Start the Resource Server: `node protectedResource.js` (listens on `example:9002`).
4. Start the HIdP: `node idp.mjs` (listens on `example:3001`).
5. Start the RP (relying party): `node RP.mjs` (listens on `example:3000`).
6. From a browser, open `http://example:3000/login` or open `idp.html` to pick an IdP. Follow the redirect to the IdP, approve the request, and watch logs for the token exchange.

## Development and debugging tips

- The example servers log output to the console. Watch each terminal for incoming requests, tokens generated, and errors.
- If you get CORS or network errors, double-check the hosts file entry and that each service is listening on the expected port/host.
- The project uses `nosql` for a simple token store persisted to `database.nosql`. If you want a clean start, delete or clear `database.nosql`.

## Security notice

This repository is for educational/demo purposes only. The implementations are intentionally simplified. Do NOT use this code in production. Notable insecure/omitted items:

- Tokens are not JWT-signed (in most examples) and are stored in plaintext.
- No HTTPS / TLS — everything is HTTP.
- Client secrets and credentials are hard-coded in example files.
- No CSRF or PKCE protections in several flows.

Use this project only in an isolated/local environment.

## Contributing

Contributions are welcome — open an issue or submit a PR. If you add new flows, please document them in this README.

## License

This example repo has no explicit license; consult the project owner before using it elsewhere.
