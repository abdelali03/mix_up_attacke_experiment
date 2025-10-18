require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

// Simulierte Benutzer-Datenbank
const users = [
  { id: 1, username: "alice", password: "password123" },
  { id: 2, username: "bob", password: "secure456" },
];

// Temporäre Speicher für Authorization Codes
const authCodes = new Map();

// Route 1: Authorization Code anfordern
app.post("/authorize", (req, res) => {
  const { username, password, redirectUri } = req.body;

  // Benutzer authentifizieren
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Authorization Code generieren
  const authCode = crypto.randomBytes(16).toString("hex");
  authCodes.set(authCode, { userId: user.id, redirectUri });

  // Authorization Code zurückgeben
  res.json({ authorizationCode: authCode });
});

// Route 2: Access Token mit Authorization Code anfordern
app.post("/token", (req, res) => {
  const { authorizationCode, redirectUri } = req.body;

  // Authorization Code validieren
  const authData = authCodes.get(authorizationCode);
  if (!authData || authData.redirectUri !== redirectUri) {
    return res
      .status(400)
      .json({ error: "Invalid authorization code or redirect URI" });
  }

  // Access Token generieren
  const token = jwt.sign({ userId: authData.userId }, JWT_SECRET, {
    expiresIn: "1h",
  });

  // Authorization Code ungültig machen
  authCodes.delete(authorizationCode);

  // Access Token zurückgeben
  res.json({ accessToken: token });
});

// Route 3: Geschützte Ressource
app.get("/profile", authenticateToken, (req, res) => {
  const user = users.find((u) => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ id: user.id, username: user.username });
});

// Middleware: Token verifizieren
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
}

// Server starten
app.listen(PORT, () => {
  console.log(`HIDP-Server läuft auf http://localhost:${PORT}`);
});
