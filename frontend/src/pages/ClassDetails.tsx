import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { ArrowLeft, Send, MoreVertical, Info } from 'lucide-react';
import './ClassDetails.css'; 

export default function ClassDetails() {
  const { courseId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  
  // Stream Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // --- THE FIX: BULLETPROOF USER ID EXTRACTION ---
  // We extract your ID directly from the secure JWT token. 
  // This guarantees the app knows you are the Teacher even if React state delays.
  let currentUserId = null;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload.userId || payload.id;
    } catch (e) {
      console.error("Failed to decode token");
    }
  }
  // Fallback to React context just in case
  if (!currentUserId && user) {
    currentUserId = user.id || (user as any).userId;
  }

  // Double equals (==) ensures numbers and strings match safely
  const isTeacher = course && currentUserId && course.teacherId == currentUserId;
  // -----------------------------------------------

  useEffect(() => {
    fetch(`http://localhost:3000/api/courses/${courseId}`, { headers: authHeaders })
      .then(res => res.json())
      .then(data => setCourse(data))
      .catch(err => console.error(err));

    fetch(`http://localhost:3000/api/courses/${courseId}/materials`, { headers: authHeaders })
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setMaterials(data); })
      .catch(err => console.error(err));
  }, [courseId, token]);

  const handlePostMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const response = await fetch(`http://localhost:3000/api/courses/${courseId}/materials`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ title: newTitle, content: newContent })
      });

      const data = await response.json(); // Read the response

      if (response.ok) {
        setMaterials([data, ...materials]); 
        setNewTitle('');
        setNewContent('');
        setIsFormOpen(false);
      } else {
        // Alert the ACTUAL error from the backend!
        alert(`Error: ${data.error || "Failed to post material"}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network Error: Could not connect to the backend.");
    }
  };

  const handleDeleteClass = async () => {
    if (!window.confirm("Are you sure you want to delete this class? This cannot be undone.")) return;
    const res = await fetch(`http://localhost:3000/api/courses/${courseId}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    if (res.ok) navigate('/dashboard');
    else alert("Failed to delete class.");
  };

  const handleLeaveClass = async () => {
    if (!window.confirm("Are you sure you want to leave this class?")) return;
    const res = await fetch(`http://localhost:3000/api/courses/${courseId}/leave`, {
      method: 'DELETE',
      headers: authHeaders
    });
    if (res.ok) navigate('/dashboard');
    else alert("Failed to leave class.");
  };

  if (!course) return <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Loading stream...</div>;

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="class-details-page">
      <header className="class-header">
        <div className="header-left">
          <Link to="/dashboard" className="back-button">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="header-title">{course.title}</h1>
        </div>

        <div>
          {isTeacher ? (
            <button onClick={handleDeleteClass} className="danger-button">
              Delete Class
            </button>
          ) : (
            <button onClick={handleLeaveClass} className="danger-button">
              Leave Class
            </button>
          )}
        </div>
      </header>

      <main className="main-content">
        <div className="hero-banner">
          <h2 className="hero-title">{course.title}</h2>
          {course.description && (
            <p className="hero-desc">{course.description}</p>
          )}
        </div>

        <div className="stream-layout">
          {/* Left Column */}
          <div className="left-column">
            {isTeacher && (
              <div className="info-card">
                <div className="info-card-header">
                  <h3 className="info-card-title">Class code</h3>
                  <button className="icon-button">
                    <MoreVertical size={16} />
                  </button>
                </div>
                <p className="class-code-text">{course.classCode}</p>
              </div>
            )}
            <div className="info-card">
              <h3 className="info-card-title" style={{ marginBottom: '8px' }}>Upcoming</h3>
              <p className="upcoming-text">Woohoo, no work due in soon!</p>
              <div className="view-all-link">
                <button>View all</button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="right-column">
            {/* Stream Input Area (Teacher Only) */}
            {isTeacher && (
              <div className="post-input-card">
                {!isFormOpen ? (
                  <div className="post-input-closed" onClick={() => setIsFormOpen(true)}>
                    <div className="avatar">{initial}</div>
                    <span className="post-placeholder">Announce something to your class</span>
                  </div>
                ) : (
                  <form onSubmit={handlePostMaterial} className="post-form">
                    <div className="post-form-inputs">
                      <input 
                        type="text" 
                        placeholder="Material Title (e.g. Chapter 1 Reading)" 
                        className="form-title-input"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        autoFocus
                        required
                      />
                      <textarea 
                        placeholder="Announce something to your class" 
                        className="form-content-input"
                        value={newContent}
                        onChange={e => setNewContent(e.target.value)}
                      />
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" className="btn-cancel" onClick={() => setIsFormOpen(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn-post" disabled={!newTitle.trim()}>
                        <Send size={16} /> Post
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Timeline Stream Feed */}
            <div className="feed-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {materials.length === 0 ? (
                <div className="stream-empty">
                  <div className="empty-icon">
                    <Info size={32} />
                  </div>
                  <h3 className="empty-title">This is where you can talk to your class</h3>
                  <p className="empty-desc">
                    Use the stream to share announcements, post reading materials, and respond to student questions.
                  </p>
                </div>
              ) : (
                materials.map((mat) => (
                  <div key={mat.id} className="material-card">
                    <div className="material-header">
                      <div className="material-author-info">
                        <div className="avatar">
                           {course.title.charAt(0)}
                        </div>
                        <div>
                          <h3 className="material-title">{mat.title}</h3>
                          <p className="material-date">
                            {new Date(mat.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <button className="icon-button">
                        <MoreVertical size={20} />
                      </button>
                    </div>
                    {mat.content && (
                      <div className="material-content">
                        {mat.content}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}