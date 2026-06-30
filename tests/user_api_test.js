const {test, after, beforeEach, describe} = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const bcrypt = require('bcrypt')
const testHelper = require('./test_helper');

const api = supertest(app)
describe('when there is initially one user at db', () => {
    beforeEach(async () => {
        await User.deleteMany({})

        const passwordHash = await bcrypt.hash('password', 10)
        const user = new User({name: 'Root',  username: 'root', passwordHash })

        await user.save()
    })

    describe('check existing users', () => {
        test('users are returned as json', async () => {
            await api
                .get('/api/users')
                .expect(200)
                .expect('Content-Type', /application\/json/)
        })

        test('all users are returned', async () => {
            const users = await testHelper.usersInDb()

            const response = await api.get('/api/users')
            assert.strictEqual(response.body.length, users.length)
        })
    })

    describe('adding a new user', () => {
        test('adding an user successfully with a fresh username', async () => {
            const users = await testHelper.usersInDb()

            const newUser = {
                username: 'johndoe',
                name: 'John Doe',
                password: 'password'
            }

            await api.post('/api/users')
                .send(newUser)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const userList = await testHelper.usersInDb()
            assert.strictEqual(userList.length, users.length + 1)

            const usernames = userList.map(u => u.username)
            assert(usernames.includes(newUser.username))
        })

        test('adding an user fails if the username is already taken', async () => {
            const users = await testHelper.usersInDb()

            const newUser = {
                username: users[0].username,
                name: 'Matt Doe',
                password: 'password'
            }

            const result = await api.post('/api/users')
                .send(newUser)
                .expect(400)
                .expect('Content-Type', /application\/json/)

            const userList = await testHelper.usersInDb()

            assert(result.body.error.includes('expected `username` to be unique'))

            assert.strictEqual(userList.length, users.length)
        })
    });
});

after(async () => {
    await mongoose.connection.close()
})
