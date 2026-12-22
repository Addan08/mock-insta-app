import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Signup from './pages/signup';
import Login from './pages/login';
import Home from './pages/home';
import CreatePost from './pages/createpost';
import Profile from './pages/profile';
import Shared from './pages/shared';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Signup />} />
                <Route path="/login" element={<Login />} />
                <Route path="/home" element={<Home />} />
                <Route path="/create" element={<CreatePost />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/shared" element={<Shared />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;