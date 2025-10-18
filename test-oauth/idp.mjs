import express from "express";
import bodyParser from "body-parser";
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));

// Store client credentials securely (you could also use environment variables)
const CLIENT_ID = "your-client-id";
const CLIENT_SECRET = "your-client-secret";

// Step 1: /authorize endpoint (user authentication and authorization code issuance)
app.get("/authorize", (req, res) => {
  const { client_id, redirect_uri } = req.query;

  if (client_id !== CLIENT_ID) {
    return res.status(400).send("Invalid client ID");
  }

  const authorizationCode = "validAuthorizationCode"; // Replace with actual code generation logic

  // Redirect back to the RP with the authorization code
  res.redirect(`${redirect_uri}?code=${authorizationCode}`);
});

// Step 2: /token endpoint (exchange authorization code for access token)
app.post("/token", (req, res) => {
  const { code, client_id, client_secret, redirect_uri, grant_type } = req.body;

  if (client_id !== CLIENT_ID || client_secret !== CLIENT_SECRET) {
    return res.status(400).send("Invalid client credentials");
  }

  if (grant_type !== "authorization_code") {
    return res.status(400).send("Invalid grant type");
  }

  if (code === "validAuthorizationCode") {
    // Generate an access token (normally this is a JWT or some secure token)
    const accessToken = "your-access-token"; // Replace with actual token generation logic
    res.json({ access_token: accessToken });
  } else {
    res.status(400).send("Invalid authorization code");
  }
});

const port = 3001;
app.listen(port, () => {
  console.log(`HIdP listening on http://localhost:${port}`);
});
