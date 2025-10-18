import axios from "axios";
import express from "express";
import bodyParser from "body-parser";

const app = express();

// OAuth Configuration
const CLIENT_ID = "your-client-id";
const CLIENT_SECRET = "your-client-secret";
const REDIRECT_URI = "http://example:3000/callback";

// IdP URLs
const HIdP_AUTHORIZATION_URL = "http://example:3001/authorize";
const AIdP_AUTHORIZATION_URL = "http://example:3002/authorize";
const HIdP_TOKEN_URL = "http://example:3001/token";
const AIdP_TOKEN_URL = "http://example:3002/token";
// Allowed Identity Providers
const allowedIdPs = ["hidp", "aidp", "google", "facebook"];
let chosenIdP = "";
app.use(bodyParser.urlencoded({ extended: true }));
// Handle login request
app.get("/login", (req, res) => {
  const idp = req.query.idp;
  // Validate if the provided IdP is in the allowed list
  if (!allowedIdPs.includes(idp)) {
    return res.status(400).send("Invalid IdP choice");
  }
  chosenIdP = idp;
  // Determine the authorization URL
  let authorizationUrl;
  if (chosenIdP === "hidp") {
    authorizationUrl = `${HIdP_AUTHORIZATION_URL}?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;
  } else if (chosenIdP === "aidp") {
    authorizationUrl = `${AIdP_AUTHORIZATION_URL}?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;
  } else {
    return res.status(400).send("IdP not implemented yet");
  }
  // Redirect to the chosen IdP's authorization URL
  res.redirect(authorizationUrl);
});

// Handle OAuth callback
app.get("/callback", async (req, res) => {
  const { code } = req.query;

  // Determine the appropriate token URL based on the chosen IdP
  const tokenUrl = chosenIdP === "hidp" ? HIdP_TOKEN_URL : AIdP_TOKEN_URL;

  try {
    const response = await axios.post(
      tokenUrl,
      new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }).toString()
    );

    const accessToken = response.data.access_token;
    res.send(`Access Token: ${accessToken}`);
  } catch (error) {
    res.status(500).send("Error during token exchange");
  }
});

app.listen(3000, () => {
  console.log("RP Server listening on http://example:3000");
});
