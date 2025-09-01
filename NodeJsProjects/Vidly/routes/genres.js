const { Genre, validateGenre } = require("../models/genre");
const express = require("express");
const _ = require("lodash");
const admin = require("../middleware/admin");
const auth = require("../middleware/auth");
const config = require("config");

const router = express.Router();

// GET / - Fetch all genres
router.get("/", async (req, res) => {
  console.log(config.get("db"));
  const genres = await Genre.find();
  if (genres.length === 0)
    return res.status(200).send({ message: "No genres found" });
  res.status(200).send(genres);
});

// GET /:id - Fetch a genre by ID
router.get("/:id", async (req, res) => {
  const genre = await Genre.findById(req.params.id);
  if (!genre) return res.status(404).send({ message: "Genre not found" });
  res.status(200).send(_.pick(genre, ["_id", "name"]));
});

router.post("/", async (req, res) => {
  const { error } = validateGenre(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let genre = new Genre({
    name: req.body.name,
  });

  genre = await genre.save();
  res.status(201).send(genre);
});

router.delete("/:id", [auth, admin], async (req, res) => {
  const genre = await Genre.findByIdAndDelete(req.params.id);
  if (!genre) return res.status(404).send("Genre Not Found");

  res.status(200).send({ message: "Genre deleted successfully", genre });
});

router.put("/:id", async (req, res) => {
  const genre = await Genre.findByIdAndUpdate(
    req.params.id,
    {
      name: req.body.name,
    },
    { new: true }
  );
  if (!genre) return req.status(404).send("Genre not found");

  return res.status(201).send({ message: "Genre updated Succesfully", genre });
});

module.exports = router;
