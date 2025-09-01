const express = require("express");
require("express-async-errors");
const app = express();

// const config = require("config");

// const db = "mongodb://localhost:27017/Vidly";
// const genres = require("./routes/genres");
// const movies = require("./routes/movies");
// const users = require("./routes/users");
// const customers = require("./routes/customers");
// const rentals = require("./routes/rentals");
// const error = require("./middleware/error");

// mongoose
//   .connect("mongodb://localhost/Vidly_p")
//   .then(() => {
//     console.log(`Succesfully Connected to database`);
//   })
//   .catch(() => {
//     console.log("Not connected");
//   });

// app.use(express.json());
// app.use("/api/genres", genres);
// app.use("/api/movies", movies);
// app.use("/api/users", users);
// app.use("/api/customers", customers);
// app.use("/api/rentals", rentals);
// app.use(error);

require("./start/logging")();
require("./start/routes")(app);
require("./start/database")();
require("./start/config")();
require("./start/validations")();

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server is listening in port ${port}`);
});
