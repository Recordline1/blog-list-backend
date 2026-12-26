
const Blog = require("../models/blog");
const blogRouter = require("express").Router();
const { userExtractor } = require("../utils/middleware");


blogRouter.get("/", async (request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });
  response.status(200).json(blogs);
});

blogRouter.post("/",userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body;
  const user = request.user;
 
  const newBlog = new Blog({
    title: title,
    author: author,
    url: url,
    likes: likes,
    user: user._id,
  });

  const savedBlog = await newBlog.save();
  user.blogs = user.blogs.concat(savedBlog._id);
  await user.save();
  response.status(201).json(savedBlog);
});

blogRouter.get("/:id", async (request, response) => {
  const blog = await Blog.findById(request.params.id);
  if (blog) {
    response.status(200).json(blog);
  } else {
    response.status(404).end();
  }
});

blogRouter.delete("/:id",userExtractor, async (request, response) => { 

  const blog = await Blog.findById(request.params.id);
  if (!blog) {
    return response.status(404).json({ error: "blog not found" });
  }

  if (!blog.user || blog.user.toString() !== request.user.id) {
    return response.status(403).json({ error: "unauthorized to delete this blog" });
  }
  await blog.deleteOne();
  response.status(204).end();
});

blogRouter.put("/:id", async (request, response) => {
  const { likes } = request.body;
  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,
    { likes },
    { returnDocument: "after", runValidators: true },
  );

  if (updatedBlog) {
    response.status(200).json(updatedBlog);
  } else {
    response.status(404).end();
  }
});

module.exports = blogRouter;
