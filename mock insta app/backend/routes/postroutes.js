const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/post');
const User = require('../models/user');
const Share = require('../models/share');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const populatePost = (query) => query
    .populate('userId', 'name profilePicture')
    .populate('comments.userId', 'name profilePicture')
    .populate('comments.replies.userId', 'name profilePicture');

router.post('/create', upload.single('image'), async (req, res) => {
    try {
        const { userId, description, hashtags } = req.body;
        if (!req.file) return res.status(400).json({ message: 'Please select an image' });
        const post = await Post.create({
            userId,
            image: '/uploads/' + req.file.filename,
            description,
            hashtags: hashtags ? hashtags.split(',').map(tag => tag.trim()).filter(Boolean) : []
        });
        res.status(201).json({ message: 'Post created successfully', post });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/all', async (req, res) => {
    try {
        const posts = await populatePost(Post.find().sort({ createdAt: -1 }));
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/like/:postId', async (req, res) => {
    try {
        const { userId } = req.body;
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const alreadyLiked = post.likes.some(id => id.toString() === userId);
        if (alreadyLiked) post.likes.pull(userId);
        else post.likes.push(userId);
        await post.save();
        res.json({ message: alreadyLiked ? 'Like removed' : 'Post liked', likes: post.likes.length, liked: !alreadyLiked });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/comment/:postId', async (req, res) => {
    try {
        const { userId, text } = req.body;
        if (!text?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        post.comments.push({ userId, text: text.trim() });
        await post.save();
        const updatedPost = await populatePost(Post.findById(post._id));
        res.json({ message: 'Comment added successfully', comments: updatedPost.comments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/comment/:postId/:commentId/reply', async (req, res) => {
    try {
        const { userId, text } = req.body;
        if (!text?.trim()) return res.status(400).json({ message: 'Reply cannot be empty' });
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comment = post.comments.id(req.params.commentId);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        comment.replies.push({ userId, text: text.trim() });
        await post.save();
        const updatedPost = await populatePost(Post.findById(post._id));
        res.json({ message: 'Reply added successfully', comments: updatedPost.comments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/users/:userId', async (req, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.params.userId } }).select('name email profilePicture');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/share/:postId', async (req, res) => {
    try {
        const { senderId, recipientIds } = req.body;
        if (!Array.isArray(recipientIds) || recipientIds.length === 0) {
            return res.status(400).json({ message: 'Select at least one person' });
        }
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const uniqueIds = [...new Set(recipientIds.map(String))].filter(id => id !== String(senderId));
        const validUsers = await User.find({ _id: { $in: uniqueIds } }).select('_id');
        if (!validUsers.length) return res.status(400).json({ message: 'No valid recipients selected' });
        await Share.insertMany(validUsers.map(recipient => ({ postId: post._id, senderId, recipientId: recipient._id })));
        res.status(201).json({ message: `Post shared with ${validUsers.length} user(s)` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/shared/:userId', async (req, res) => {
    try {
        const shares = await Share.find({ recipientId: req.params.userId })
            .populate('senderId', 'name profilePicture')
            .populate({ path: 'postId', populate: [
                { path: 'userId', select: 'name profilePicture' },
                { path: 'comments.userId', select: 'name profilePicture' },
                { path: 'comments.replies.userId', select: 'name profilePicture' }
            ] })
            .sort({ createdAt: -1 });
        res.json(shares.filter(share => share.postId));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
