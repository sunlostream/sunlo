import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useYouTube } from 'context/YouTubeContext';

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { authLogin } = useYouTube();

  const submit = (e) => {
    e.preventDefault();
    authLogin();
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-[#181818] rounded-xl p-6 shadow-xl">
        <h1 className="text-2xl font-bold mb-6 text-center">Create account</h1>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full px-4 py-3 rounded-lg bg-[#282828] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-3 rounded-lg bg-[#282828] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-3 rounded-lg bg-[#282828] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <button type="submit" className="w-full py-3 bg-white text-black rounded-full font-bold hover:scale-[1.02] transition">
            Create account
          </button>
        </form>
        <p className="text-center text-sm text-[#b3b3b3] mt-4">
          Already have an account? <Link to="/login" className="text-white underline">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
