import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { Menu, Plus, Grid, Book, Calendar, Folder, TrendingUp, MoreVertical, LogOut } from 'lucide-react';
import './Dashboard.css';

const THEMES = ['theme-blue', 'theme-green', 'theme-orange', 'theme-purple'];
const getTheme = (id: number) => THEMES[id % THEMES.length];

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Forms
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');

  // Course Data
  const [teachingCourses, setTeachingCourses] = useState<any[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);

  const fetchCourses = () => {
    fetch('http://localhost:3000/api/courses', {
      headers: { 'Authorization': `Bearer ${token}` },
      cache: 'no-store' // <--- Add this line to prevent browser caching!
    })
    .then(res => res.json())
    .then(data => {
      setTeachingCourses(data.teaching || []);
      setEnrolledCourses(data.enrolled || []);
    });
  };

  useEffect(() => {
    if (token) fetchCourses();
  }, [token]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: newTitle, description: newDesc })
      });
      
      const data = await res.json(); // Read the response from the backend
      
      if (res.ok) {
        setShowCreateModal(false);
        setNewTitle(''); 
        setNewDesc('');
        fetchCourses();
      } else {
        // Show the actual error message sent by the backend
        alert(`Error: ${data.error || 'Something went wrong'}`); 
      }
    } catch (err) {
      alert(`Network Error: Make sure your backend server is running!`);
      console.error(err);
    }
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3000/api/courses/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ classCode: joinCode })
    });
    const data = await res.json();
    if (res.ok) {
      setShowJoinModal(false);
      setJoinCode('');
      fetchCourses();
    } else alert(data.error || "Failed to join class.");
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const allCourses = [...teachingCourses, ...enrolledCourses];

  return (
    <div className="dashboard-container">
      <nav className="top-nav">
        <div className="nav-left">
          <button className="icon-button" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            <Menu size={24} />
          </button>
          <div className="brand">
            <div className="brand-logo">e</div>
            <h1 className="brand-title">e-Class</h1>
          </div>
        </div>

        <div className="nav-right">
          {/* Create or Join Dropdown */}
          <div className="relative">
            <button className="icon-button" title="Create or join a class" onClick={() => setShowPlusMenu(!showPlusMenu)}>
              <Plus size={24} />
            </button>
            {showPlusMenu && (
              <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1">
                <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => { setShowJoinModal(true); setShowPlusMenu(false); }}>Join class</button>
                <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => { setShowCreateModal(true); setShowPlusMenu(false); }}>Create class</button>
              </div>
            )}
          </div>

          <button className="icon-button" title="Google apps">
            <Grid size={24} />
          </button>
          
          <div className="profile-container relative">
            <button className="avatar-button" onClick={() => setShowProfileMenu(!showProfileMenu)}>
              {userInitial}
            </button>
            {showProfileMenu && (
              <div className="profile-dropdown absolute right-0 top-12">
                <div className="profile-info">
                  <div className="large-avatar">{userInitial}</div>
                  <h3>{user?.name}</h3>
                  <p>{user?.email}</p>
                </div>
                <button className="logout-button" onClick={handleLogout}>
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="main-layout">
        {isSidebarOpen && (
          <aside className="sidebar">
            {teachingCourses.length > 0 && (
              <div className="sidebar-section">
                <h3 className="sidebar-heading">Teaching</h3>
                {teachingCourses.map(course => (
                  <SidebarItem key={course.id} icon={<div className={`tiny-avatar ${getTheme(course.id)}`}>{course.title.charAt(0)}</div>} label={course.title} />
                ))}
              </div>
            )}
            {teachingCourses.length > 0 && enrolledCourses.length > 0 && <div className="sidebar-divider"></div>}
            {enrolledCourses.length > 0 && (
              <div className="sidebar-section">
                <h3 className="sidebar-heading">Enrolled</h3>
                <SidebarItem icon={<Book size={20} />} label="To-do" />
                {enrolledCourses.map(course => (
                  <SidebarItem key={course.id} icon={<div className={`tiny-avatar ${getTheme(course.id)}`}>{course.title.charAt(0)}</div>} label={course.title} />
                ))}
              </div>
            )}
          </aside>
        )}

        <main className="main-content">
          <div className="course-grid">
            {allCourses.map(course => (
              <CourseCard key={course.id} course={course} navigate={navigate} />
            ))}
            {allCourses.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500">
                <p>You aren't in any classes yet!</p>
                <p>Click the + icon in the top right to create or join one.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals using Tailwind */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <form onSubmit={handleCreateClass} className="bg-white p-6 rounded-lg w-96 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Create Class</h2>
            <input className="w-full border border-gray-300 p-2 mb-4 rounded" placeholder="Class Name" value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
            <textarea className="w-full border border-gray-300 p-2 mb-4 rounded resize-none" placeholder="Description (Optional)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 hover:bg-gray-100 rounded">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Create</button>
            </div>
          </form>
        </div>
      )}

      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <form onSubmit={handleJoinClass} className="bg-white p-6 rounded-lg w-96 shadow-xl">
            <h2 className="text-xl font-bold mb-2">Join Class</h2>
            <p className="text-sm text-gray-500 mb-4">Ask your teacher for the class code, then enter it here.</p>
            <input className="w-full border border-gray-300 p-2 mb-4 rounded uppercase" placeholder="Class Code (e.g. 5X89QA)" value={joinCode} onChange={e => setJoinCode(e.target.value)} required />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowJoinModal(false)} className="px-4 py-2 hover:bg-gray-100 rounded">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Join</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function SidebarItem({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="sidebar-item">
      <div className="sidebar-icon">{icon}</div>
      <span className="sidebar-label truncate">{label}</span>
    </div>
  );
}

function CourseCard({ course, navigate }: { course: any, navigate: any }) {
  const theme = getTheme(course.id);
  const teacherName = course.teacherName || "Teacher";
  const teacherInitial = teacherName.charAt(0);

  return (
    <div className="course-card">
      <div className={`card-header ${theme} cursor-pointer`} onClick={() => navigate(`/courses/${course.id}`)}>
        <div className="card-header-top">
          <div className="card-title-group">
            <h2 className="course-title hover:underline truncate" title={course.title}>{course.title}</h2>
            <p className="course-desc truncate">{course.description}</p>
            <p className="course-teacher truncate">{teacherName}</p>
          </div>
          <button className="card-more-btn" onClick={(e) => e.stopPropagation()}>
            <MoreVertical size={20} />
          </button>
        </div>
        <div className="teacher-avatar-container">
          <div className="teacher-avatar">{teacherInitial}</div>
        </div>
      </div>
      <div className="card-body"></div>
      <div className="card-footer">
        <button className="icon-button tooltip" title="Open gradebook"><TrendingUp size={20} /></button>
        <button className="icon-button tooltip" title="Open folder"><Folder size={20} /></button>
      </div>
    </div>
  );
}