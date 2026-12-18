const Blog = require('../models/blog')
const User = require('../models/user')

const initialBlogs = [
  {
    title: "HTML is easy",
    author: "John Doe",
    url: "https://example.com/html-is-easy",
    likes: 0,
  },
  {
    title: "Browser can execute only JavaScript",
    author: "Jane Smith",
    url: "https://example.com/browser-javascript",
    likes: 5,
  },
  {
    title: "Test Blog",
    author: "Test User",
    url: "https://example.com/test-blog",
    likes: 10,
  },
];


const nonExistingId = async () => {
  const blog = new Blog({ title: "Non-existing blog", author: "Test User", url: "https://example.com/non-existing-blog", likes: 0 })
  await blog.save()
  await blog.deleteOne()

  return blog._id.toString()
}

const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs.map(blog => blog.toJSON())
}

const usersInDb = async () => {
  const users = await User.find({})
  return users.map(u => u.toJSON())
}

module.exports = {
  initialBlogs, nonExistingId, blogsInDb, usersInDb
}