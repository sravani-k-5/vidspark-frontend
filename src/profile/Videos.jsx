// import { useEffect, useState } from "react";
// import axios from "axios";

// const Video = () => {
//   const [videos, setVideos] = useState([]);

//   useEffect(() => {
//     axios.get("https://vidspark-backend.onrender.com/videos")
//       .then((response) => setVideos(response.data))
//       .catch((error) => console.error("Error fetching videos:", error));
//   }, []);

//   return (
//     <div>
//       <h2>Uploaded Videos</h2>
//       {videos.length === 0 ? (
//         <p>No videos found.</p>
//       ) : (
//         videos.map((video) => (
//           <div key={video._id}>
//             <h3>{video.filename}</h3>
//             <video width="400" controls>
//               <source src={`http://localhost:5000/video/${video.filename}`} type="video/mp4" />
//             </video>
//           </div>
//         ))
//       )}
//     </div>
//   );
// };

// export default Video;



import { useEffect, useState } from "react";
import axios from "axios";
import "./Videos.css";

const API_URL = "https://vidspark-backend.onrender.com";

const Video = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVideos = () => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_URL}/videos`)
      .then((response) => setVideos(response.data))
      .catch((err) => {
        console.error("Error fetching videos:", err);
        setError("Couldn't load videos. The server may be waking up, try again in a moment.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchVideos, []);

  return (
    <section className="videos-page">
      <header className="videos-header">
        <h2>Uploaded Videos</h2>
        <p>{videos.length > 0 ? `${videos.length} video${videos.length > 1 ? "s" : ""}` : "Fresh sparks appear here"}</p>
      </header>

      {loading && (
        <div className="videos-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="video-card skeleton">
              <div className="skeleton-media" />
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="videos-state">
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchVideos}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && videos.length === 0 && (
        <div className="videos-state">
          <p>No videos found yet. Upload the first one!</p>
        </div>
      )}

      {!loading && !error && videos.length > 0 && (
        <div className="videos-grid">
          {videos.map((video) => (
            <article key={video._id} className="video-card">
              <div className="video-media">
                <video controls preload="metadata">
                  <source src={`${API_URL}/video/${video.filename}`} type="video/mp4" />
                </video>
              </div>
              <div className="video-body">
                {video.category && <span className="video-tag">{video.category}</span>}
                <h3 title={video.title || video.filename}>{video.title || video.filename}</h3>
                {video.description && <p>{video.description}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default Video;