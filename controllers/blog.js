const Blog = require("../model/blog");
const blogRouter = require("express").Router();

blogRouter.get("/", async (request, response) => {
  const blogs = await Blog.find({});
  response.status(200).json(blogs);
});

blogRouter.post("/", async (request, response) => {

  if (!request.body.title || !request.body.url) {
    return response.status(400).json({ error: "title or url missing" });
  }
  
  const blog = new Blog(request.body);

  const result = await blog.save();
  response.status(201).json(result);
});

module.exports = blogRouter;
