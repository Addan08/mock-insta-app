import { useState, useContext } from 'react';
import API from '../api/axios';
import { UserContext } from '../context/UserContext';
import { useNavigate, Link } from 'react-router-dom';

function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const res = await API.post('/auth/login', {
                email,
                password
            });

            setUser(res.data.user);

            alert(res.data.message);
            navigate('/home');

        } catch (error) {
            alert(error.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div>
            <h1>Mock Insta</h1>

            <form onSubmit={handleLogin}>

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit">Login</button>

            </form>

            <p>Don't have an account? <Link to="/">Sign Up</Link></p>
        </div>
    );
}

export default Login;