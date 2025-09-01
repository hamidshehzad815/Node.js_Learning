const { Movie, validateMovie } = require("../models/movie");
const { Genre } = require("../models/genre");
const express = require("express");
const _ = require("lodash");
const router = express.Router();

router.get("/", async (req, res) => {
  let movies = await Movie.find();
  if (!movies.length) return res.status(404).send("No movie found");

  //   movies = movies.map((movie) => _.pick(movie, ["title", "genre.name"]));
  res.status(200).send(movies);
});

router.get("/:id", async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).send("Movie not found");

  res.status(200).send(movie);
});

router.post("/", async (req, res) => {
  const { error } = validateMovie(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  const genre = await Genre.findById(req.body.genreId);
  if (!genre) return res.status(400).send("Invalid genreId");

  let movie = new Movie({
    title: req.body.title,
    genre: {
      _id: genre._id,
      name: genre.name,
    },
    numberInStock: req.body.numberInStock,
    dailyRentalRate: req.body.dailyRentalRate,
  });

  movie = await movie.save();
  res.status(201).send({ message: "Movie created", movie });
});

router.delete("/:id", async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) res.status(404).send("Movie not found");

  res.status(200).send(movie);
});

router.put("/:id", async (req, res) => {
  //TODO
  let movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).send("Movie not Found");

  await Movie.updateOne(
    { _id: movie._id },
    {
      $set: {
        title: req.body.title || movie.title,
        numberInStock: req.body.numberInStock || movie.numberInStock,
        dailyRentalRate: req.body.dailyRentalRate || movie.dailyRentalRate,
      },
    },
    { runValidators: true }
  );

  return res.status(200).send({ message: "Movie updated" });
});
module.exports = router;
