import React, { useState, useEffect } from 'react';

export default function ShowDetail({ showId, apiBase, onBack }) {
  const [show, setShow] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetch(`${apiBase}/info/${showId}`)
      .then((res) => res.json())
      .then((data) => setShow(data))
      .catch((err) => console.error(err));
  }, [showId, apiBase]);

  const handleAddToFaves = () => {
    fetch(`${apiBase}/favorites/add/${showId}`, { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        if (data.msg) setStatusMsg('🎉 ' + data.msg);
        else if (data.error) setStatusMsg('ℹ️ ' + data.error);
      })
      .catch((err) => setStatusMsg('Error executing request.'));
  };

  if (!show) return <p style={{ padding: '20px' }}>Loading details...</p>;

  return (
    <div>
      <button onClick={onBack} style={{ padding: '10px 15px', marginBottom: '20px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: 'none', borderRadius: '4px' }}>◀ Back to Grid</button>
      
      <div style={{ display: 'flex', gap: '40px', marginTop: '10px', flexWrap: 'wrap' }}>
        <img 
          src={show.poster || 'https://via.placeholder.com/300x450?text=No+Poster'} 
          alt={show.title} 
          style={{ width: '350px', borderRadius: '8px', objectFit: 'cover', maxHeight: '500px' }}
        />
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h2>{show.title}</h2>
          <p style={{ fontSize: '1.2rem', color: '#ffb400' }}>Rating: ⭐ {show.imdb?.rating || 'N/A'}</p>
          <p><strong>Year:</strong> {show.year}</p>
          <p><strong>Released:</strong> {show.released || 'N/A'}</p>
          <p><strong>Genres:</strong> {Array.isArray(show.genres) ? show.genres.join(', ') : 'N/A'}</p>
          <p><strong>Directors:</strong> {Array.isArray(show.directors) ? show.directors.join(', ') : 'N/A'}</p>
          <p style={{ lineHeight: '1.6', marginTop: '20px', color: '#ddd' }}>{show.fullplot || show.plot || 'No description available.'}</p>

          <div style={{ marginTop: '30px' }}>
            <button onClick={handleAddToFaves} style={{ padding: '12px 24px', backgroundColor: '#E50914', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}>❤️ Add to Faves</button>
            {statusMsg && <p style={{ marginLeft: '15px', display: 'inline-block', fontWeight: 'bold' }}>{statusMsg}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}