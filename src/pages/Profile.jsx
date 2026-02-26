import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Edit3, Trash2, ShieldAlert, X, Save, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // UI state
  const [showEditConfirm, setShowEditConfirm] = useState(false);
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [showReasonSelect, setShowReasonSelect] = useState(false);
  const [showFinalDeleteConfirm, setShowFinalDeleteConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Edit mode state
  const [editMode, setEditMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [confirmPassword, setConfirmPassword] = useState('');

  // Misc state
  const [password, setPassword] = useState(''); // for confirming edits/deletes
  const [deleteReason, setDeleteReason] = useState('');

  // Mock checking if products exist – in a real app fetch from API
  const hasProducts = true;

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('vantageUser');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setNewName(parsed.name || '');
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // ---------- Edit handling ----------
  const toggleEditMode = () => {
    setEditMode(!editMode);
    setPassword('');
    setConfirmPassword('');
    setNewImage(null);
    setNewPassword('');
  };

  const handleSaveEdits = () => {
    if (!password) {
      toast.error('Please enter your current password to confirm changes.');
      return;
    }
    // In a real app you would send a PATCH request here.
    const updatedUser = {
      ...user,
      name: newName || user.name,
      image: newImage ? URL.createObjectURL(newImage) : user.image,
    };
    setUser(updatedUser);
    localStorage.setItem('vantageUser', JSON.stringify(updatedUser));
    setShowEditConfirm(true);
    setEditMode(false);
    setPassword('');
  };

  const confirmEdit = () => {
    setShowEditConfirm(false);
    toast.success('Profile updated successfully!');
  };

  // ---------- Delete handling ----------
  const handleDeleteClick = () => {
    setShowDeleteWarning(true);
  };

  const proceedToDelete = () => {
    setShowDeleteWarning(false);
    if (hasProducts) {
      setShowReasonSelect(true);
    } else {
      setShowFinalDeleteConfirm(true);
    }
  };

  const submitReason = () => {
    if (!deleteReason) {
      toast.error('Please select a reason.');
      return;
    }
    setShowReasonSelect(false);
    setShowFinalDeleteConfirm(true);
  };

  const finalDelete = () => {
    if (!password) {
      toast.error('Please enter your password to confirm deletion.');
      return;
    }
    localStorage.removeItem('vantageUser');
    toast.success(`Your ${user?.role} account has been deleted.`);
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('vantageUser');
    navigate('/login');
  };

  if (!user) return null;

  const isBrand = user.role === 'brand';
  const avatarSrc = user.image || `https://ui-avatars.com/api/?name=${user.name}&background=${isBrand ? '6b21a8' : 'c2410c'}&color=fff`;

  return (
    <div className="profile-container">
      <div className="profile-header-nav">
        <button className="back-btn-profile" onClick={() => navigate('/')}> 
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </button>
      </div>

      <motion.div
        className="profile-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="profile-header-main">
          <img src={avatarSrc} alt="Profile" className="profile-large-img" />
          <div className="profile-title-area">
            <h1>{user.name}</h1>
            <span className={`role-badge badge-${user.role}`}>{user.role.toUpperCase()} PROFILE</span>
          </div>
        </div>

        <div className="profile-details-section">
          <h2>Registration Details</h2>
          {editMode ? (
            <div className="edit-form">
              <div className="detail-item">
                <label>Name</label>
                <input type="text" value={newName} onChange={e => setNewName(e.target.value)} />
              </div>
              <div className="detail-item">
                <label>Email</label>
                <input type="email" value={user.email} disabled />
              </div>
              <div className="detail-item">
                <label>New Password (optional)</label>
                <input type="password" placeholder="Leave blank to keep current" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              </div>
              <div className="detail-item">
                <label>Profile Picture</label>
                <input type="file" accept="image/*" onChange={e => setNewImage(e.target.files[0])} />
              </div>
              <div className="detail-item">
                <label>Current Password *</label>
                <input type="password" placeholder="Enter current password" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <div className="profile-actions">
                <button className="btn-cancel" onClick={toggleEditMode}>Cancel</button>
                <button className="btn-save" onClick={handleSaveEdits}>Save Changes</button>
              </div>
            </div>
          ) : (
            <div className="detail-grid">
              <div className="detail-item">
                <label>Name</label>
                <input type="text" defaultValue={user.name} disabled />
              </div>
              <div className="detail-item">
                <label>Email Address</label>
                <input type="email" defaultValue={user.email} disabled />
              </div>
              {isBrand && (
                <>
                  <div className="detail-item">
                    <label>Brand Established Year</label>
                    <input type="number" defaultValue="2010" disabled />
                  </div>
                  <div className="detail-item">
                    <label>ISO License Number</label>
                    <input type="text" defaultValue="ISO 9001:2015" disabled />
                  </div>
                </>
              )}
              <div className="detail-item full-width">
                <label>Headquarters / Permanent Address</label>
                <input type="text" defaultValue="123 Example Street" disabled />
              </div>
            </div>
          )}
        </div>

        <div className="profile-actions">
          <button className="btn-logout" onClick={() => setShowLogoutConfirm(true)}> <LogOut size={18} /> Logout</button>
          <button className="btn-edit" onClick={toggleEditMode}> <Edit3 size={18} /> {editMode ? 'Cancel Edit' : 'Edit Profile'} </button>
          <button className="btn-delete" onClick={handleDeleteClick}> <Trash2 size={18} /> Delete Account</button>
        </div>
      </motion.div>

      {/* ---------- Modals ---------- */}
      <AnimatePresence>
        {showEditConfirm && (
          <div className="modal-overlay">
            <motion.div className="modal-content" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="modal-header">
                <h3>Confirm Changes</h3>
                <button className="close-btn" onClick={() => setShowEditConfirm(false)}><X size={20} /></button>
              </div>
              <p>Please enter your password to confirm these edits.</p>
              <input type="password" placeholder="Password" className="modal-input" value={password} onChange={e => setPassword(e.target.value)} />
              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShowEditConfirm(false)}>Cancel</button>
                <button className="btn-confirm" onClick={confirmEdit}>Confirm</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteWarning && (
          <div className="modal-overlay">
            <motion.div className="modal-content warning-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <ShieldAlert size={48} className="warning-icon" />
              <h3>Delete Account?</h3>
              <p>If you want to leave the platform, you must remove your listed products first. Only then can you permanently leave Vantage.</p>
              <div className="modal-actions mt-4">
                <button className="btn-cancel" onClick={() => setShowDeleteWarning(false)}>Cancel</button>
                <button className="btn-danger" onClick={proceedToDelete}>Ok Proceed</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReasonSelect && (
          <div className="modal-overlay">
            <motion.div className="modal-content" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="modal-header">
                <h3>Why are you leaving?</h3>
                <button className="close-btn" onClick={() => setShowReasonSelect(false)}><X size={20} /></button>
              </div>
              <p>We see you have active products. Please let us know why you are deleting your account.</p>
              <select className="modal-input" value={deleteReason} onChange={e => setDeleteReason(e.target.value)}>
                <option value="" disabled>Select a reason...</option>
                <option value="financial">Financial Problems</option>
                <option value="production">Production Problems</option>
                <option value="personal">Personal Problems</option>
                <option value="other">Other</option>
              </select>
              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShowReasonSelect(false)}>Cancel</button>
                <button className="btn-confirm" onClick={submitReason}>Continue</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFinalDeleteConfirm && (
          <div className="modal-overlay">
            <motion.div className="modal-content danger-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="modal-header border-none">
                <button className="close-btn" onClick={() => { setShowFinalDeleteConfirm(false); setPassword(''); }}><X size={20} /></button>
              </div>
              <ShieldAlert size={48} className="warning-icon text-red" />
              <h3 className="text-red">Final Confirmation</h3>
              <p>Please enter your password to permanently delete your {user.role} account.</p>
              <input type="password" placeholder="Enter password to delete" className="modal-input" value={password} onChange={e => setPassword(e.target.value)} />
              <div className="modal-actions mt-4 border-none">
                <button className="btn-cancel" onClick={() => { setShowFinalDeleteConfirm(false); setPassword(''); }}>Cancel</button>
                <button className="btn-danger" onClick={finalDelete}>Permanently Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="modal-overlay">
            <motion.div className="modal-content warning-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <LogOut size={48} className="warning-icon" style={{ color: '#3b82f6' }} />
              <h3>Confirm Logout</h3>
              <p>Are you sure you want to log out of your Vantage account?</p>
              <div className="modal-actions mt-4">
                <button className="btn-cancel" onClick={() => setShowLogoutConfirm(false)}>No, Stay</button>
                <button className="btn-confirm" onClick={handleLogout}>Yes, Logout</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
