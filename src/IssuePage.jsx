import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";

const API = `${import.meta.env.VITE_API_BASE_URL}/delivery_incentive/issue`;

const IssuePage = () => {
  const [issues, setIssues] = useState([]);

  // Filters
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // 🔍 SEARCH
  const [search, setSearch] = useState("");

  // Modal
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [solution, setSolution] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchIssues();
  }, []);

  // ================= FETCH =================
  const fetchIssues = async () => {
    try {
      setLoading(true);

      let url = `${API}?`;
      if (status) url += `status=${status}&`;
      if (startDate) url += `start_date=${startDate}&`;
      if (endDate) url += `end_date=${endDate}&`;

      const res = await axios.get(url);
      setIssues(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Error fetching issues");
    } finally {
      setLoading(false);
    }
  };

  // ================= FORMAT DATE =================
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString();
  };

  // ================= SEARCH FILTER =================
  const filteredIssues = issues.filter((i) => {
    const text = search.toLowerCase();

    return (
      i.user_name?.toLowerCase().includes(text) ||
      i.phone?.toString().includes(text) ||
      i.shop_name?.toLowerCase().includes(text) ||
      i.title?.toLowerCase().includes(text) ||
      i.status?.toLowerCase().includes(text) ||
      i.solution?.toLowerCase().includes(text) ||
      formatDate(i.created_at).toLowerCase().includes(text) ||
      formatDate(i.updated_at).toLowerCase().includes(text)
    );
  });

  // ================= OPEN MODAL =================
  const openModal = (issue, status) => {
    setSelectedIssue(issue);
    setNewStatus(status);
    setSolution("");
  };

  // ================= UPDATE =================
  const submitUpdate = async () => {
    if (!selectedIssue) return;

    try {
      await axios.put(`${API}/${selectedIssue.id}`, {
        status: newStatus,
        solution: solution || null
      });

      alert("Updated successfully");

      setSelectedIssue(null);
      setSolution("");
      fetchIssues();
    } catch (err) {
      console.error(err);
      alert("Error updating issue");
    }
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* HEADER */}
        <h4 className="fw-bold text-success mb-3">
          Issue Dashboard
        </h4>

        {/* ================= FILTER ================= */}
        <div className="card border-success mb-4 shadow-sm">
          <div className="card-body row g-3">

            <div className="col-md-3">
              <label>Status</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All</option>
                <option value="open">Open</option>
                <option value="InProgress">InProgress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="col-md-3">
              <label>Start Date</label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label>End Date</label>
              <input
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div className="col-md-3 d-flex align-items-end">
              <button
                className="btn btn-success w-100"
                onClick={fetchIssues}
              >
                Apply Filter
              </button>
            </div>

          </div>
        </div>

        {/* 🔍 SEARCH */}
        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, phone, shop, title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* ================= DESKTOP TABLE ================= */}
        <div className="d-none d-md-block card border-success shadow-sm">
          <div className="card-body table-responsive">

            {loading ? (
              <p className="text-center">Loading...</p>
            ) : filteredIssues.length === 0 ? (
              <p className="text-center">No Issues Found</p>
            ) : (
              <table className="table table-bordered table-hover">
                <thead className="table-success">
                  <tr>
                    <th>#</th>
                    <th>User Details</th>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Solution</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredIssues.map((i, index) => (
                    <tr key={i.id}>
                      <td>{index + 1}</td>

                      <td>
                        <div>
                          <div className="fw-bold text-success">{i.user_name}</div>
                          <small>📞 {i.phone}</small><br />
                          <small>🏪 {i.shop_name || "No Shop"}</small>
                        </div>
                      </td>

                      <td>{i.title}</td>

                      <td>
                        <span className={`badge ${
                          i.status === "Resolved"
                            ? "bg-success"
                            : i.status === "InProgress"
                            ? "bg-warning text-dark"
                            : "bg-secondary"
                        }`}>
                          {i.status}
                        </span>
                      </td>

                      <td>{i.solution || "-"}</td>
                      <td>{formatDate(i.created_at)}</td>
                      <td>{formatDate(i.updated_at)}</td>

                      <td>
                        {i.status === "open" && (
                          <button
                            className="btn btn-warning btn-sm me-2"
                            onClick={() => openModal(i, "InProgress")}
                          >
                            InProgress
                          </button>
                        )}

                        {i.status !== "Resolved" && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => openModal(i, "Resolved")}
                          >
                            Resolve
                          </button>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            )}

          </div>
        </div>

        {/* ================= MOBILE CARD VIEW ================= */}
        <div className="d-md-none">
          {filteredIssues.map((i, index) => (
            <div key={i.id} className="card mb-3 shadow-sm border-success">
              <div className="card-body">

                <div className="d-flex justify-content-between">
                  <h6 className="fw-bold text-success">
                    #{index + 1} - {i.user_name}
                  </h6>
                  <span className={`badge ${
                    i.status === "Resolved"
                      ? "bg-success"
                      : i.status === "InProgress"
                      ? "bg-warning text-dark"
                      : "bg-secondary"
                  }`}>
                    {i.status}
                  </span>
                </div>

                <p><b>📞</b> {i.phone}</p>
                <p><b>🏪</b> {i.shop_name || "No Shop"}</p>
                <p><b>Title:</b> {i.title}</p>
                <p><b>Solution:</b> {i.solution || "-"}</p>
                <p><b>Created:</b> {formatDate(i.created_at)}</p>
                <p><b>Updated:</b> {formatDate(i.updated_at)}</p>

                <div>
                  {i.status === "open" && (
                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => openModal(i, "InProgress")}
                    >
                      InProgress
                    </button>
                  )}

                  {i.status !== "Resolved" && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => openModal(i, "Resolved")}
                    >
                      Resolve
                    </button>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* ================= MODAL ================= */}
        {selectedIssue && (
          <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)" }}>
            <div className="modal-dialog">
              <div className="modal-content">

                <div className="modal-header">
                  <h5>Update Issue</h5>
                  <button className="btn-close" onClick={() => setSelectedIssue(null)}></button>
                </div>

                <div className="modal-body">
                  <p><b>Status:</b> {newStatus}</p>

                  <label>Solution</label>
                  <textarea
                    className="form-control"
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                  />
                </div>

                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setSelectedIssue(null)}>
                    Cancel
                  </button>
                  <button className="btn btn-success" onClick={submitUpdate}>
                    Update
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default IssuePage;