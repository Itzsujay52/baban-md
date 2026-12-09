
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("BABAN_MD Bot Server is Running!");
});

app.listen(PORT, () => {
  console.log(`BABAN_MD Server running on port ${PORT}`);
});
