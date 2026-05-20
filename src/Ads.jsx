import { useState, useEffect } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const API_URL = "http://api.theparcelapp.in/ads/";

const Ads = () => {
  const [ads, setAds] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // FORM STATES
  const [title, setTitle] = useState("");
  const [image, setImage] = useState(null);
  const [placement, setPlacement] = useState("home");
  const [adType, setAdType] = useState("banner");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // FILTERS
  const [filterPlacement, setFilterPlacement] = useState("");
  const [filterType, setFilterType] = useState("");

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchAds();
  }, []);

  // FETCH
  const fetchAds = async () => {
    try {
      const res = await axios.get(`${API_URL}all-ads`);
      setAds(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // FORMAT DATE
  const formatDateTime = (date) => {
    if (!date) return "";
    return new Date(date).toISOString();
  };

  // SAVE (ADD / EDIT)
  const handleSave = async () => {
    const formData = new FormData();

    formData.append("title", title);
    formData.append("placement", placement);
    formData.append("ad_type", adType);
    formData.append("redirect_url", redirectUrl);
    formData.append("is_active", isActive);

    if (startDate)
      formData.append("start_date", formatDateTime(startDate));

    if (endDate)
      formData.append("end_date", formatDateTime(endDate));

    if (image) formData.append("image", image);

    try {
      if (editId) {
        await axios.put(`${API_URL}${editId}/`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await axios.post(API_URL, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      fetchAds();
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Failed to save ad");
    }
  };

  // EDIT
  const handleEdit = (ad) => {
    setTitle(ad.title || "");
    setPlacement(ad.placement || "home");
    setAdType(ad.ad_type || "banner");
    setRedirectUrl(ad.redirect_url || "");
    setIsActive(ad.is_active ?? true);

    setStartDate(ad.start_date?.slice(0, 16) || "");
    setEndDate(ad.end_date?.slice(0, 16) || "");

    setEditId(ad.id);
    setShowModal(true);
  };

  // DELETE
  const handleDelete = async (id) => {
    if (window.confirm("Delete this ad?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        fetchAds();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // RESET
  const resetForm = () => {
    setTitle("");
    setImage(null);
    setPlacement("home");
    setAdType("banner");
    setRedirectUrl("");
    setIsActive(true);
    setStartDate("");
    setEndDate("");
    setEditId(null);
    setShowModal(false);
  };

  // FILTER
  const filteredAds = ads.filter((ad) => {
    return (
      (filterPlacement ? ad.placement === filterPlacement : true) &&
      (filterType ? ad.ad_type === filterType : true)
    );
  });

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-success">Ads Management</h4>
          <button className="btn btn-success" onClick={() => setShowModal(true)}>
            + Add Ad
          </button>
        </div>

        {/* FILTERS */}
        <div className="card shadow-sm mb-3">
          <div className="card-body row g-2">
            <div className="col-md-4">
              <select
                className="form-select"
                value={filterPlacement}
                onChange={(e) => setFilterPlacement(e.target.value)}
              >
                <option value="">All Placement</option>
                <option value="home">Home</option>
                <option value="category">Category</option>
              </select>
            </div>

            <div className="col-md-4">
              <select
                className="form-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All Type</option>
                <option value="banner">Banner</option>
                <option value="popup">Popup</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="card shadow-sm border-success">
          <div className="card-body table-responsive">
            <table className="table table-hover align-middle">
              <thead className="bg-success text-white">
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Placement</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th width="200">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAds.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No Ads Found
                    </td>
                  </tr>
                ) : (
                  filteredAds.map((ad, i) => (
                    <tr key={ad.id}>
                      <td>{i + 1}</td>

                      <td>
                        <img
                          src={`http://api.theparcelapp.in/${ad.image_url}`}
                          alt="ad"
                          style={{
                            width: 60,
                            height: 40,
                            borderRadius: 6,
                            objectFit: "cover",
                          }}
                        />
                      </td>

                      <td>{ad.title}</td>
                      <td>{ad.placement}</td>
                      <td>{ad.ad_type}</td>

                      <td>
                        <span
                          className={`badge ${
                            ad.is_active ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {ad.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleEdit(ad)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(ad.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal show fade d-block">
          <div className="modal-dialog">
            <div className="modal-content">

              <div className="modal-header bg-success text-white">
                <h5>{editId ? "Edit Ad" : "Add Ad"}</h5>
                <button className="btn-close btn-close-white" onClick={resetForm}></button>
              </div>

              <div className="modal-body">

                <input
                  className="form-control mb-2"
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <input
                  type="file"
                  className="form-control mb-2"
                  onChange={(e) => setImage(e.target.files[0])}
                />

                <select
                  className="form-select mb-2"
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value)}
                >
                  <option value="home">Home</option>
                  <option value="category">Category</option>
                </select>

                <select
                  className="form-select mb-2"
                  value={adType}
                  onChange={(e) => setAdType(e.target.value)}
                >
                  <option value="banner">Banner</option>
                  <option value="popup">Popup</option>
                </select>

                <input
                  className="form-control mb-2"
                  placeholder="Redirect URL"
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                />

                {/* Start Date */}
                <input
                  type="datetime-local"
                  className="form-control mb-2"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />

                {/* End Date */}
                <input
                  type="datetime-local"
                  className="form-control mb-2"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />

                {/* Status */}
                <select
                  className="form-select mb-2"
                  value={isActive}
                  onChange={(e) => setIsActive(e.target.value === "true")}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>

              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button className="btn btn-success" onClick={handleSave}>
                  {editId ? "Update" : "Save"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* STYLE */}
      <style>
        {`
          .card {
            border-radius: 14px;
          }
        `}
      </style>
    </DashboardLayout>
  );
};

export default Ads;