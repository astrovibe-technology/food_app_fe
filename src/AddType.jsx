import { useState, useEffect } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/type/`;

const AddType = () => {
  const [showModal, setShowModal] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [types, setTypes] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch all types on load
  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    try {
      const response = await axios.get(`${API_URL}`);
      setTypes(response.data);
    } catch (error) {
      console.error("Error fetching types:", error);
      alert("Failed to fetch types");
    }
  };

  // SAVE OR UPDATE
 // ADD
const handleSave = async () => {
  if (!typeName.trim()) {
    alert("Type name is required");
    return;
  }

  try {
    if (editId) {
      // UPDATE
      await axios.put(`${API_URL}${editId}/`, null, {
        params: { name: typeName, is_active: true },
      });

      setTypes((prev) =>
        prev.map((type) =>
          type.id === editId ? { ...type, name: typeName } : type
        )
      );
    } else {
      // ADD
      const response = await axios.post(API_URL, null, {
        params: { name: typeName, is_active: true },
      });

      // Backend returns message + id + name
      const newType = {
        id: response.data.id,
        name: response.data.name,
      };
      setTypes((prev) => [...prev, newType]);
    }

    setTypeName("");
    setEditId(null);
    setShowModal(false);
  } catch (error) {
    console.error("Error saving type:", error);
    alert(error.response?.data?.detail || "Failed to save type");
  }
};


  // EDIT
  const handleEdit = (type) => {
    setTypeName(type.name);
    setEditId(type.id);
    setShowModal(true);
  };

  // DELETE
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this type?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        setTypes((prev) => prev.filter((type) => type.id !== id));
      } catch (error) {
        console.error("Error deleting type:", error);
        alert("Failed to delete type");
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-success">Food Types</h4>
          <button
            className="btn btn-success"
            onClick={() => {
              setEditId(null);
              setTypeName("");
              setShowModal(true);
            }}
          >
            + Add Type
          </button>
        </div>

        {/* Table Card */}
        <div className="card shadow-sm border-success">
          <div className="card-body">
            <table className="table table-hover align-middle">
              <thead className="bg-success text-white">
                <tr>
                  <th>#</th>
                  <th>Type Name</th>
                  <th width="200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="text-center text-muted">
                      No Types Added
                    </td>
                  </tr>
                ) : (
                  types.map((type, index) => (
                    <tr key={type.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{type.name}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleEdit(type)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(type.id)}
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

      {/* Modal */}
      {showModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title">{editId ? "Edit Type" : "Add Type"}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Type Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter type name"
                    value={typeName}
                    onChange={(e) => setTypeName(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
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
    </DashboardLayout>
  );
};

export default AddType;
