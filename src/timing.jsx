import { useState, useEffect } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/timing/`;

const Timing = () => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [timings, setTimings] = useState([]);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchTimings();
  }, []);

  // Detect correct ID field
  const getId = (timing) => timing.id ?? timing.timing_id ?? timing.pk;

  const fetchTimings = async () => {
    try {
      const response = await axios.get(API_URL);
      setTimings(response.data);
    } catch (error) {
      console.error("Error fetching timings:", error);
      alert("Failed to fetch timings");
    }
  };

  // Convert HH:MM → HH:MM:SS
  const formatBackendTime = (time) => {
  if (!time) return "";
  return time.slice(0, 5); // Always HH:MM
};

  const handleSave = async () => {
    if (!name.trim() || !startTime || !endTime) {
      alert("All fields are required");
      return;
    }

    const payload = {
      name,
      start_time: formatBackendTime(startTime),
      end_time: formatBackendTime(endTime),
      is_active: isActive,
    };

    try {
      if (editId) {
        await axios.put(`${API_URL}${editId}/`, null, {
          params: payload,
        });

        setTimings((prev) =>
          prev.map((timing) =>
            getId(timing) === editId
              ? { ...timing, ...payload }
              : timing
          )
        );
      } else {
        const response = await axios.post(API_URL, null, {
          params: payload,
        });

        const newTiming = {
          ...payload,
          id:
            response.data?.id ??
            response.data?.timing_id ??
            response.data?.pk,
        };

        setTimings((prev) => [...prev, newTiming]);
      }

      resetForm();
    } catch (error) {
      console.error("Error saving timing:", error);
      alert(error.response?.data?.detail || "Failed to save timing");
    }
  };

  const handleEdit = (timing) => {
    setName(timing.name);
    setStartTime(timing.start_time?.slice(0, 5));
    setEndTime(timing.end_time?.slice(0, 5));
    setIsActive(timing.is_active);
    setEditId(getId(timing));
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid timing ID");
      return;
    }

    if (window.confirm("Are you sure you want to delete this timing?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        setTimings((prev) =>
          prev.filter((timing) => getId(timing) !== id)
        );
      } catch (error) {
        console.error("Error deleting timing:", error);
        alert("Failed to delete timing");
      }
    }
  };

  const resetForm = () => {
    setName("");
    setStartTime("");
    setEndTime("");
    setIsActive(true);
    setEditId(null);
    setShowModal(false);
  };

  const formatTime = (time) => {
    if (!time) return "";
    return new Date(`1970-01-01T${time}`).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-success">Timing Management</h4>
          <button
            className="btn btn-success"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            + Add Timing
          </button>
        </div>

        {/* Table */}
        <div className="card shadow-sm border-success">
          <div className="card-body">
            <table className="table table-hover align-middle">
              <thead className="bg-success text-white">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Status</th>
                  <th width="200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {timings.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No Timings Added
                    </td>
                  </tr>
                ) : (
                  timings.map((timing, index) => {
                    const id = getId(timing);
                    return (
                      <tr key={id ?? index}>
                        <td>{index + 1}</td>
                        <td className="fw-semibold">{timing.name}</td>
                        <td>{formatTime(timing.start_time)}</td>
                        <td>{formatTime(timing.end_time)}</td>
                        <td>
                          <span
                            className={`badge ${
                              timing.is_active
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >
                            {timing.is_active
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-success me-2"
                            onClick={() => handleEdit(timing)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show fade d-block">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title">
                  {editId ? "Edit Timing" : "Add Timing"}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="modal-body">

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Start Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={startTime}
                    onChange={(e) =>
                      setStartTime(e.target.value)
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    End Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={endTime}
                    onChange={(e) =>
                      setEndTime(e.target.value)
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Status
                  </label>
                  <select
                    className="form-select"
                    value={isActive}
                    onChange={(e) =>
                      setIsActive(e.target.value === "true")
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>

              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-success"
                  onClick={handleSave}
                >
                  {editId ? "Update" : "Save"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Timing;