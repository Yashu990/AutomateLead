import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, 
  MessageSquare, 
  LayoutDashboard, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap, 
  Search,
  ChevronRight,
  TrendingUp,
  Crown,
  Map as MapIcon
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

// Use relative path for production stability
const API_BASE = '/api';

// --- Sidebar Component ---
const Sidebar = () => (
  <aside className="sidebar glass">
    <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ width: '40px', height: '40px', background: '#FFD700', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Zap color="#000" size={24} />
      </div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff' }}>
        PINGLO
      </h1>
    </div>
    
    <nav>
      <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <LayoutDashboard size={20} /> Dashboard
      </NavLink>
      <NavLink to="/vendors" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Users size={20} /> Vendors
      </NavLink>
      <NavLink to="/map" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <MapIcon size={20} /> Coverage Map
      </NavLink>
      <NavLink to="/leads" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <MessageSquare size={20} /> Leads Feed
      </NavLink>
    </nav>
  </aside>
);

// --- Dashboard Component ---
const Dashboard = () => {
  const [stats, setStats] = useState({ vendors: 0, leads: 0, revenue: 0 });

  useEffect(() => {
    const fetchSummary = async () => {
        try {
            const res = await axios.get(`${API_BASE}/admin/summary`);
            if (res.data.success) setStats(res.data.stats);
        } catch (e) { console.error(e); }
    };
    fetchSummary();
  }, []);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Executive Overview</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass stat-card">
          <span style={{ color: 'var(--text-muted)' }}>Active Vendors</span>
          <div className="stat-value">{stats.vendors}</div>
        </div>
        <div className="glass stat-card">
          <span style={{ color: 'var(--text-muted)' }}>Leads Processed</span>
          <div className="stat-value">{stats.leads}</div>
        </div>
        <div className="glass stat-card gold-glow">
          <span style={{ color: 'var(--text-muted)' }}>Est. Revenue</span>
          <div className="stat-value">₹{stats.revenue}</div>
        </div>
      </div>
    </div>
  );
};

// --- Vendor Management Component ---
const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/admin/vendors`);
      if (res.data.success) {
        setVendors(res.data.vendors || []);
      }
    } catch (e) { 
      console.error('Fetch error:', e); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVendors(); }, []);

  const handleVerify = async (id, status) => {
    try {
      await axios.put(`${API_BASE}/admin/vendors/${id}/verify`, { is_verified: status });
      fetchVendors();
    } catch (e) { alert("Verification update failed"); }
  };

  const handlePlan = async (id, plan) => {
    try {
      await axios.put(`${API_BASE}/admin/vendors/${id}/plan`, { plan });
      fetchVendors();
    } catch (e) { alert("Plan update failed"); }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Vendor Network...</div>;

  return (
    <div className="animate-fade-in">
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
         <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Vendor Network</h2>
         <div className="badge badge-premium">Total: {vendors.length}</div>
       </div>

       <div className="glass" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <th style={{ padding: '1.2rem' }}>Business Name</th>
              <th>Service</th>
              <th>Verification</th>
              <th>Status</th>
              <th>Plan</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {vendors.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No vendors registered yet.</td></tr>
            ) : (
              vendors.map(v => (
                <tr key={v.vendor_id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1.2rem' }}>
                    <div style={{ fontWeight: '600' }}>{v.business_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.phone_number}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{v.service_type}</td>
                  <td>
                    {v.is_verified ? 
                      <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14}/> Verified</span> : 
                      <span style={{ color: '#EF4444', display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14}/> Pending</span>
                    }
                  </td>
                  <td>
                    <span className={`badge ${v.active ? 'badge-premium' : 'badge-inactive'}`}>
                      {v.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontWeight: '700', color: v.subscription_plan === 'PREMIUM' ? '#FFD700' : 'inherit' }}>
                      {v.subscription_plan}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {!v.is_verified && <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.7rem' }} onClick={() => handleVerify(v.vendor_id, true)}>VERIFY</button>}
                      {v.subscription_plan !== 'PREMIUM' && <button className="btn-primary gold-glow" style={{ padding: '6px 12px', fontSize: '0.7rem', background: '#FFD700', color: '#000' }} onClick={() => handlePlan(v.vendor_id, 'PREMIUM')}>GO PREMIUM</button>}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Lead Monitoring Component ---
const Leads = () => {
    const [leads, setLeads] = useState([]);
    const [expandedLead, setExpandedLead] = useState(null);

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const res = await axios.get(`${API_BASE}/admin/leads`);
                if (res.data.success) setLeads(res.data.leads || []);
            } catch (e) { console.error(e); }
        };
        fetchLeads();
    }, []);

    return (
        <div className="animate-fade-in">
            <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '1rem' }}>Live Leads Feed</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {leads.map(l => (
                    <div key={l.lead_id} className="glass" style={{ padding: '1.5rem', cursor: 'pointer' }} onClick={() => setExpandedLead(expandedLead === l.lead_id ? null : l.lead_id)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <h4 style={{ textTransform: 'capitalize' }}>{l.service_type} Request</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{l.location_text}</p>
                            </div>
                            <div style={{ color: l.business_name ? 'var(--success)' : '#EF4444', fontWeight: '800' }}>
                                {l.business_name ? 'MATCHED' : 'PENDING'}
                            </div>
                        </div>
                        {expandedLead === l.lead_id && (
                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #333' }}>
                                <p><strong>User:</strong> {l.phone_number}</p>
                                <p><strong>Assigned To:</strong> {l.business_name || 'Searching...'}</p>
                                <p><strong>Time:</strong> {new Date(l.created_at).toLocaleString()}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Map View Component ---
const MapView = () => {
    const [vendors, setVendors] = useState([]);
    useEffect(() => {
        axios.get(`${API_BASE}/vendors/search?serviceType=&city=`).then(res => setVendors(res.data.vendors || []));
    }, []);
    return (
        <div className="glass map-container" style={{ height: '70vh', borderRadius: '16px' }}>
            <MapContainer center={[19.0760, 72.8777]} zoom={11} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                {vendors.filter(v => v.gps_latitude).map(v => (
                    <Marker key={v.vendor_id} position={[parseFloat(v.gps_latitude), parseFloat(v.gps_longitude)]}><Popup>{v.business_name}</Popup></Marker>
                ))}
            </MapContainer>
        </div>
    );
};

// --- Login Screen ---
const Login = ({ onLogin }) => {
    const [u, setU] = useState('');
    const [p, setP] = useState('');
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_BASE}/admin/login`, { username: u, password: p });
            if (res.data.success) { localStorage.setItem('adminToken', 'active'); onLogin(); }
        } catch (e) { alert("Wrong credentials"); }
    };
    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0b1e' }}>
            <form className="glass" onSubmit={handleLogin} style={{ padding: '3rem', width: '350px' }}>
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Pinglo Admin</h2>
                <input type="text" placeholder="Admin" className="glass" style={{ width: '100%', padding: '12px', marginBottom: '1rem' }} value={u} onChange={e=>setU(e.target.value)} />
                <input type="password" placeholder="Pass" className="glass" style={{ width: '100%', padding: '12px', marginBottom: '2rem' }} value={p} onChange={e=>setP(e.target.value)} />
                <button className="btn-primary" style={{ width: '100%' }}>Login</button>
            </form>
        </div>
    );
}

function App() {
  const [auth, setAuth] = useState(!!localStorage.getItem('adminToken'));
  if (!auth) return <Login onLogin={() => setAuth(true)} />;
  return (
    <Router basename="/admin">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/leads" element={<Leads />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
