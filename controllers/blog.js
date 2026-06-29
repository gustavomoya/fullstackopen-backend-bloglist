const blogRouter = require('express').Router()
const Blog = require("../models/blog");


blogRouter.get('/', async (request, response) => {
    const blogs = await  Blog.find({});
    response.json(blogs)
})

blogRouter.get('/:id', async (request, response) => {
    const blog = await Blog.findById(request.params.id)
    if (blog) {
        response.json(blog)
    } else {
        response.status(404).end()
    }
})

blogRouter.post('/', async (request, response) => {
    const body = request.body;
    
    if (!body.likes) {
        body.likes = 0;
    }

    const blog = new Blog(body);
    const savedBlog = await blog.save();

    response.status(201).json(savedBlog);
})

blogRouter.put('/:id', async (request, response, next) => {
    const { likes } = request.body

    const blog = await Blog.findById(request.params.id);

    if (!blog) {
        return response.status(404).end();
    }

    blog.likes = likes;
    const updatedBlog = await blog.save();

    response.json(updatedBlog);
})

blogRouter.delete('/:id', async (request, response, next) => {
    await Blog.findByIdAndDelete(request.params.id);

    response.status(204).end()
})

module.exports = blogRouter