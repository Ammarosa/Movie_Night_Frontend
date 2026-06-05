import React from 'react';

export default function ShowGrid({ shows, onSelectShow }) {
  if (!shows || shows.length === 0) {
    return <p style={{ textAlign: 'center', color: '#aaa' }}>No shows found matching your criteria.</p>;
  }

  return (
    <div style={styles.grid}>
      {shows.map((show) => (
        // 🚨 MAKE SURE THE ONCLICK IS PRESENT ON THE CARD CONTAINER 🚨
        <div 
          key={show._id} 
          style={styles.card} 
          onClick={() => onSelectShow(show._id)} 
        >
          <img 
            src={show.poster || 'https://via.placeholder.com/150x225?text=No+Poster'} 
            alt={show.title} 
            style={styles.poster} 
          />
          <h3 style={styles.title}>{show.title}</h3>
          <p style={styles.meta}>📅 {show.year} | ⭐ {show.imdb?.rating || 'N/A'}</p>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '25px' },
  card: { backgroundColor: '#1a1a1a', borderRadius: '6px', padding: '12px', border: '1px solid #333', cursor: 'pointer', transition: 'transform 0.2s' },
  poster: { width: '100%', height: '280px', objectFit: 'cover', borderRadius: '4px', marginBottom: '10px' },
  title: { fontSize: '1rem', margin: '5px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' },
  meta: { fontSize: '0.85rem', color: '#aaa', margin: 0 }
};