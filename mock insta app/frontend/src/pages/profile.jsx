import { useState, useContext } from 'react';
import API from '../api/axios';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';

function Profile() {
    const { user, setUser } = useContext(UserContext);
    const navigate = useNavigate();

    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [profilePicture, setProfilePicture] = useState(null);
    const [preview, setPreview] = useState(
        user?.profilePicture
            ? `http://localhost:5000${user.profilePicture}`
            : null
    );

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setProfilePicture(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        formData.append('name', name);
        formData.append('bio', bio);

        if (profilePicture) {
            formData.append('profilePicture', profilePicture);
        }

        try {
            const res = await API.put(
                `/auth/profile/${user._id}`,
                formData
            );

            setUser(res.data.user);

            setPreview(
                res.data.user.profilePicture
                    ? `http://localhost:5000${res.data.user.profilePicture}`
                    : null
            );

            alert('Profile updated successfully!');

        } catch (error) {
            console.log(error);
            alert('Profile update failed');
        }
    };

    if (!user) {
        return <h2>Please login first</h2>;
    }

    return (
        <div className="profile-page">

            <div className="profile-card">

                <h1>My Profile</h1>

                <div className="profile-image-section">

                    {preview ? (
                        <img
                            src={preview}
                            alt="Profile"
                            className="profile-picture"
                        />
                    ) : (
                        <div className="default-avatar">
                            {name.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <label className="upload-button">
                        Change Picture

                        <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleImageChange}
                        />
                    </label>

                </div>

                <form onSubmit={handleUpdate}>

                    <label>Name</label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <label>Bio</label>

                    <textarea
                        placeholder="Write something about yourself..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                    />

                    <button type="submit">
                        Save Changes
                    </button>

                </form>

                <button
                    className="back-button"
                    onClick={() => navigate('/home')}
                >
                    Back to Home
                </button>

            </div>

        </div>
    );
}

export default Profile;