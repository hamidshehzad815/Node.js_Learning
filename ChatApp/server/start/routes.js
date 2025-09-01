import express from "express";

const setupRoutes = (app) => {
  app.use(express.json());
  app.use("/");
};

export default setupRoutes;
