const {test, after, beforeEach, describe} = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const testHelper = require('./test_helper');
const User = require("../models/user");
const bcrypt = require("bcrypt");

const api = supertest(app)

describe('when there is initially some blogs in db', () => {
    beforeEach(async () => {
        await Blog.deleteMany({})
        await Blog.insertMany(testHelper.blogList)

        await User.deleteMany({})
        const passwordHash = await bcrypt.hash('password', 10)
        const user = new User({name: 'Root',  username: 'root', passwordHash })
        await user.save()
    })


    test('blogs are returned as json', async () => {
        await api
            .get('/api/blogs')
            .expect(200)
            .expect('Content-Type', /application\/json/)
    })

    test('there are two blogs', async () => {
        const response = await api.get('/api/blogs')
        assert.strictEqual(response.body.length, testHelper.blogList.length)
    })

    test('include property id', async () => {
        const response = await api.get('/api/blogs')
        const blog = response.body[0];

        assert(Object.keys(blog).includes('id'))
    })

    describe('viewing a specific blog', async () => {
        test('succeeds when data is equal', async () => {
            const blogsInDB = await testHelper.blogsInDb()
            const blog = blogsInDB[blogsInDB.length - 1];

            const response = await api.get(`/api/blogs/${blog.id}`)
                .expect(200)
                .expect('Content-Type', /application\/json/);

            assert.deepStrictEqual(response.body, blog)
        })

        test('fails with statuscode 404 if the blog does not exist', async () => {
            const blogId = await testHelper.nonExistingId();

            await api.get(`/api/blogs/${blogId}`)
                .expect(404);
        })
    });

    describe('adding a new blog', () => {
        test('a new blog can be added ', async () => {
            const authToken = await testHelper.loginUser("root", "password")

            const newBlog = {
                title: "Node test",
                author: "John Doe",
                url: "https://website.com/",
                likes: 5,
            }

            await api.post('/api/blogs')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)


            const blogsInDB = await testHelper.blogsInDb()

            assert.strictEqual(blogsInDB.length, testHelper.blogList.length + 1)

            const titles = blogsInDB.map((b) => b.title)
            assert(titles.includes('Node test'))
        })

        test('property likes equal 0', async () => {
            const authToken = await testHelper.loginUser("root", "password")

            const newBlog = {
                title: "HTML is easy",
                author: "John Doe",
                url: "https://mywebsite.com/",
            }

            await api.post('/api/blogs')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const blogsInDB = await testHelper.blogsInDb()
            const lastBlog = blogsInDB.filter(b => b.title === "HTML is easy");

            assert.strictEqual(lastBlog[0].likes, 0)
        })

        test('blog without title or url is not added', async () => {
            const authToken = await testHelper.loginUser("root", "password")

            const blogs = await testHelper.blogsInDb()

            let newBlog = {
                author: "John Doe",
                url: "https://mywebsite.com/",
                likes: 10
            }

            await api.post('/api/blogs')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newBlog)
                .expect(400)

            let currentBlogs = await testHelper.blogsInDb()

            assert.strictEqual(blogs.length, currentBlogs.length)

            newBlog = {
                title: "HTML is easy",
                author: "John Doe",
                likes: 10
            }

            await api.post('/api/blogs')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newBlog).expect(400)

            currentBlogs = await testHelper.blogsInDb()

            assert.strictEqual(blogs.length, currentBlogs.length)
        })

        test('adding a blog fails with status code 401 if the token is not present', async () => {
            const newBlog = {
                title: "API blog test",
                author: "John Doe",
                url: "https://website.com/",
                likes: 5,
            }

            await api.post('/api/blogs')
                .send(newBlog)
                .expect(401)
                .expect('Content-Type', /application\/json/)
        })
    });

    describe('delete a blog', () => {
        test('delete a blog successfully', async () => {
            const authToken = await testHelper.loginUser("root", "password")

            const newBlog = {
                title: "API blog test",
                author: "John Doe",
                url: "https://website.com/",
                likes: 5,
            }

            await api.post('/api/blogs')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newBlog)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            let blogs = await testHelper.blogsInDb()
            let blog = blogs[blogs.length - 1];

            await api
                .delete(`/api/blogs/${blog.id}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(204)

            let currentBlogs = await testHelper.blogsInDb()

            const titles = currentBlogs.map((b) => b.title)
            assert(!titles.includes(blog.title))

            assert.strictEqual(currentBlogs.length, blogs.length - 1)
        })
    })

    describe('update a blog', () => {
        test('update total likes', async () => {
            let blogs = await testHelper.blogsInDb();
            let blog = blogs[blogs.length - 1];

            const updatedBlog = {
                ...blog,
                likes: 100,
            }

            const authToken = await testHelper.loginUser("root", "password")

            const response = await api.put(`/api/blogs/${updatedBlog.id}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send(updatedBlog).expect(200);

            assert.strictEqual(response.body.likes, 100)
        })
    })
});

after(async () => {
    await mongoose.connection.close()
})