const blogRouter = require('express').Router()
const Blog = require("../models/blog");


blogRouter.get('/', async (request, response) => {
    const blogs = await  Blog.find({}).populate('user', { username: 1, name: 1 });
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

    if (!request.user) {
        return response.status(401).json({ error: 'UserId missing or not valid' })
    }

    const user = request.user;

    if (!body.likes) {
        body.likes = 0;
    }

    body.user = user._id;

    const blog = new Blog(body);
    const savedBlog = await blog.save();

    user.blogs = user.blogs.concat(savedBlog._id)
    await user.save()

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
    if (!request.user) {
        return response.status(401).json({ error: 'UserId missing or not valid' })
    }

    const user = request.user;

    const blog = await Blog.findById(request.params.id);

    if (!blog) {
        return response.status(404).end();
    }

    if (blog.user && blog.user.toString() === user._id.toString() ) {
        await Blog.deleteOne(blog);
        return response.status(204).end()
    }

    return response.status(400).json({ error: 'The user cannot perform this operation' })
})

module.exports = blogRouter