const Blog = require('../models/blog')
const User = require('../models/user')

const blogList = [
    {
        title: "React patterns",
        author: "Michael Chan",
        url: "https://reactpatterns.com/",
        likes: 7,
    }, {
        title: "Go To Statement Considered Harmful",
        author: "Edsger W. Dijkstra",
        url: "http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html",
        likes: 5,
    },
];

const nonExistingId = async () => {
    const blog = new Blog({
        title: "Node test",
        author: "John Doe",
        url: "https://website.com/",
        likes: 5,
    })
    await blog.save()

    await blog.deleteOne()

    return blog._id.toString()
}

const blogsInDb = async () => {
    const blogs = await Blog.find({})
    return blogs.map((blog) => blog.toJSON())
}

const usersInDb = async () => {
    const users = await User.find({});

    return users.map(user => user.toJSON())
}

const loginUser = async (user, password) => {
    const app = require("../app");
    const supertest = require('supertest')
    const api = supertest(app)

    const loginData = {
        "username": user,
        "password": password
    };
    const userLogin = await api.post('/api/login')
        .send(loginData)

    return userLogin.body.token;
}


module.exports = {
    blogList,
    nonExistingId,
    blogsInDb,
    usersInDb,
    loginUser
}