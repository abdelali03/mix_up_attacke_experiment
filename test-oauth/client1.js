const axios = require("axios");

axios
  .get("http://localhost:3000/authEP", {
    params: {
      client_id: "legit-client",
      redirect_uri: "http://legit-client/callback",
      state: "legit-state",
    },
  })
  .then((response) => console.log(response.data));
