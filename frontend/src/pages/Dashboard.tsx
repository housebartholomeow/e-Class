// src/pages/Dashboard.tsx
import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Menu, Plus, Grid, Home, Book, Calendar, 
  Folder, TrendingUp, MoreVertical, LogOut
} from 'lucide-react';
import './Dashboard.css'; // Import our new CSS file

const MOCK_COURSES = [
  { id: 1, title: 'Advanced Mathematics', description: 'Calculus and Linear Algebra', teacherName: 'Prof. Alan Turing', theme: 'theme-blue' },
  { id: 2, title: 'Computer Science 101', description: 'Intro to Programming', teacherName: 'Ada Lovelace', theme: 'theme-green' },
  { id: 3, title: 'World History', description: 'From Ancient Rome to Modern Era', teacherName: 'Dr. Indiana Jones', theme: 'theme-orange' },
  { id: 4, title: 'Physics', description: 'Quantum Mechanics', teacherName: 'Albert Einstein', theme: 'theme-purple' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="dashboard-container">
      
      {/* TOP NAVIGATION BAR */}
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
          <button className="icon-button" title="Create or join a class">
            <Plus size={24} />
          </button>
          <button className="icon-button" title="Google apps">
            <Grid size={24} />
          </button>
          
          <div className="profile-container">
            <button className="avatar-button" onClick={() => setShowProfileMenu(!showProfileMenu)}>
              {userInitial}
            </button>
            
            {showProfileMenu && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <div className="large-avatar">{userInitial}</div>
                  <h3>{user?.name}</h3>
                  <p>{user?.email}</p>
                  <span className="role-badge">{user?.role}</span>
                </div>
                <button className="logout-button" onClick={handleLogout}>
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="main-layout">
        {/* SIDEBAR */}
        {isSidebarOpen && (
          <aside className="sidebar">
            <div className="sidebar-section">
              <SidebarItem icon={<Home size={20} />} label="Classes" active />
              <SidebarItem icon={<Calendar size={20} />} label="Calendar" />
            </div>
            <div className="sidebar-divider"></div>
            <div className="sidebar-section">
              <h3 className="sidebar-heading">Enrolled</h3>
              <SidebarItem icon={<Book size={20} />} label="To-do" />
              {MOCK_COURSES.map(course => (
                <SidebarItem 
                  key={course.id} 
                  icon={<div className={`tiny-avatar ${course.theme}`}>{course.title.charAt(0)}</div>} 
                  label={course.title} 
                />
              ))}
            </div>
          </aside>
        )}

        {/* MAIN CONTENT (DASHBOARD GRID) */}
        <main className="main-content">
          <div className="course-grid">
            {MOCK_COURSES.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

// Sidebar Item Component
function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`sidebar-item ${active ? 'active' : ''}`}>
      <div className="sidebar-icon">{icon}</div>
      <span className="sidebar-label">{label}</span>
    </div>
  );
}

// Course Card Component
function CourseCard({ course }: { course: any }) {
  const teacherInitial = course.teacherName.split(' ')[1]?.charAt(0) || course.teacherName.charAt(0);

  return (
    <div className="course-card">
      <div className={`card-header ${course.theme}`}>
        <div className="card-header-top">
          <div className="card-title-group">
            <h2 className="course-title" title={course.title}>{course.title}</h2>
            <p className="course-desc">{course.description}</p>
            <p className="course-teacher">{course.teacherName}</p>
          </div>
          <button className="card-more-btn">
            <MoreVertical size={20} />
          </button>
        </div>
        
        <div className="teacher-avatar-container">
          <div className="teacher-avatar">{teacherInitial}</div>
        </div>
      </div>

      <div className="card-body">
        {/* Assignments go here */}
      </div>

      <div className="card-footer">
        <button className="icon-button tooltip" title="Open gradebook">
          <TrendingUp size={20} />
        </button>
        <button className="icon-button tooltip" title="Open folder">
          <Folder size={20} />
        </button>
      </div>
    </div>
  );
}