import { Link } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import API from '../api/axios';
import { UserContext } from '../context/UserContext';

function Home() {
    const [posts, setPosts] = useState([]);
    const [openComments, setOpenComments] = useState(null);
    const [commentText, setCommentText] = useState({});
    const [replyText, setReplyText] = useState({});
    const [replyingTo, setReplyingTo] = useState(null);
    const [sharePost, setSharePost] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [sharing, setSharing] = useState(false);
    const { user } = useContext(UserContext);

    const fetchPosts = async () => {
        try {
            const res = await API.get('/posts/all');
            setPosts(res.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => { fetchPosts(); }, []);

    const handleLike = async (postId) => {
        if (!user) return alert('Please login first');
        try {
            const res = await API.put(`/posts/like/${postId}`, { userId: user._id });
            setPosts(current => current.map(post => {
                if (post._id !== postId) return post;
                let likes = [...(post.likes || [])];
                if (res.data.liked) likes.push(user._id);
                else likes = likes.filter(id => id.toString() !== user._id);
                return { ...post, likes };
            }));
        } catch (error) { alert(error.response?.data?.message || 'Could not update like'); }
    };

    const handleComment = async (postId) => {
        const text = commentText[postId] || '';
        if (!text.trim()) return;
        try {
            const res = await API.post(`/posts/comment/${postId}`, { userId: user._id, text });
            setPosts(current => current.map(post => post._id === postId ? { ...post, comments: res.data.comments } : post));
            setCommentText(current => ({ ...current, [postId]: '' }));
        } catch (error) { alert(error.response?.data?.message || 'Could not add comment'); }
    };

    const handleReply = async (postId, commentId) => {
        const key = `${postId}-${commentId}`;
        const text = replyText[key] || '';
        if (!text.trim()) return;
        try {
            const res = await API.post(`/posts/comment/${postId}/${commentId}/reply`, { userId: user._id, text });
            setPosts(current => current.map(post => post._id === postId ? { ...post, comments: res.data.comments } : post));
            setReplyText(current => ({ ...current, [key]: '' }));
            setReplyingTo(null);
        } catch (error) { alert(error.response?.data?.message || 'Could not add reply'); }
    };

    const openShare = async (post) => {
        if (!user) return alert('Please login first');
        try {
            const res = await API.get(`/posts/users/${user._id}`);
            setUsers(res.data);
            setSelectedUsers([]);
            setSharePost(post);
        } catch (error) { alert(error.response?.data?.message || 'Could not load users'); }
    };

    const toggleRecipient = (id) => {
        setSelectedUsers(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
    };

    const sendShare = async () => {
        if (!selectedUsers.length) return alert('Select at least one user');
        setSharing(true);
        try {
            const res = await API.post(`/posts/share/${sharePost._id}`, { senderId: user._id, recipientIds: selectedUsers });
            alert(res.data.message);
            setSharePost(null);
        } catch (error) { alert(error.response?.data?.message || 'Sharing failed'); }
        finally { setSharing(false); }
    };

    return (
        <div className="home-page">
            <header className="home-header">
                <h1>Mock Insta</h1>
                <nav>
                    <Link to="/create">+ Create Post</Link>{' | '}
                    <Link to="/shared">Shared with Me</Link>{' | '}
                    <Link to="/profile">My Profile</Link>
                </nav>
            </header>

            <h2>Latest Posts</h2>
            {posts.map(post => {
                const liked = (post.likes || []).some(id => id.toString() === user?._id);
                return (
                    <article className="post-card" key={post._id}>
                        <div className="post-user">
                            {post.userId?.profilePicture ? <img src={`http://localhost:5000${post.userId.profilePicture}`} alt="User" className="feed-avatar" /> : <div className="feed-avatar default-avatar">{post.userId?.name?.charAt(0).toUpperCase()}</div>}
                            <h3>{post.userId?.name}</h3>
                        </div>
                        <img src={post.image.startsWith('http') ? post.image : `http://localhost:5000${post.image}`} alt="Post" className="feed-image" />
                        <p>{post.description}</p>
                        <div className="post-actions">
                            <button onClick={() => handleLike(post._id)}><span className={liked ? 'heart liked-heart' : 'heart'}>♥</span> {post.likes?.length || 0}</button>
                            <button onClick={() => setOpenComments(openComments === post._id ? null : post._id)}>💬 Comment ({post.comments?.length || 0})</button>
                            <button onClick={() => openShare(post)}>↗ Share</button>
                        </div>

                        {openComments === post._id && <section className="comments-section">
                            <h4>Comments</h4>
                            {post.comments?.map(comment => {
                                const key = `${post._id}-${comment._id}`;
                                return <div className="comment-item" key={comment._id}>
                                    <p><strong>{comment.userId?.name || 'User'}:</strong> {comment.text}</p>
                                    {comment.replies?.map(reply => <p className="reply-item" key={reply._id}><strong>{reply.userId?.name || 'User'}:</strong> {reply.text}</p>)}
                                    <button className="text-button" onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}>Reply</button>
                                    {replyingTo === comment._id && <div className="reply-form">
                                        <input value={replyText[key] || ''} placeholder="Write a reply..." onChange={e => setReplyText(current => ({ ...current, [key]: e.target.value }))} />
                                        <button onClick={() => handleReply(post._id, comment._id)}>Send Reply</button>
                                    </div>}
                                </div>;
                            })}
                            <div className="comment-form">
                                <input value={commentText[post._id] || ''} placeholder="Write a comment..." onChange={e => setCommentText(current => ({ ...current, [post._id]: e.target.value }))} />
                                <button onClick={() => handleComment(post._id)}>Post</button>
                            </div>
                        </section>}
                        <p className="hashtags">{(post.hashtags || []).map((tag, index) => <span key={index}> #{tag} </span>)}</p>
                    </article>
                );
            })}

            {sharePost && <div className="modal-backdrop" onClick={() => setSharePost(null)}>
                <div className="share-modal" onClick={e => e.stopPropagation()}>
                    <h2>Share post</h2>
                    <p>Select existing users to send this post to.</p>
                    <div className="recipient-list">
                        {users.length ? users.map(person => <label className="recipient-row" key={person._id}>
                            <input type="checkbox" checked={selectedUsers.includes(person._id)} onChange={() => toggleRecipient(person._id)} />
                            {person.profilePicture ? <img src={`http://localhost:5000${person.profilePicture}`} alt="" /> : <span className="recipient-avatar">{person.name?.charAt(0).toUpperCase()}</span>}
                            <span>{person.name} <small>{person.email}</small></span>
                        </label>) : <p>No other registered users found.</p>}
                    </div>
                    <div className="modal-actions">
                        <button onClick={() => setSharePost(null)} className="back-button">Cancel</button>
                        <button onClick={sendShare} disabled={sharing || !selectedUsers.length}>{sharing ? 'Sending...' : 'Send'}</button>
                    </div>
                </div>
            </div>}
        </div>
    );
}

export default Home;
