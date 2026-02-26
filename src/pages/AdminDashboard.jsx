import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Store, ShieldCheck, XCircle, CheckCircle, Search, LayoutDashboard, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('sellers'); // 'sellers' or 'buyers'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  // Fetch users from backend (mocked fallback if backend isn't running)
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        console.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Fallback mock data if server isn't running yet so dashboard looks good
      setUsers([
        { _id: '1', name: 'John Doe', email: 'john@example.com', role: 'buyer' },
        { _id: '2', name: 'Alice Smith', email: 'alice@seller.com', role: 'seller', status: 'pending' },
        { _id: '3', name: 'Tech Store', email: 'contact@techstore.com', role: 'seller', status: 'approved' },
        { _id: '4', name: 'Corsair', email: 'oem@corsair.com', role: 'brand', status: 'pending' },
      ]);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:3000/api/users/status/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        // Update local state
        const updatedUsers = users.map(u => u._id === id ? { ...u, status } : u);
        setUsers(updatedUsers);
        if (selectedUser && selectedUser._id === id) {
          setSelectedUser({ ...selectedUser, status });
        }
        toast.success(`Account status updated to ${status}!`);
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Connection error, updated locally (mock mode)');
      // Optimistic update for mock
      const updatedUsers = users.map(u => u._id === id ? { ...u, status } : u);
      setUsers(updatedUsers);
      if (selectedUser && selectedUser._id === id) {
        setSelectedUser({ ...selectedUser, status });
      }
    }
  };

  const filteredUsers = users.filter(user => 
    user.role === activeTab.slice(0, -1) && 
    ((user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <div className="logo-box">V</div>
          <h2>Admin Panel</h2>
        </div>
        
        <nav className="admin-nav">
          <button 
            className={`nav-item ${activeTab === 'sellers' ? 'active' : ''}`}
            onClick={() => setActiveTab('sellers')}
          >
            <Store size={20} />
            Sellers Management
          </button>
          <button 
            className={`nav-item ${activeTab === 'brands' ? 'active' : ''}`}
            onClick={() => setActiveTab('brands')}
          >
            <ShieldCheck size={20} />
            Brands Management
          </button>
          <button 
            className={`nav-item ${activeTab === 'buyers' ? 'active' : ''}`}
            onClick={() => setActiveTab('buyers')}
          >
            <Users size={20} />
            Users / Buyers
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div className="header-title">
            <LayoutDashboard size={24} className="text-blue-600" />
            <h1>Dashboard / {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          </div>
          
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="admin-content">
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  {(activeTab === 'sellers' || activeTab === 'brands') && <th>Status</th>}
                  {(activeTab === 'sellers' || activeTab === 'brands') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty-state">No {activeTab} found matching your criteria.</td>
                    </tr>
                  ) : (
                    filteredUsers.map(user => (
                      <motion.tr 
                        key={user._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                      >
                        <td className="font-medium">{user.name}</td>
                        <td className="text-gray-500">{user.email}</td>
                        <td>
                          <span className={`role-badge ${user.role}`}>
                            {user.role}
                          </span>
                        </td>
                        {(activeTab === 'sellers' || activeTab === 'brands') && (
                          <td>
                            <span className={`status-badge ${user.status}`}>
                              {user.status === 'approved' && <ShieldCheck size={14} />}
                              {user.status || 'pending'}
                            </span>
                          </td>
                        )}
                        {(activeTab === 'sellers' || activeTab === 'brands') && (
                          <td>
                            <button 
                              className="btn-view-details"
                              onClick={() => setSelectedUser(user)}
                            >
                              <Eye size={16} /> View Details
                            </button>
                          </td>
                        )}
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* User Details Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="admin-modal-overlay">
            <motion.div 
              className="admin-modal-content"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="admin-modal-header">
                <h3>{selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)} Details</h3>
                <button className="close-btn" onClick={() => setSelectedUser(null)}>
                  <X size={20} />
                </button>
              </div>
              
              <div className="admin-modal-body">
                <div className="detail-row">
                  <span className="detail-label">Name / Business text</span>
                  <span className="detail-value">{selectedUser.name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email Address</span>
                  <span className="detail-value">{selectedUser.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Username (ID)</span>
                  <span className="detail-value">{selectedUser.username || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Current Status</span>
                  <span className={`status-badge ${selectedUser.status}`}>
                    {selectedUser.status}
                  </span>
                </div>

                {/* Additional Registration Fields */}
                <h4 style={{marginTop: '1.5rem', marginBottom: '1rem', color:'#0f172a'}}>Registration Details</h4>
                {selectedUser.phone && (
                  <div className="detail-row">
                    <span className="detail-label">Phone Number</span>
                    <span className="detail-value">{selectedUser.phone}</span>
                  </div>
                )}
                {selectedUser.idCard && (
                  <div className="detail-row">
                    <span className="detail-label">{selectedUser.role === 'brand' ? 'Company PAN / GSTIN' : 'Aadhaar / PAN Card No.'}</span>
                    <span className="detail-value">{selectedUser.idCard}</span>
                  </div>
                )}
                {selectedUser.isoNumber && (
                  <div className="detail-row">
                    <span className="detail-label">ISO License Number</span>
                    <span className="detail-value">{selectedUser.isoNumber}</span>
                  </div>
                )}
                {selectedUser.estYear && (
                  <div className="detail-row">
                    <span className="detail-label">Established Year</span>
                    <span className="detail-value">{selectedUser.estYear}</span>
                  </div>
                )}
                {selectedUser.ownerName && (
                  <div className="detail-row">
                    <span className="detail-label">Owner's Name</span>
                    <span className="detail-value">{selectedUser.ownerName}</span>
                  </div>
                )}
                {selectedUser.representative && (
                  <div className="detail-row">
                    <span className="detail-label">Representative Name</span>
                    <span className="detail-value">{selectedUser.representative}</span>
                  </div>
                )}
                {selectedUser.address && (
                  <div className="detail-row" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem'}}>
                    <span className="detail-label" style={{width: '100%'}}>Headquarters / Permanent Address</span>
                    <span className="detail-value" style={{textAlign: 'left'}}>{selectedUser.address}</span>
                  </div>
                )}
                {selectedUser.altAddress && (
                  <div className="detail-row" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem'}}>
                    <span className="detail-label" style={{width: '100%'}}>Local Branch / Alt Address</span>
                    <span className="detail-value" style={{textAlign: 'left'}}>{selectedUser.altAddress}</span>
                  </div>
                )}
                {selectedUser.pincode && (
                  <div className="detail-row">
                    <span className="detail-label">Pincode</span>
                    <span className="detail-value">{selectedUser.pincode}</span>
                  </div>
                )}

                {/* Image Documents */}
                {(selectedUser.image || selectedUser.repImage || selectedUser.ownerImage || selectedUser.licenseImage) && (
                  <>
                    <h4 style={{marginTop: '1.5rem', marginBottom: '1rem', color:'#0f172a'}}>Uploaded Documents</h4>
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: '1rem'}}>
                      {selectedUser.image && (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                          <span className="detail-label" style={{width: 'auto'}}>Identity/Profile Image</span>
                          <img src={selectedUser.image.startsWith('data:') ? selectedUser.image : `http://localhost:3000${selectedUser.image}`} alt="Identity/Profile" className="detail-image" />
                        </div>
                      )}
                      {selectedUser.licenseImage && (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                          <span className="detail-label" style={{width: 'auto'}}>License Document</span>
                          <img src={selectedUser.licenseImage.startsWith('data:') ? selectedUser.licenseImage : `http://localhost:3000${selectedUser.licenseImage}`} alt="License" className="detail-image" />
                        </div>
                      )}
                      {selectedUser.ownerImage && (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                          <span className="detail-label" style={{width: 'auto'}}>Owner Image</span>
                          <img src={selectedUser.ownerImage.startsWith('data:') ? selectedUser.ownerImage : `http://localhost:3000${selectedUser.ownerImage}`} alt="Owner" className="detail-image" />
                        </div>
                      )}
                      {selectedUser.repImage && (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                          <span className="detail-label" style={{width: 'auto'}}>Representative Image</span>
                          <img src={selectedUser.repImage.startsWith('data:') ? selectedUser.repImage : `http://localhost:3000${selectedUser.repImage}`} alt="Representative" className="detail-image" />
                        </div>
                      )}
                    </div>
                  </>
                )}
                
                <div className="modal-actions-box">
                  <p>Update Request Status:</p>
                  <div className="action-buttons-large">
                    {selectedUser.status !== 'approved' && (
                      <button 
                        className="btn-approve-large"
                        onClick={() => handleUpdateStatus(selectedUser._id, 'approved')}
                      >
                        <CheckCircle size={18} /> Approve {selectedUser.role}
                      </button>
                    )}
                    {selectedUser.status !== 'rejected' && (
                      <button 
                        className="btn-reject-large"
                        onClick={() => handleUpdateStatus(selectedUser._id, 'rejected')}
                      >
                        <XCircle size={18} /> Reject {selectedUser.role}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
