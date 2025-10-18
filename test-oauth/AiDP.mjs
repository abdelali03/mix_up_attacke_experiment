import axios from "axios";
import express from "express";
import bodyParser from "body-parser";

const app = express();

// OAuth Configuration for AIdP
const CLIENT_ID = "your-client-id";
const CLIENT_SECRET = "your-client-secret";
const REDIRECT_URI = "http://example:3000/callback";
const HIdP_AUTHORIZATION_URL = "http://example:3001/authorize"; // HIdP Authorization URL
const HIdP_TOKEN_URL = "http://example:3001/token"; // HIdP Token Endpoint

let authorizationCode = "";
let accessToken = "";

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));

// Handle /authorize endpoint (forward to HIdP)
app.get("/authorize", (req, res) => {
  const { code } = req.query;

  if (code) {
    authorizationCode = code; // Store the received code
    res.send(`Authorization Code received: ${authorizationCode}`);
  } else {
    // Forward to HIdP if no code received
    const authorizationUrl = `${HIdP_AUTHORIZATION_URL}?
    response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;
    res.redirect(authorizationUrl);
  }
});

// Step 3: Token exchange on behalf of RP
app.post("/token", async (req, res) => {
  let { code, client_id, client_secret, redirect_uri, grant_type } = req.body;
  client_id = CLIENT_ID;
  client_secret = CLIENT_SECRET;
  if (code) {
    try {
      const response = await axios.post(
        HIdP_TOKEN_URL,
        new URLSearchParams({
          code: code,
          client_id,
          client_secret,
          redirect_uri,
          grant_type,
        }).toString()
      );
      accessToken = response.data.access_token; // Store the access token
      console.log("Access Token received from HIdP:", accessToken); // Log it
      res.send({ access_token: accessToken });
    } catch (error) {
      console.error("Error during token exchange with HIdP:", error.message);
      res.status(500).send("Error during token exchange with HIdP");
    }
  } else {
    console.log("Invalid authorization code received:", authorizationCode);
    res.status(400).send("Invalid authorization code");
  }
});

// Step 7: Endpoint to get the stored access token from AIdP
app.get("/accesstoken", (req, res) => {
  if (accessToken) {
    console.log("Access Token fetched successfully:", accessToken);
    res.send({ access_token: accessToken });
  } else {
    console.log("No access token found");
    res.status(400).send("No access token found");
  }
});

// NEW: Endpoint to access protected resources
app.get("/protected-resource", async (req, res) => {
  if (!accessToken) {
    console.log("No access token found to access protected resources");
    return res
      .status(400)
      .send("No access token found to access protected resources");
  }

  try {
    const resourceResponse = await axios.get("http://example:4000/user-data", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    console.log(
      "Protected resource fetched successfully:",
      resourceResponse.data
    );
    res.send(resourceResponse.data);
  } catch (error) {
    console.error("Error accessing protected resources:", error.message);
    res.status(500).send("Error accessing protected resources");
  }
});

// Start the AIdP server
app.listen(3002, () => {
  console.log("AIdP Server listening on http://example:3002");
});
