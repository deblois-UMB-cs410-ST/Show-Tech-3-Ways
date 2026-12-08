const express = require("express");

const app = express();

app.use(express.static("."));

app.listen(3000, _ => console.log(`Server is listening at: http://127.0.0.1:3000`));
