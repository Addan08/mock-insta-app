import { useState, useContext } from 'react';
import API from '../api/axios';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';

function CreatePost() {
    const { user } = useContext(UserContext);
    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [description, setDescription] = useState('');
    const [hashtags, setHashtags] = useState('');

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            alert('Please login first');
            navigate('/login');
            return;
        }

        if (!image) {
            alert('Please select an image');
            return;
        }

        const formData = new FormData();

        formData.append('image', image);
        formData.append('userId', user._id);
        formData.append('description', description);
        formData.append('hashtags', hashtags);

        try {
            const res = await API.post('/posts/create', formData);

            alert(res.data.message || 'Post created successfully!');
            navigate('/home');

        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || 'Post failed');
        }
    };

    return (
        <div className="create-page">

            <h1>Create New Post</h1>

            <div className="create-card">

                <div className="preview-section">

                    {preview ? (
                        <img
                            src={preview}
                            alt="Preview"
                            className="post-preview"
                        />
                    ) : (
                        <div className="empty-preview">
                            <span>📷</span>
                            <p>Select an image to preview</p>
                        </div>
                    )}

                    <label className="upload-button">
                        Choose Image

                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            hidden
                        />
                    </label>

                </div>

                <form onSubmit={handleSubmit}>

                    <textarea
                        placeholder="Write a caption..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />

                    <input
                        type="text"
                        placeholder="Hashtags (nature, life)"
                        value={hashtags}
                        onChange={(e) => setHashtags(e.target.value)}
                    />

                    <button type="submit" className="share-button">
                        Share Post
                    </button>

                    <button
                        type="button"
                        className="back-button"
                        onClick={() => navigate('/home')}
                    >
                        Cancel
                    </button>

                </form>

            </div>

        </div>
    );
}

export default CreatePost;