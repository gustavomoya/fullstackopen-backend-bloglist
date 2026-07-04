const logger = require('./logger')
const jwt = require('jsonwebtoken')
const User = require("../models/user");

const requestLogger = (request, response, next) => {
    logger.info('Method:', request.method)
    logger.info('Path:  ', request.path)
    logger.info('Body:  ', request.body)
    logger.info('---')
    next()
}


// const morgan  = require('morgan')
// morgan.token('body', (req) => JSON.stringify(req.body))
// const requestLogger2 = morgan(':method :url :status :res[content-length] :response-time ms :body');

const unknownEndpoint = (request, response) => {
    response.status(404).send({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
    logger.error(error.message)

    if (error.name === 'CastError') {
        return response.status(400).send({ error: 'malformed id' })
    } else if (error.name === 'ValidationError') {
        return response.status(400).json({ error: error.message })
    } else if (error.name === 'MongoServerError' && error.message.includes('E11000 duplicate key error')) {
        return response.status(400).json({ error: 'expected `username` to be unique' })
    }

    next(error)
}

const tokenExtractor  = (request, response, next) => {
    const authorization = request.get('authorization')
    request.token = null;
    if (authorization && authorization.startsWith('Bearer ')) {
        request.token = authorization.replace('Bearer ', '');
    }
    next();
}

const userExtractor = async (request, response, next) => {
    request.user = null;
    if (request.token) {
        const decodedToken = jwt.verify(request.token, process.env.SECRET)

        if (decodedToken.id) {
            const user = await User.findById(decodedToken.id)
            if (user) {
                request.user = user
            }
        }
    }
    next();
}

module.exports = {
    requestLogger,
    unknownEndpoint,
    errorHandler,
    // requestLogger2
    tokenExtractor,
    userExtractor
}