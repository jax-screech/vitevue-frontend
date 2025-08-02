import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/vitevuue.webp';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/auth/profile/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(res.data);
        setUsername(res.data.username);
        setAvatarPreview(
          res.data.avatar?.startsWith('http')
            ? res.data.avatar
            : `http://127.0.0.1:8000${res.data.avatar}`
        );
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

const handleSave = async () => {
  const formData = new FormData();
  formData.append('username', username);
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  }

  try {
    const res = await axios.put('http://127.0.0.1:8000/api/auth/profile/', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    setProfile(res.data);
    alert('Profile updated successfully');

    // ✅ Update localStorage with latest username and avatar
    localStorage.setItem('username', res.data.username);
    localStorage.setItem('avatar', res.data.avatar); // Add this line

    // Optionally update state
    setAvatarPreview(res.data.avatar);

  } catch (err) {
    console.error('Error updating profile:', err);
    alert('Failed to update profile');
  }
};


  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your account?')) return;

    try {
      await axios.delete('http://127.0.0.1:8000/api/auth/profile/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      localStorage.clear();
      sessionStorage.clear();
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to delete account.');
    }
  };

  if (loading) return <p className="text-white p-4">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 justify-center flex flex-col items-center">
      {/* Header with logo */}
      <header className="flex justify-between items-center px-12 py-6 bg-gradient-to-b from-black/80 to-transparent w-full fixed top-0 z-10">
        <div className="flex items-center space-x-4 mb-8" onClick={() => navigate(-1)}>
          <img src={logo} alt="ViteVue Logo" className="h-10 w-10 rounded-full shadow-lg border-2 border-red-600" />
          <span className="text-4xl font-black tracking-tight text-red-600">ViteVue</span>
        </div>
      </header>

      <div className="max-w-xl mt-24 bg-zinc-800 p-6 rounded-lg shadow-lg w-full">
        <h2 className="text-2xl font-bold text-center mb-6 text-red-500">Your Profile</h2>

        <div className="space-y-5">
          {/* Username */}
          <div>
            <label className="block mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-700 border border-gray-600"
            />
          </div>

          {/* Avatar Upload */}
          <div>
            <label className="block mb-1">Change Avatar</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="block w-full text-sm"
            />
            {avatarPreview && (
              <img
                src={avatarPreview}
                alt="Avatar"
                className="h-24 w-24 rounded-full mt-2 border-2 border-gray-600"
              />
            )}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="block mb-1">Email</label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full px-4 py-2 rounded bg-gray-600 text-gray-300 cursor-not-allowed"
            />
          </div>

          {/* Address (read-only) */}
          <div>
            <label className="block mb-1">Address</label>
            <input
              type="text"
              value={profile.address || 'N/A'}
              disabled
              className="w-full px-4 py-2 rounded bg-gray-600 text-gray-300 cursor-not-allowed"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4 mt-6">
            <button
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white font-semibold"
              onClick={handleSave}
            >
              Save Changes
            </button>
            <button
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white font-semibold"
              onClick={handleDelete}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
