/**
 * guide_imgs.jsx
 * Image browser with search, tag filter, grid/carousel views, and lightbox.
 */

const { useState, useEffect, useMemo } = React;

function parseImage(row) {
    const filename = row.image_file || row.image_url.split('/').pop();
    const parts = filename.replace(/\.[^.]+$/, '').split('_');
    return {
        id: row.id,
        url: '../static/images/' + filename,
        desc: parts[0] || '',
        floor: parts[1] || '',
        diff: parts[2] || '',
    };
}

function Skeletons() {
    return (
        <div className="skeleton-grid">
            {Array.from({ length: 8 }).map((_, i) => (
                <div className="skeleton-card" key={i} />
            ))}
        </div>
    );
}

function ImageGrid({ images, onSelect }) {
    if (images.length === 0) {
        return <div className="state-msg">No images match your search and filter.</div>;
    }

    return (
        <div className="image-grid">
            {images.map((img, i) => (
                <div className="image-card" key={img.id} onClick={() => onSelect(i)}>
                    <img src={img.url} alt={img.desc} loading="lazy" />
                    <div className="image-card-overlay">
                        <div className="image-card-desc">{img.desc}</div>
                        <div className="image-card-tags">
                            {img.floor && <span className="img-tag img-tag-floor">Floor {img.floor}</span>}
                            {img.diff && <span className="img-tag img-tag-diff">{img.diff}</span>}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Carousel({ images }) {
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        setIdx(0);
    }, [images]);

    useEffect(() => {
        function onKey(e) {
            if (!images.length) return;
            if (e.key === 'ArrowLeft') setIdx(i => (i - 1 + images.length) % images.length);
            if (e.key === 'ArrowRight') setIdx(i => (i + 1) % images.length);
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [images.length]);

    if (images.length === 0) return <div className="state-msg">No images to show.</div>;

    const img = images[idx];
    return (
        <div className="carousel-wrap">
            <div className="carousel-stage">
                <img key={img.url} src={img.url} alt={img.desc} />
                <button className="carousel-arrow prev" onClick={() => setIdx(i => (i - 1 + images.length) % images.length)}>‹</button>
                <button className="carousel-arrow next" onClick={() => setIdx(i => (i + 1) % images.length)}>›</button>
            </div>
            <div className="carousel-meta">
                <div className="carousel-desc">{img.desc}</div>
                <div className="carousel-tags-row">
                    {img.floor && <span className="img-tag img-tag-floor">Floor {img.floor}</span>}
                    {img.diff && <span className="img-tag img-tag-diff">{img.diff}</span>}
                </div>
                <div className="carousel-counter">{idx + 1} / {images.length}</div>
            </div>
        </div>
    );
}

function Lightbox({ image, onClose }) {
    useEffect(() => {
        function onKey(e) {
            if (e.key === 'Escape') onClose();
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
        <div className="lightbox-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <button className="lightbox-close" onClick={onClose}>✕</button>
            <img className="lightbox-img" src={image.url} alt={image.desc} />
        </div>
    );
}

function GuideApp() {
    const [images, setImages] = useState([]);
    const [tags, setTags] = useState([]);
    const [activeTag, setActiveTag] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [view, setView] = useState('grid');
    const [loading, setLoading] = useState(true);
    const [lightbox, setLightbox] = useState(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.has('tag')) setActiveTag(params.get('tag'));
    }, []);

    useEffect(() => {
        fetch('../api.php?action=guide_tags')
            .then(r => r.json())
            .then(data => Array.isArray(data) && setTags(data))
            .catch(() => {});
    }, []);

    useEffect(() => {
        setLoading(true);
        const url = '../api.php?action=guide_images' + (activeTag ? `&tag=${encodeURIComponent(activeTag)}` : '');
        fetch(url)
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data)) setImages(data.map(parseImage));
                else setImages([]);
            })
            .catch(() => setImages([]))
            .finally(() => setLoading(false));
    }, [activeTag]);

    const filteredImages = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return images;
        return images.filter(img => img.desc.toLowerCase().includes(q));
    }, [images, searchQuery]);

    function handleTagChange(tag) {
        setActiveTag(tag);
        const url = tag ? `guide_imgs.html?tag=${encodeURIComponent(tag)}` : 'guide_imgs.html';
        window.history.pushState({}, '', url);
    }

    return (
        <>
            <div className="filter-bar">
                <label className="filter-label" htmlFor="guide-search">Search:</label>
                <input
                    id="guide-search"
                    className="filter-search"
                    type="text"
                    placeholder="Type a location name..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />

                <label className="filter-label" htmlFor="guide-tag-filter">Filter by:</label>
                <select
                    id="guide-tag-filter"
                    className="filter-select"
                    value={activeTag}
                    onChange={e => handleTagChange(e.target.value)}
                >
                    <option value="">All images</option>
                    {tags.map(t => (
                        <option key={t.name} value={t.name}>{t.name}</option>
                    ))}
                </select>

                <div className="view-toggle">
                    <button
                        className={`view-btn ${view === 'grid' ? 'active' : ''}`}
                        onClick={() => setView('grid')}
                    >
                        Grid
                    </button>
                    <button
                        className={`view-btn ${view === 'carousel' ? 'active' : ''}`}
                        onClick={() => setView('carousel')}
                    >
                        Carousel
                    </button>
                </div>
            </div>

            <p className="filter-count">
                Showing {filteredImages.length} of {images.length} images
            </p>

            {loading ? (
                <Skeletons />
            ) : view === 'grid' ? (
                <ImageGrid images={filteredImages} onSelect={i => setLightbox(filteredImages[i])} />
            ) : (
                <Carousel images={filteredImages} />
            )}

            {lightbox && <Lightbox image={lightbox} onClose={() => setLightbox(null)} />}
        </>
    );
}

ReactDOM.createRoot(document.getElementById('guide-app')).render(<GuideApp />);
