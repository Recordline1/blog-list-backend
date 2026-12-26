const assert = require("node:assert");
const { test, after, beforeEach, describe } = require("node:test");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const helper = require("./test_helper");

const api = supertest(app);

describe("when there is initially one user at db", () => {
  beforeEach(async () => {
    await User.deleteMany({});

    const passwordHash = await bcrypt.hash("sekret", 10);
    const user = new User({ username: "root", passwordHash });

    await user.save();
  });

  test("creation succeeds with a fresh username", async () => {
    const usersAtStart = await helper.usersInDb();

    const newUser = {
      username: "mluukkai",
      name: "Matti Luukkainen",
      password: "salainen",
    };

    await api
      .post("/api/users")
      .send(newUser)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    const usersAtEnd = await helper.usersInDb();
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1);

    const usernames = usersAtEnd.map((u) => u.username);
    assert(usernames.includes(newUser.username));
  });
  test("creation fails with proper statuscode and message if username already taken", async () => {
    const usersAtStart = await helper.usersInDb();

    const newUser = {
      username: "root",
      name: "Superuser",
      password: "salainen",
    };

    const result = await api
      .post("/api/users")
      .send(newUser)
      .expect(400)
      .expect("Content-Type", /application\/json/);

    const usersAtEnd = await helper.usersInDb();
    assert(result.body.error.includes("expected `username` to be unique"));

    assert.strictEqual(usersAtEnd.length, usersAtStart.length);
  });
  test("creation fails with 400 if password is too short", async () => {
    const usersAtStart = await helper.usersInDb();

    const result = await api
      .post("/api/users")
      .send({ username: "newuser", name: "New", password: "ab" })
      .expect(400);

    assert(result.body.error.includes("password"));

    const usersAtEnd = await helper.usersInDb();
    assert.strictEqual(usersAtEnd.length, usersAtStart.length);
  });
  test("creation fails with 400 if username is too short", async () => {
    const usersAtStart = await helper.usersInDb();

    const result = await api
      .post("/api/users")
      .send({ username: "ab", name: "New", password: "validpassword" })
      .expect(400);

    assert(result.body.error.includes("username"));

    const usersAtEnd = await helper.usersInDb();
    assert.strictEqual(usersAtEnd.length, usersAtStart.length);
  });
  test("create blog if user is not logged in fails with 401", async () => {
    const newBlog = {
      title: "Test Blog",
      author: "Test Author",
      url: "https://test-url.com",
      likes: 0,
    };

    await api.post("/api/blogs").send(newBlog).expect(401);
  });
});

after(async () => {
  await mongoose.connection.close();
});
