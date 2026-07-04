const mongoose = require('mongoose')

const blogSchema = new mongoose.Schema({
    title : {
        type: String,
        minLength: [3, 'The title must have at least 3 characters'],
        required: [true, 'The title is required']
    },
    author : {
        type: String,
        minLength: [3, 'The author must have at least 3 characters'],
        required: [true, 'The author is required']
    },
    url : {
        type: String,
        required: [true, 'The url is required']
    },
    likes: {
        type: Number,
        required: [true, 'The likes property is required']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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