import { useState, useEffect } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/faq`;

const Faq = () => {
  const [faqs, setFaqs] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    try {
      const res = await axios.get(`${API_URL}/`);
      setFaqs(res.data);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
    }
  };

  const handleSave = async () => {
    if (!question.trim() || !answer.trim()) {
      alert("All fields are required");
      return;
    }

    try {
      const payload = {
        question,
        answer,
        is_active: isActive,
      };

      if (editId) {
        await axios.put(`${API_URL}/update/${editId}`, null, {
          params: payload,
        });

        setFaqs((prev) =>
          prev.map((faq) =>
            faq.id === editId ? { ...faq, ...payload } : faq
          )
        );
      } else {
        const res = await axios.post(`${API_URL}/add`, null, {
          params: payload,
        });

        const newFaq = {
          ...payload,
          id: res.data?.id,
        };

        setFaqs((prev) => [...prev, newFaq]);
      }

      resetForm();

    } catch (error) {
      console.error("Error saving FAQ:", error);
      alert("Failed to save FAQ");
    }
  };

  const handleEdit = (faq) => {
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setIsActive(faq.is_active);
    setEditId(faq.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      await axios.delete(`${API_URL}/delete/${id}`);

      setFaqs((prev) => prev.filter((faq) => faq.id !== id));

    } catch (error) {
      console.error("Error deleting FAQ:", error);
      alert("Failed to delete FAQ");
    }
  };

  const resetForm = () => {
    setQuestion("");
    setAnswer("");
    setIsActive(true);
    setEditId(null);
    setShowModal(false);
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-success">FAQ Management</h4>

          <button
            className="btn btn-success"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            + Add FAQ
          </button>
        </div>

        {/* Table */}
        <div className="card shadow-sm border-success">
          <div className="card-body">

            <table className="table table-hover align-middle">

              <thead className="bg-success text-white">
                <tr>
                  <th>#</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Status</th>
                  <th width="200">Actions</th>
                </tr>
              </thead>

              <tbody>

                {faqs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No FAQs Found
                    </td>
                  </tr>
                ) : (
                  faqs.map((faq, index) => (
                    <tr key={faq.id}>

                      <td>{index + 1}</td>

                      <td className="fw-semibold">
                        {faq.question}
                      </td>

                      <td>{faq.answer}</td>

                      <td>
                        <span
                          className={`badge ${
                            faq.is_active
                              ? "bg-success"
                              : "bg-danger"
                          }`}
                        >
                          {faq.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>

                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleEdit(faq)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(faq.id)}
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
        <div className="modal show fade d-block">

          <div className="modal-dialog">

            <div className="modal-content">

              <div className="modal-header bg-success text-white">

                <h5 className="modal-title">
                  {editId ? "Edit FAQ" : "Add FAQ"}
                </h5>

                <button
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>

              </div>

              <div className="modal-body">

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Question
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={question}
                    onChange={(e) =>
                      setQuestion(e.target.value)
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Answer
                  </label>

                  <textarea
                    className="form-control"
                    rows="3"
                    value={answer}
                    onChange={(e) =>
                      setAnswer(e.target.value)
                    }
                  ></textarea>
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

export default Faq;