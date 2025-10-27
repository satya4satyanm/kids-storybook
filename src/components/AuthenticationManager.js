import React, { useState, useEffect } from 'react';

const AuthenticationManager = ({ onLoginStatusChange }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [savedStories, setSavedStories] = useState([]);

  // Demo data for saved stories
  const demoSavedStories = [
    { id: '1', title: 'The Magic Forest', lastSaved: '2023-09-15T14:32:00Z', pageCount: 5 },
    { id: '2', title: 'Space Adventures', lastSaved: '2023-09-10T09:15:00Z', pageCount: 3 },
    { id: '3', title: 'Ocean Friends', lastSaved: '2023-08-25T16:45:00Z', pageCount: 8 },
  ];

  useEffect(() => {
    // Check if user is already logged in (e.g., from localStorage)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserProfile(parsedUser);
        setIsAuthenticated(true);
        // In a real app, we would validate the token with the server here
        setSavedStories(demoSavedStories);
        
        if (onLoginStatusChange) {
          onLoginStatusChange(true, parsedUser);
        }
      } catch (err) {
        localStorage.removeItem('user');
      }
    }
  }, [onLoginStatusChange]);

  const handleLogin = (e) => {
    e.preventDefault();
    setError(null);
    
    // This is a demo authentication - in a real app, you would call an API
    setTimeout(() => {
      if (email === 'demo@example.com' && password === 'password') {
        const user = { email, username: 'DemoUser', id: '123' };
        setUserProfile(user);
        setIsAuthenticated(true);
        setShowLoginForm(false);
        localStorage.setItem('user', JSON.stringify(user));
        setSavedStories(demoSavedStories);
        
        if (onLoginStatusChange) {
          onLoginStatusChange(true, user);
        }
      } else {
        setError('Invalid email or password. Try demo@example.com / password');
      }
    }, 800);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate inputs
    if (!email || !password || !username) {
      setError('All fields are required');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    // In a real app, you would call an API to register the user
    setTimeout(() => {
      const user = { email, username, id: Math.random().toString(36).substring(7) };
      setUserProfile(user);
      setIsAuthenticated(true);
      setShowRegisterForm(false);
      localStorage.setItem('user', JSON.stringify(user));
      setSavedStories([]);
      
      if (onLoginStatusChange) {
        onLoginStatusChange(true, user);
      }
    }, 800);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserProfile(null);
    setShowLoginForm(false);
    setShowRegisterForm(false);
    localStorage.removeItem('user');
    
    if (onLoginStatusChange) {
      onLoginStatusChange(false, null);
    }
  };

  const saveStory = (storyData) => {
    // In a real app, this would save to a database
    console.log('Saving story:', storyData);
    
    // For demo purposes, add to local state
    const newStory = {
      id: Math.random().toString(36).substring(7),
      title: storyData.title || 'Untitled Story',
      lastSaved: new Date().toISOString(),
      pageCount: storyData.pages?.length || 1
    };
    
    setSavedStories(prev => [newStory, ...prev]);
    return newStory.id; // Return the ID of the saved story
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        {!showLoginForm && !showRegisterForm ? (
          <div className="text-center">
            <h3 className="text-lg font-medium mb-4">Sign In to Save Your Stories</h3>
            <div className="flex justify-center space-x-4">
              <button 
                onClick={() => setShowLoginForm(true)}
                className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
              >
                Sign In
              </button>
              <button 
                onClick={() => setShowRegisterForm(true)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Register
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              Sign in to save your stories and access them from any device.
            </p>
          </div>
        ) : showLoginForm ? (
          <div>
            <h3 className="text-lg font-medium mb-4">Sign In</h3>
            <form onSubmit={handleLogin}>
              {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="******"
                  required
                />
              </div>
              <div className="flex justify-between">
                <button
                  type="submit"
                  className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setShowLoginForm(false)}
                  className="px-4 py-2 text-gray-600 hover:underline"
                >
                  Cancel
                </button>
              </div>
            </form>
            <div className="mt-4 text-sm text-center">
              <p className="text-gray-500">
                Demo credentials: demo@example.com / password
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-medium mb-4">Create Account</h3>
            <form onSubmit={handleRegister}>
              {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Your display name"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>
              <div className="flex justify-between">
                <button
                  type="submit"
                  className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegisterForm(false)}
                  className="px-4 py-2 text-gray-600 hover:underline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">
          <span className="mr-2">👋</span> 
          Hello, {userProfile?.username || 'User'}
        </h3>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-600 hover:underline"
        >
          Sign Out
        </button>
      </div>

      <div className="mb-4">
        <h4 className="font-medium mb-2">Your Saved Stories</h4>
        {savedStories.length === 0 ? (
          <p className="text-gray-500 text-sm">You haven't saved any stories yet.</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {savedStories.map(story => (
              <div key={story.id} className="p-2 border rounded flex justify-between items-center">
                <div>
                  <p className="font-medium">{story.title}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(story.lastSaved).toLocaleDateString()} • {story.pageCount} pages
                  </p>
                </div>
                <button className="px-2 py-1 bg-gray-100 text-xs rounded hover:bg-gray-200">
                  Load
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-center">
        <button 
          className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
          onClick={() => {
            // This would trigger a save operation in the parent component
            if (window.confirm('Save current story?')) {
              const storyId = saveStory({ 
                title: 'Current Story', 
                pages: [1, 2] // This would be actual pages from the app
              });
              alert(`Story saved successfully! ID: ${storyId}`);
            }
          }}
        >
          Save Current Story
        </button>
      </div>
    </div>
  );
};

export default AuthenticationManager;
