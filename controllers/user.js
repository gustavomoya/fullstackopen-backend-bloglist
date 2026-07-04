const userRouter = require('express').Router()
const User = require("../models/user");
const bcrypt = require('bcrypt')


userRouter.get('/', async (request, response) => {
    const users = await  User.find({}).populate('blogs', {
        title: 1,
        author: 1,
        url: 1,
        likes: 1
    });
    response.json(users)
})

userRouter.get('/:id', async (request, response) => {
    const user = await User.findById(request.params.id)
    if (user) {
        response.json(user)
    } else {
        response.status(404).end()
    }
})

userRouter.post('/', async (request, response) => {
    const { username, name, password } = request.body

    if (!password ) {
        return response.status(400).json({ error: 'The password is required' })
    }
    if (password.length < 3) {
        return response.status(400).json({ error: 'The password must have at least 3 characters' })
    }

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    const user = new User({
        username,
        name,
        passwordHash,
    })

    const savedUser = await user.save()

    response.status(201).json(savedUser)
})

module.exports = userRouter