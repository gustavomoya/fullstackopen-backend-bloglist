const {test, after, beforeEach, describe} = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const blogTestHelper = require('./blog_api_test_helper');

const api = supertest(app)

describe('when there is initially some blogs in db', () => {
    beforeEach(async () => {
        await Blog.deleteMany({})
        await Blog.insertMany(blogTestHelper.blogList)
    })


    test('blogs are returned as json', async () => {
        await api
            .get('/api/blogs')
            .expect(200)
            .expect('Content-Type', /application\/json/)
    })

    test('there are two blogs', async () => {
        const response = await api.get('/api/blogs')
        assert.strictEqual(response.body.length, blogTestHelper.blogList.length)
    })

    test('include property id', async () => {
        const response = await api.get('/api/blogs')
        const blog = response.body[0];

        assert(Object.keys(blog).includes('id'))
    })

    describe('viewing a specific blog', async () => {
        test('succeeds when data is equal', async () => {
            const blogsInDB = await blogTestHelper.blogsInDb()
            const blog = blogsInDB[blogsInDB.length - 1];

            const response = await api.get(`/api/blogs/${blog.id}`)
                .expect(200)
                .expect('Content-Type', /application\/json/);

            assert.deepStrictEqual(response.body, blog)
        })

        test('fails with statuscode 404 if the blog does not exist', async () => {
            const blogId = await blogTestHelper.nonExistingId();

            await api.get(`/api/blogs/${blogId}`)
                .expect(404);
        })
    });

    describe('adding a new blog', () => {
        test('a new blog can be added ', async () => {
            const newBlog = {
                title: "Node test",
                author: "John Doe",
                url: "https://website.com/",
                likes: 5,
            }

            await api.post('/api/blogs')
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)


            const blogsInDB = await blogTestHelper.blogsInDb()

            assert.strictEqual(blogsInDB.length, blogTestHelper.blogList.length + 1)

            const titles = blogsInDB.map((b) => b.title)
            assert(titles.includes('Node test'))
        })

        test('property likes equal 0', async () => {
            const newBlog = {
                title: "HTML is easy",
                author: "John Doe",
                url: "https://mywebsite.com/",
            }

            await api.post('/api/blogs')
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const blogsInDB = await blogTestHelper.blogsInDb()
            const lastBlog = blogsInDB.filter(b => b.title === "HTML is easy");

            assert.strictEqual(lastBlog[0].likes, 0)
        })

        test('blog without title or url is not added', async () => {
            const blogs = await blogTestHelper.blogsInDb()

            let newBlog = {
                author: "John Doe",
                url: "https://mywebsite.com/",
                likes: 10
            }

            await api.post('/api/blogs').send(newBlog).expect(400)

            let currentBlogs = await blogTestHelper.blogsInDb()

            assert.strictEqual(blogs.length, currentBlogs.length)

            newBlog = {
                title: "HTML is easy",
                author: "John Doe",
                likes: 10
            }

            await api.post('/api/blogs').send(newBlog).expect(400)

            currentBlogs = await blogTestHelper.blogsInDb()

            assert.strictEqual(blogs.length, currentBlogs.length)
        })
    });

    describe('delete a blog', () => {
        test('delete a blog successfully', async () => {
            let blogs = await blogTestHelper.blogsInDb()
            let blog = blogs[blogs.length - 1];

            await api.delete(`/api/blogs/${blog.id}`).expect(204)

            let currentBlogs = await blogTestHelper.blogsInDb()

            const titles = currentBlogs.map((b) => b.title)
            assert(!titles.includes(blog.title))

            assert.strictEqual(currentBlogs.length, blogs.length - 1)
        })
    })

    describe('update a blog', () => {
        test('update total likes', async () => {
            let blogs = await blogTestHelper.blogsInDb();
            let blog = blogs[blogs.length - 1];

            const response = await api.put(`/api/blogs/${blog.id}`).send({likes: 100}).expect(200);

            assert.strictEqual(response.body.likes, 100)
        })
    })
});

after(async () => {
    await mongoose.connection.close()
})