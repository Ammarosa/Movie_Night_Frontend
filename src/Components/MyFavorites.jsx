import React, { useState, useEffect } from 'react';

export default function MyFavorites({ apiBase }) {
  const [favorites, setFavorites] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [isWatched, setIsWatched] = useState(false);

  const fetchFavorites = () => {
    fetch(`${apiBase}/favorites/show`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setFavorites(data);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleDelete = (id) => {
    fetch(`${apiBase}/favorites/delete/${id}`, { method: 'DELETE' })
      .then(() => fetchFavorites())
      .catch((err) => console.error(err));
  };

  const startEditing = (fav) => {
    setEditingId(fav._id);
    setNoteText(fav.note || '');
    setIsWatched(fav.watched || false);
  };

  const handleUpdate = (id) => {
    fetch(`${apiBase}/favorites/update/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: noteText, watched: isWatched })
    })
      .then((res) => res.json())
      .then(() => {
        setEditingId(null);
        fetchFavorites();
      })
      .catch((err) => console.error(err));
  };

  return (
    <div>
      <h2>My Saved Favorites</h2>
      {favorites.length === 0 ? (
        <p style={{ color: '#aaa' }}>Your favorites list is completely empty.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {favorites.map((fav) => (
            <div key={fav._id} style={favStyles.card}>
              <div>
                <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#aaa' }}>Show ID Reference: {fav.showID}</p>
                <span style={{ 
                  backgroundColor: fav.watched ? '#2e7d32' : '#c62828', 
                  padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' 
                }}>
                  {fav.watched ? '✅ Watched' : '⏳ Unwatched'}
                </span>
                <p style={{ marginTop: '10px', color: '#eee' }}>
                  <strong>Notes:</strong> {fav.note || "No custom user notes added yet."}
                </p>
              </div>

              {editingId === fav._id ? (
                <div style={favStyles.editForm}>
                  <input 
                    type="text" 
                    value={noteText} 
                    onChange={(e) => setNoteText(e.target.value)} 
                    placeholder="Update personal show notes..." 
                    style={favStyles.inlineInput}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={isWatched} 
                      onChange={(e) => setIsWatched(e.target.checked)} 
                    />
                    Mark Watched
                  </label>
                  <button onClick={() => handleUpdate(fav._id)} style={favStyles.saveBtn}>Save</button>
                  <button onClick={() => setEditingId(null)} style={favStyles.cancelBtn}>Cancel</button>
                </div>
              ) : (
                <div>
                  <button onClick={() => startEditing(fav)} style={favStyles.editBtn}>✏️ Edit</button>
                  <button onClick={() => handleDelete(fav._id)} style={favStyles.deleteBtn}>🗑️ Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const favStyles = {
  card: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1f1f1f', padding: '20px', borderRadius: '6px', border: '1px solid #333' },
  editBtn: { backgroundColor: '#333', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' },
  deleteBtn: { backgroundColor: '#b71c1c', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '4px', cursor: 'pointer' },
  editForm: { display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#2a2a2a', padding: '10px', borderRadius: '4px' },
  inlineInput: { padding: '6px', backgroundColor: '#111', color: '#fff', border: '1px solid #444', borderRadius: '4px', width: '200px' },
  saveBtn: { backgroundColor: '#2e7d32', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  cancelBtn: { backgroundColor: '#555', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }
};

