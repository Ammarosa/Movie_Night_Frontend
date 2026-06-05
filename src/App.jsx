import React, { useState, useEffect } from 'react';
import ShowGrid from './components/ShowGrid';

export default function App() {
  const [shows, setShows] = useState([]);
  const [type, setType] = useState('movie'); // 'movie' or 'series'
  const [page, setPage] = useState(1);
  const [currentView, setCurrentView] = useState('home'); // 'home' or 'faves'
  
  // Search tracking states
  const [titleSearch, setTitleSearch] = useState(''); 
  const [yearSearch, setYearSearch] = useState('');
  const [ratingSearch, setRatingSearch] = useState('');

  // States to handle your Detail Overlay Modal Window
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [showDetails, setShowDetails] = useState(null);

  const apiBase = "http://localhost:5000";

  // Catalog Fetching Effect
  useEffect(() => {
    let url = currentView === 'faves' 
      ? `${apiBase}/favorites` 
      : `${apiBase}/${type}/p${page}`;
    
    if (currentView === 'home') {
      const queryParams = [];
      if (titleSearch) queryParams.push(`title=${encodeURIComponent(titleSearch)}`); 
      if (yearSearch) queryParams.push(`year=${yearSearch}`);
      if (ratingSearch) queryParams.push(`rating=${ratingSearch}`);
      
      if (queryParams.length > 0) {
        url += `?${queryParams.join('&')}`;
      }
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => setShows(data))
      .catch((err) => console.error("Error fetching shows:", err));
  }, [type, page, titleSearch, yearSearch, ratingSearch, currentView]);

  // Individual Show Details Fetching Effect
  useEffect(() => {
    if (!selectedShowId) {
      setShowDetails(null);
      return;
    }

    fetch(`${apiBase}/movie/detail/${selectedShowId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch details');
        return res.json();
      })
      .then((data) => setShowDetails(data))
      .catch((err) => console.error("Error fetching detail:", err));
  }, [selectedShowId]);

  // Function to send the favorite ID to your backend endpoint
  const handleAddToFavorites = (id) => {
    fetch(`${apiBase}/favorites/add/${id}`, {
      method: 'POST',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to add favorite');
        return res.json();
      })
      .then((data) => {
        alert("🎉 Added to your Favorites collection!");
      })
      .catch((err) => {
        console.error("Error adding to favorites:", err);
        alert("Failed to add to favorites.");
      });
  };

  // 🚀 NEW: Function to remove the item from favorites using its unique record ID
  const handleDeleteFavorite = (favRecordId) => {
    if (!favRecordId) {
      alert("Error: Missing favorite record reference mapping.");
      return;
    }

    fetch(`${apiBase}/favorites/delete/${favRecordId}`, {
      method: 'DELETE',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to delete favorite');
        return res.json();
      })
      .then((data) => {
        alert("🗑️ Removed from your Favorites!");
        setSelectedShowId(null); // Close the modal window
        
        // Refresh the current faves list on screen instantly
        setShows((prevShows) => prevShows.filter(show => show.favRecordId !== favRecordId));
      })
      .catch((err) => {
        console.error("Error deleting favorite:", err);
        alert("Failed to delete from favorites.");
      });
  };

  // Look up if the active open movie has a saved favorite record tracking ID attached to it
  const currentOpenMovieInState = shows.find(s => s._id === selectedShowId);
  const activeFavRecordId = currentOpenMovieInState?.favRecordId || null;

  return (
    <div style={styles.container}>
      
      {/* STICKY NAVIGATION BAR */}
      <nav style={styles.navbar}>
        <div style={styles.navBrand} onClick={() => { setCurrentView('home'); setPage(1); setTitleSearch(''); setYearSearch(''); setRatingSearch(''); setSelectedShowId(null); }}>
          🎬 <span style={styles.brandText}>Movie Night</span>
        </div>

        {currentView === 'home' && (
          <div style={styles.navFilters}>
            <input 
              type="text" 
              placeholder="Search by title..." 
              value={titleSearch}
              onChange={(e) => { setTitleSearch(e.target.value); setPage(1); }}
              style={{...styles.navInput, width: '260px'}} 
            />

            <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} style={styles.navInput}>
              <option value="movie">Movies</option>
              <option value="series">Series</option>
            </select>

            <input 
              type="number" 
              placeholder="Year" 
              value={yearSearch}
              onChange={(e) => { setYearSearch(e.target.value); setPage(1); }}
              style={{...styles.navInput, width: '100px'}}
            />

            <input 
              type="number" 
              step="0.1"
              placeholder="Min Rating" 
              value={ratingSearch}
              onChange={(e) => { setRatingSearch(e.target.value); setPage(1); }}
              style={{...styles.navInput, width: '110px'}}
            />
          </div>
        )}

        <div style={styles.navLinks}>
          <button 
            onClick={() => { setCurrentView('home'); setPage(1); setSelectedShowId(null); }} 
            style={{...styles.navBtn, backgroundColor: currentView === 'home' ? '#e50914' : 'transparent'}}
          >
            Home
          </button>
          <button 
            onClick={() => { setCurrentView('faves'); setSelectedShowId(null); }} 
            style={{...styles.navBtn, backgroundColor: currentView === 'faves' ? '#e50914' : 'transparent'}}
          >
            My Faves
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main style={styles.main}>
        <h2 style={{ marginBottom: '20px', color: '#fff' }}>
          {currentView === 'home' ? `Trending ${type === 'movie' ? 'Movies' : 'TV Shows'}` : 'Saved Favorites'}
        </h2>
        
        <ShowGrid shows={shows} onSelectShow={(id) => setSelectedShowId(id)} />
      </main>

      {/* PAGINATION */}
      {currentView === 'home' && (
        <div style={styles.pagination}>
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={styles.btn}>◀ Prev</button>
          <span style={styles.pageText}>Page {page}</span>
          <button disabled={shows.length < 10} onClick={() => setPage(p => p + 1)} style={styles.btn}>Next ▶</button>
        </div>
      )}

      {/* DETAILED OVERLAY MODAL COMPONENT WINDOW */}
      {selectedShowId && showDetails && (
        <div style={styles.modalOverlay} onClick={() => setSelectedShowId(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setSelectedShowId(null)}>×</button>
            <div style={styles.modalFlex}>
              <img 
                src={showDetails.poster || 'https://via.placeholder.com/300x450?text=No+Poster'} 
                alt={showDetails.title} 
                style={styles.modalPoster} 
              />
              <div style={styles.modalInfo}>
                <h2 style={styles.modalTitle}>{showDetails.title} ({showDetails.year})</h2>
                <p style={styles.modalMeta}>
                  ⭐ {showDetails.imdb?.rating || 'N/A'}/10 | 📅 {showDetails.released ? new Date(showDetails.released).toLocaleDateString() : 'N/A'}
                </p>
                <p style={styles.modalGenres}><strong>Genres:</strong> {showDetails.genres?.join(', ')}</p>
                <p style={styles.modalDirectors}><strong>Directors:</strong> {showDetails.directors?.join(', ')}</p>
                
                {/* 🚀 TOGGLE ACTION BUTTON BETWEEN ADD AND REMOVE CONFIGURATIONS */}
                {currentView === 'faves' ? (
                  <button 
                    onClick={() => handleDeleteFavorite(activeFavRecordId)} 
                    style={styles.deleteBtn}
                  >
                    ❌ Remove from Favorites
                  </button>
                ) : (
                  <button 
                    onClick={() => handleAddToFavorites(showDetails._id)} 
                    style={styles.favBtn}
                  >
                    ❤️ Add to Favorites
                  </button>
                )}

                <h3 style={{ marginTop: '20px', color: '#e50914' }}>Plot Summary</h3>
                <p style={styles.modalPlot}>{showDetails.fullplot || showDetails.plot || 'No plot layout available.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#121212', color: '#fff', minHeight: '100vh', fontFamily: 'sans-serif' },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 40px', backgroundColor: '#1a1a1a', borderBottom: '1px solid #333', position: 'sticky', top: 0, zIndex: 100, gap: '20px' },
  navBrand: { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '1.5rem' },
  brandText: { fontWeight: 'bold', color: '#e50914', letterSpacing: '0.5px' },
  navFilters: { display: 'flex', gap: '12px', flexGrow: 1, justifyContent: 'center' },
  navInput: { padding: '8px 12px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2a2a2a', color: '#fff', fontSize: '0.9rem' },
  navLinks: { display: 'flex', gap: '10px' },
  navBtn: { padding: '8px 16px', color: '#fff', border: '1px solid #444', borderRadius: '4px', cursor: 'pointer', transition: 'background-color 0.2s', fontWeight: 'bold' },
  main: { padding: '30px', maxWidth: '1200px', margin: '0 auto' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '20px 0 40px 0' },
  btn: { padding: '10px 20px', backgroundColor: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  pageText: { fontSize: '1.1rem', fontWeight: 'bold' },
  
  // Modal Overlay Styles
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' },
  modalContent: { backgroundColor: '#1a1a1a', borderRadius: '8px', maxWidth: '800px', width: '100%', padding: '30px', position: 'relative', border: '1px solid #333', maxHeight: '90vh', overflowY: 'auto' },
  closeBtn: { position: 'absolute', top: '15px', right: '20px', backgroundColor: 'transparent', border: 'none', color: '#aaa', fontSize: '2rem', cursor: 'pointer' },
  modalFlex: { display: 'flex', gap: '30px', flexWrap: 'wrap' },
  modalPoster: { width: '250px', height: '375px', borderRadius: '6px', objectFit: 'cover', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' },
  modalInfo: { flex: 1, minWidth: '300px' },
  modalTitle: { margin: '0 0 10px 0', fontSize: '2rem' },
  modalMeta: { color: '#aaa', fontSize: '1rem', marginBottom: '15px' },
  modalGenres: { margin: '5px 0', color: '#ddd' },
  modalDirectors: { margin: '5px 0', color: '#ddd' },
  modalPlot: { color: '#bbb', lineHeight: '1.6', marginTop: '10px' },
  
  favBtn: { marginTop: '15px', padding: '10px 20px', backgroundColor: 'transparent', color: '#e50914', border: '2px solid #e50914', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s', fontSize: '1rem' },
  
  // 🚀 NEW: Remove Button Styling
  deleteBtn: { marginTop: '15px', padding: '10px 20px', backgroundColor: 'transparent', color: '#aaa', border: '2px solid #555', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s', fontSize: '1rem' }
};