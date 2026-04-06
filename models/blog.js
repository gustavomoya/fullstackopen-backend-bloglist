const mongoose = require('mongoose')

const blogSchema = new mongoose.Schema({
    title : {
        type: String,
        minLength: [3, 'The name must have at least 3 characters'],
        required: [true, 'The name is required']
    },
    author : {
        type: String,
        minLength: [3, 'The name must have at least 3 characters'],
        required: [true, 'The name is required']
    },
    url : {
        type: String,
        minLength: [3, 'The name must have at least 3 characters'],
        required: [true, 'The name is required']
    },
    likes: {
        type: Number,
        required: [true, 'The phone number required']
    }
})

blogSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
    }
})

module.exports = mongoose.model('Blog', blogSchema)