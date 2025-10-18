🛡️ OAuth 2.0 Mix-Up Attack Demonstration

This project demonstrates the Mix-Up Attack against the OAuth 2.0 Authorization Framework, using a practical multi-server setup with Node.js (Express).
It illustrates how attackers can exploit weaknesses in OAuth 2.0 implementations by confusing the identity of the authorization server (IdP) — and how such attacks can be detected or mitigated.

📘 Overview

In OAuth 2.0, a client application (RP) relies on a trusted identity provider (HIdP) to authenticate users and issue access tokens.
However, in a Mix-Up Attack, an attacker manipulates the flow (often through an intercepted request, e.g. via Burp Suite) so that the client interacts with a malicious identity provider (AIdP) instead of the legitimate one.

⚔️ Attack Summary

The user selects the legitimate HIdP.

The attacker intercepts the request and swaps it with AIdP.

The client unknowingly sends its authorization code to AIdP.

AIdP forwards the code to HIdP, retrieves a valid token, and uses it to access protected resources.

The attacker gains unauthorized access to the victim’s data.

🧩 Project Components
File Description
RP.mjs Relying Party (client application) that initiates OAuth login and handles callbacks.
idp.mjs Honest Identity Provider (HIdP) — the legitimate authorization server.
AiDP.mjs Attacker Identity Provider (AIdP) — malicious authorization server used in the Mix-Up attack.
authorizationServer.js OAuth Authorization Server (legitimate) implementation.
attacker_server.js Modified authorization server simulating attacker-controlled environment.
attacker.js Simulated attacker service with token issuance and protected resource endpoint.
client.js Example OAuth client implementing code and token flows.
Oauth_mix-up-attacke.pdf Detailed academic report explaining theory, flow diagrams, and mitigation techniques.
⚙️ System Architecture
+----------------------+ +----------------------+ +----------------------+
| Relying Party |<-----> | Honest IdP (HIdP) |<-----> | Resource Server |
| (RP.mjs - port 3000) | | (idp.mjs - port 3001)| | (simulated) |
+----------------------+ +----------------------+ +----------------------+
|
| (intercepted via Burp Suite)
v
+----------------------+
| Attacker IdP (AIdP) |
| (AiDP.mjs - port 3002)|
+----------------------+

🧠 How the Mix-Up Attack Works

RP → HIdP: User selects “Login with HIdP”.

Burp Suite interception: The attacker changes idp=hidp to idp=aidp.

RP → AIdP: The client now sends requests to the attacker’s IdP.

AIdP → HIdP: AIdP forwards the request to the real IdP to obtain a legitimate authorization code.

RP → AIdP (Token Request): RP sends code and credentials to AIdP.

AIdP → HIdP: AIdP exchanges the code for a valid access token.

AIdP → Protected Resource: Attacker now has access to victim data.

🧪 Setup and Execution

1. Clone the Repository
   git clone https://github.com/<your-repo>/oauth-mixup-demo.git
   cd oauth-mixup-demo

2. Install Dependencies
   npm install

3. Start Each Server in a Separate Terminal
   Server File Port
   Relying Party RP.mjs 3000
   Honest IdP idp.mjs 3001
   Attacker IdP AiDP.mjs 3002
   Legitimate Auth Server authorizationServer.js 9001
   Attacker Auth Server attacker_server.js 9003
   OAuth Client Simulation client.js 9000

Example:

node RP.mjs
node idp.mjs
node AiDP.mjs
node authorizationServer.js
node attacker_server.js
node client.js

🧰 Demonstration with Burp Suite

Start Burp Suite and configure your browser proxy (e.g., 127.0.0.1:8080).

Navigate to the RP login page:
http://example:3000/login?idp=hidp

Intercept the request and modify:

idp=hidp → idp=aidp

Forward the modified request.

Observe how the authorization code and access token are exchanged via the malicious IdP.

🧾 Expected Outcome

RP believes it is communicating with HIdP but is instead interacting with AIdP.

AIdP successfully retrieves and stores the victim’s access token.

Using that token, AIdP can fetch data from protected endpoints (simulated via /protected-resource).

🛡️ Mitigation Techniques

According to the research paper:

Issuer Validation — Clients must verify that the token issuer (iss) matches the expected IdP.

PKCE (Proof Key for Code Exchange) — Prevents code interception or reuse.

State and Nonce Enforcement — Detects unauthorized request mixing.

Client Metadata Binding — Explicit mapping between client_id and authorization server.

🧑‍🔬 References

Daniel Fett, Ralf Küsters, Guido Schmitz — A Comprehensive Formal Security Analysis of OAuth 2.0 (ACM CCS 2016)

IETF Draft: OAuth 2.0 Mix-Up Mitigation (2016)

OWASP OAuth 2.0 Security Cheat Sheet (2024)

Abdelali EL Amine — Sicherheitsrisiken in OAuth 2.0: Eine detaillierte Analyse der Mix-Up Attacke, Hochschule Bonn-Rhein-Sieg, 2024

Oauth_mix-up-attacke

🧾 License

This project is provided for educational and security research purposes only.
Do not use it to target real systems without explicit permission.
