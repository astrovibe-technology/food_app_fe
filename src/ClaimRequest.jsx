import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";

const API = `${import.meta.env.VITE_API_BASE_URL}/wallet`;

const ClaimRequest = () => {

  const [claims, setClaims] = useState([]);
  const [amount, setAmount] = useState("");
  const [userId, setUserId] = useState(""); // you can replace with auth user
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClaims();
  }, []);

  // ================= FETCH CLAIMS =================
  const fetchClaims = async () => {
    try {
      const res = await axios.get(`${API}/claims`);
    
      setClaims(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // ================= CREATE CLAIM =================
  const createClaim = async () => {

    if (!amount) return alert("Enter amount");

    try {
      setLoading(true);

      await axios.post(`${API}/claim`, {
        user_id: userId,
        amount: Number(amount)
      });

      alert("Claim request sent");

      setAmount("");
      fetchClaims();

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error");
    } finally {
      setLoading(false);
    }
  };

  // ================= APPROVE =================
  const approveClaim = async (id) => {
    if (!window.confirm("Approve this claim?")) return;

    try {
      await axios.put(`${API}/claim/approve/${id}`);
      alert("Approved");
      fetchClaims();
    } catch (err) {
      console.error(err);
      alert("Error approving");
    }
  };

  // ================= REJECT =================
  const rejectClaim = async (id) => {
    if (!window.confirm("Reject this claim?")) return;

    try {
      await axios.put(`${API}/claim/${id}/reject`);
      alert("Rejected");
      fetchClaims();
    } catch (err) {
      console.error(err);
      alert("Error rejecting");
    }
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* HEADER */}
        <h4 className="fw-bold text-success mb-3">
          💰 Wallet Claim Requests
        </h4>

        {/* ================= CREATE CLAIM ================= */}
        <div className="card shadow-sm border-success mb-4">
          <div className="card-body row g-3">

            <div className="col-md-4">
              <label>User ID</label>
              <input
                type="number"
                className="form-control"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label>Amount</label>
              <input
                type="number"
                className="form-control"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="col-md-4 d-flex align-items-end">
              <button
                className="btn btn-success w-100"
                onClick={createClaim}
                disabled={loading}
              >
                Send Claim
              </button>
            </div>

          </div>
        </div>

        {/* ================= CLAIM TABLE ================= */}
        <div className="card shadow-sm border-success">
          <div className="card-body table-responsive">

            <table className="table table-bordered table-hover">

              <thead className="table-success">
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {claims.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No Claims
                    </td>
                  </tr>
                ) : (
                  claims.map((c, i) => (
                    <tr key={c.claim_id}>

                      <td>{i + 1}</td>
                     <td>
  <div>
    <strong>{c.email || "No Email"}</strong><br />
    <small>{c.phone || "No Phone"}</small>
  </div>
</td>
                      <td className="fw-bold">₹{c.amount}</td>

                      <td>
                        <span className={`badge ${
                          c.status === "approved"
                            ? "bg-success"
                            : c.status === "rejected"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                        }`}>
                          {c.status}
                        </span>
                      </td>

                      <td>
                        {new Date(c.created_at).toLocaleString()}
                      </td>

                      <td>

                        {c.status === "pending" && (
                          <>
                            <button
                              className="btn btn-sm btn-success me-2"
                             onClick={() => approveClaim(c.claim_id)}
                            >
                              Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => rejectClaim(c.claim_id)}
                            >
                              Reject
                            </button>
                          </>
                        )}

                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default ClaimRequest;