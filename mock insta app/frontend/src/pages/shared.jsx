import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { UserContext } from '../context/UserContext';

function Shared() {
    const { user } = useContext(UserContext);
    const [shares, setShares] = useState([]);

    useEffect(() => {
        if (!user?._id) return;
        API.get(`/posts/shared/${user._id}`)
            .then(res => setShares(res.data))
            .catch(error => console.log(error));
    }, [user]);

    if (!user) return <div className="home-page"><p>Please login first.</p><Link to="/login">Login</Link></div>;

    return <div className="home-page">
        <header className="home-header"><h1>Shared with Me</h1><Link to="/home">← Back to Feed</Link></header>
        {!shares.length && <p>No posts have been shared with you yet.</p>}
        {shares.map(share => {
            const post = share.postId;
            if (!post) return null;
            return <article className="post-card" key={share._id}>
                <p className="shared-by">Shared by <strong>{share.senderId?.name || 'A user'}</strong></p>
                <div className="post-user"><strong>{post.userId?.name || 'User'}'s post</strong></div>
                <img className="feed-image" src={post.image.startsWith('http') ? post.image : `http://localhost:5000${post.image}`} alt="Shared post" />
                <p>{post.description}</p>
                <p className="hashtags">{(post.hashtags || []).map(tag => `#${tag} `)}</p>
                <small>Shared on {new Date(share.createdAt).toLocaleString()}</small>
            </article>;
        })}
    </div>;
}

export default Shared;
