const _ = require('lodash');
const dummy = (blogs) => {
   return 1;
}

const totalLikes = (blogs) => {
    return blogs.reduce((likes, blog) => likes + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
    blogs.sort((a, b) => b.likes - a.likes);
    return blogs[0];
}

const mostBlogs = (blogs) => {
    const author = _(blogs)
        .countBy('author')
        .toPairs()
        .maxBy(([author, count]) => count);

    return {'author': author[0], blogs: author[1]};
}

const mostLikes = (blogs) => {
    const author = _(blogs)
        .groupBy('author')
        .mapValues(blogs => _.sumBy(blogs, 'likes'))
        .toPairs()
        .maxBy(([author, totalLikes]) => totalLikes)

    return {'author': author[0], likes: author[1]};
}

module.exports = {
    dummy,
    totalLikes,
    favoriteBlog,
    mostBlogs,
    mostLikes
}