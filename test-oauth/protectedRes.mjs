import express from "express";

const resourceServer = express();

// Middleware to verify Access Token
resourceServer.use((req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send("Authorization header missing");
  }

  const token = authHeader.split(" ")[1]; // "Bearer <token>"

  // Fake token validation (you would typically verify this against an IdP)
  if (token === "your-access-token") {
    next(); // Token is valid, proceed
  } else {
    return res.status(403).send("Invalid or expired Access Token");
  }
});

// Protected Resource Endpoint
resourceServer.get("/user-data", (req, res) => {
  // Mocked protected data
  res.json({
    id: 12345,
    name: "John Doe",
    email: "john.doe@example.com",
  });
});

// Start Resource Server
resourceServer.listen(4000, () => {
  console.log("Resource Server listening on http://example:4000");
});
