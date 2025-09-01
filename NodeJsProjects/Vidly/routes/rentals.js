const { Rental, validateRental } = require("../models/rental");
const { Customer } = require("../models/customer");
const { Movie } = require("../models/movie");
const _ = require("lodash");
const express = require("express");
const router = express.Router();

router.get("/", async (req, res) => {
  const rentals = await Rental.find();
  if (!rentals.length)
    return res.status(404).send({ message: "No rental found" });

  res.status(200).send(rentals);
});

router.post("/", async (req, res) => {
  console.log("POST");
  const { error } = validateRental(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  const [customer, movie] = await Promise.all([
    Customer.findById(req.body.customerId),
    Movie.findById(req.body.movieId),
  ]);

  if (!customer) return res.status(404).send({ message: "Customer not found" });
  if (!movie) return res.status(404).send({ message: "Movie not found" });

  if (movie.numberInStock === 0)
    return res.status(400).send("Moview not in stock");

  let rental = new Rental({
    customer: _.pick(customer, ["_id", "name", "phone"]),
    movie: _.pick(movie, ["_id", "title", "dailyRentalRate"]),
  });

  await Movie.findByIdAndUpdate(movie._id, {
    numberInStock: movie.numberInStock - 1,
  });
  rental = await rental.save();
  res.status(201).send(rental);
});

// router.delete("/:id", async (req, res) => {
//   let rental = await Rental.findByIdAndDelete(req.params.id);
//   if (!rental) return res.status(404).send({ message: "rental not found" });

//   let movie = await Movie.findByIdAndUpdate(rental.movie._id, {
//     $inc: {
//       numberInStock: 1,
//     },
//   });

//   res.send({ rental, movie });
// });

module.exports = router;
