// import { useState } from "react";
// import { FaTimes, FaCloudUploadAlt } from "react-icons/fa";
// import axios from "axios";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import "./Upload.css"; // Importing CSS file

// const Upload = ({ onClose }) => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [category, setCategory] = useState("");

//   const handleFileSelect = (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       setSelectedFile(file);
//     }
//   };

//   const handleUpload = async () => {
//     if (!selectedFile || !title || !description || !category) {
//       toast.error("Please fill all fields and select a video file.", { position: "top-center", autoClose: 3000 });
//       return;
//     }

//     const formData = new FormData();
//     formData.append("source", selectedFile);
//     formData.append("title", title);
//     formData.append("description", description);
//     formData.append("category", category);

//     try {
//       await axios.post("https://vidspark-backend.onrender.com/videoUpload", formData);
//       toast.success("Video uploaded successfully!", { position: "top-center", autoClose: 2000 });

//       // Close modal after success with delay
//       setTimeout(() => {
//         onClose();
//       }, 2500);
//     } catch (error) {
//       console.error("Error uploading video:", error);
//       toast.error("Failed to upload video. Please try again.", { position: "top-center", autoClose: 3000 });
//     }
//   };

//   return (
//     <div className="modal-overlay">
//       <div className="modal-content">
//         {/* Toast notifications */}
//         <ToastContainer />

//         <div className="modal-header">
//           <h2>Upload Video</h2>
//           <FaTimes className="close-icon" onClick={onClose} />
//         </div>

//         <div className="upload-area">
//           <FaCloudUploadAlt className="upload-icon" />
//           <p>Select a file to upload</p>
//           <input type="file" accept="video/*" style={{ display: "none" }} id="fileInput" onChange={handleFileSelect} />
//           <button className="upload-btn" onClick={() => document.getElementById("fileInput").click()}>
//             Select Video Files
//           </button>
//           {selectedFile && <p className="file-name">Selected: {selectedFile?.name}</p>}

//           <form className="upload-form">
//             <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Video Title" />
//             <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Video Description" />
//             <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required placeholder="Category (e.g. Comedy, Horror)" />
//           </form>

//           <button className="upload-btn" onClick={handleUpload}>Upload</button>
//           <button className="close-upload-btn" onClick={onClose}>
//             <FaTimes /> Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Upload;










import { useState, useRef, useEffect } from "react";
import { FaTimes, FaCloudUploadAlt, FaFilm } from "react-icons/fa";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Upload.css";

const API_URL = "https://vidspark-backend.onrender.com";
const CATEGORIES = ["Education", "Entertainment", "Technology", "Gaming", "Comedy", "Horror", "Music", "Other"];

const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

const Upload = ({ onClose, onUploaded }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  // Build a preview URL for the chosen video and clean it up afterwards
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const acceptFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error("Please choose a video file.", { position: "top-center", autoClose: 3000 });
      return;
    }
    setSelectedFile(file);
  };

  const handleFileSelect = (event) => acceptFile(event.target.files[0]);

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim() || !description.trim() || !category) {
      toast.error("Please fill all fields and select a video file.", { position: "top-center", autoClose: 3000 });
      return;
    }

    const formData = new FormData();
    formData.append("source", selectedFile);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("category", category);

    try {
      setUploading(true);
      setProgress(0);
      await axios.post(`${API_URL}/videoUpload`, formData, {
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
      toast.success("Video uploaded successfully!", { position: "top-center", autoClose: 2000 });
      if (onUploaded) onUploaded();
      setTimeout(() => onClose && onClose(), 2200);
    } catch (error) {
      console.error("Error uploading video:", error);
      toast.error("Failed to upload video. Please try again.", { position: "top-center", autoClose: 3000 });
      setUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => !uploading && onClose && onClose()}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <ToastContainer theme="dark" />

        <div className="modal-header">
          <div>
            <h2>Upload Video</h2>
            <p className="modal-subtitle">Share your next spark with the world</p>
          </div>
          <button className="close-icon" onClick={onClose} disabled={uploading} aria-label="Close">
            <FaTimes />
          </button>
        </div>

        {/* Drop zone / preview */}
        {!selectedFile ? (
          <div
            className={`drop-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <FaCloudUploadAlt className="upload-icon" />
            <p className="drop-title">Drag &amp; drop your video here</p>
            <p className="drop-hint">or click to browse (MP4, MOV, WebM…)</p>
          </div>
        ) : (
          <div className="preview-card">
            <video src={previewUrl} controls className="preview-video" />
            <div className="preview-info">
              <FaFilm />
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">{formatSize(selectedFile.size)}</span>
              <button className="change-btn" onClick={() => fileInputRef.current.click()} disabled={uploading}>
                Change
              </button>
            </div>
          </div>
        )}
        <input ref={fileInputRef} type="file" accept="video/*" hidden onChange={handleFileSelect} />

        {/* Form */}
        <form className="upload-form" onSubmit={(e) => e.preventDefault()}>
          <label>
            Title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your video a catchy title"
              maxLength={100}
            />
          </label>

          <label>
            Description
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this video about?"
            />
          </label>

          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </form>

        {uploading && (
          <div className="progress-wrap">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
            <span className="progress-text">{progress}%</span>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Upload;