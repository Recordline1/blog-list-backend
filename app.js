const express = require("express");
const mongoose = require("mongoose");
const { info, error } = require("./utils/logger");
const { MONGODB_URI } = require("./utils/config");
const {
  unknownEndpoint,
  errorHandler,
  requestLogger,
  tokenExtractor
} = require("./utils/middleware");
const blogRouter = require("./controllers/blog");
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')

const app = express();

mongoose
  .connect(MONGODB_URI, { family: 4 })
  .then(() => {
    info("Connected to MongoDB");
  })
  .catch((err) => {
    error("Error connecting to MongoDB:", err.message);
  });

app.use(express.json());
app.use(tokenExtractor);
app.use(requestLogger);
app.use("/api/blogs", blogRouter);
app.use("/api/login", loginRouter);
app.use("/api/users", usersRouter);
app.use(unknownEndpoint);
app.use(errorHandler);

module.exports = app;
