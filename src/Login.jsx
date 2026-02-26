import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState('buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (role === 'admin') {
      if (email === 'pavi' && password === 'pavi@2004') {
        toast.success('Welcome Admin!');
        navigate('/admin-dashboard');
      } else {
        toast.error('Invalid Admin Credentials');
      }
      return;
    }

    try {
      if (isRegistering) {
        // Registering a Buyer
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('role', 'buyer');
        
        const res = await fetch('http://localhost:3000/api/users', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem('vantageUser', JSON.stringify(data));
          toast.success('Registration successful!');
          navigate('/');
        } else {
          toast.error('Registration failed: ' + (data.message || 'Unknown error'));
        }
      } else {
        // Logging in a Buyer
        const res = await fetch('http://localhost:3000/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        
        if (res.ok) {
          localStorage.setItem('vantageUser', JSON.stringify(data));
          toast.success('Login successful!');
          navigate('/');
        } else {
          toast.error('Login failed: ' + (data.message || 'Invalid credentials'));
        }
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred during authentication.');
    }
  };

  return (
    <div className="login-container">
      <motion.div 
        className="login-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          <span>Back to Store</span>
        </button>

        <div className="login-header">
          <div className="login-logo-box">V</div>
          <h2>{isRegistering ? 'Create an Account' : 'Welcome Back'}</h2>
          <p>{isRegistering ? 'Register to start shopping' : 'Please enter your details to sign in.'}</p>
        </div>

        <div className="role-selector">
          <button 
            type="button" 
            className={`role-btn ${role === 'buyer' ? 'active' : ''}`} 
            onClick={() => setRole('buyer')}
          >
            Buyer
          </button>
          <button 
            type="button" 
            className={`role-btn ${role === 'seller' ? 'active' : ''}`} 
            onClick={() => navigate('/seller-login')}
          >
            Seller
          </button>
          <button 
            type="button" 
            className={`role-btn ${role === 'brand' ? 'active' : ''}`} 
            onClick={() => navigate('/brand-login')}
          >
            Brand
          </button>
          <button 
            type="button" 
            className={`role-btn ${role === 'admin' ? 'active' : ''}`} 
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          {isRegistering && role !== 'admin' && (
            <div className="input-group">
              <label>Full Name</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </div>
          )}
          
          <div className="input-group">
            <label>{role === 'admin' ? 'Username' : 'Email Address'}</label>
            <div className="input-wrapper">
              {role === 'admin' ? <User size={18} className="input-icon" /> : <Mail size={18} className="input-icon" />}
              <input type={role === 'admin' ? "text" : "email"} placeholder={role === 'admin' ? "pavi" : "john@example.com"} required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input type="password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="login-submit-btn">
            {isRegistering ? 'Register' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            {isRegistering ? 'Already have an account?' : 'Don\'t have an account?'}
            <button 
              type="button" 
              className="toggle-mode-btn"
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {isRegistering ? 'Sign In' : 'Register now'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;
