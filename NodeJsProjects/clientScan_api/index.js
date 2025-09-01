const express = require("express"); //loading express module
require("express-async-errors");
const app = express();

require("./start/database")(); //loading database module defined in start folder
require("./start/routes")(app); //loading routes module defined in start folder

const port = process.env.PORT || 3500; //if port not defined then use port 3500 by default
app.listen(port, () => {
  //listening server on port
  console.log(`Server running on port:${port}`);
});
