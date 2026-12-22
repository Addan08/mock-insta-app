const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/user');
const Post = require('./models/post');

const seedData = async () => {

    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");

        const users = await User.insertMany([
            {
                name: "Ayesha",
                email: "ayesha@gmail.com",
                password: "123456"
            },
            {
                name: "Sara",
                email: "sara@gmail.com",
                password: "123456"
            },
            {
                name: "Zain",
                email: "zain@gmail.com",
                password: "123456"
            },
            {
                name: "Hania",
                email: "hania@gmail.com",
                password: "123456"
            }
        ]);

        const posts = [
            {
                userId: users[0]._id,
                image: "https://picsum.photos/id/1011/600/600",
                description: "Somewhere peaceful 🌿",
                hashtags: ["nature", "peace"]
            },
            {
                userId: users[1]._id,
                image: "https://picsum.photos/id/1025/600/600",
                description: "Little moments!",
                hashtags: ["life", "moments"]
            },
            {
                userId: users[2]._id,
                image: "https://picsum.photos/id/1040/600/600",
                description: "Weekend views.",
                hashtags: ["travel", "weekend"]
            },
            {
                userId: users[3]._id,
                image: "https://picsum.photos/id/106/600/600",
                description: "Nature is beautiful.",
                hashtags: ["nature", "photography"]
            }
        ];

        await Post.insertMany(posts);

        console.log("Sample users and posts created!");

        process.exit();

    } catch (error) {
        console.log(error);
        process.exit(1);
    }
};

seedData();