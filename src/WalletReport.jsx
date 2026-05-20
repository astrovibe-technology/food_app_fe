import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const API = `${import.meta.env.VITE_API_BASE_URL}/wallet/wallets-with-claims`;

const WalletReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Search
  const [search, setSearch] = useState("");

  // Shop Modal
  const [showModal, setShowModal] = useState(false);
  const [shopDetails, setShopDetails] = useState(null);

  // Wallet Modal
  const [walletDetails, setWalletDetails] = useState(null);
  const [showWalletModal, setShowWalletModal] = useState(false);

  useEffect(() => {
    fetchWallets();
  }, []);

  // ================= FETCH =================
  const fetchWallets = async () => {
    try {
      setLoading(true);

      const res = await axios.get(API);
      setData(res.data?.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load wallet data");
    } finally {
      setLoading(false);
    }
  };

  // ================= DATE FORMAT =================
  const formatDate = (date) => {
    if (!date || date === "-") return "-";

    const d = new Date(date);
    return isNaN(d.getTime()) ? "-" : d.toLocaleString();
  };

  // ================= SEARCH FILTER =================
  const filteredData = data.filter((item) => {
    const text = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(text) ||
      item.phone?.toString().includes(text) ||
      item.claim_status?.toLowerCase().includes(text) ||
      formatDate(item.claim_created_at).toLowerCase().includes(text) ||
      formatDate(item.claim_approved_at).toLowerCase().includes(text) ||
      item.balance?.toString().includes(text) ||
      item.claim_amount?.toString().includes(text)
    );
  });

  // ================= SHOP MODAL =================
  const openModal = (item) => {
    setShopDetails(item);
    setShowModal(true);
  };

  // ================= WALLET MODAL =================
  const fetchWalletDetails = async (item) => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/orders/wallet/full/${item.user_id}`
      );

      setWalletDetails({
        ...res.data,

        // First API values
        name: item.name,
        phone: item.phone,
        claim_amount: item.claim_amount,
        claim_status: item.claim_status,
        claim_created_at: item.claim_created_at,
        claim_approved_at: item.claim_approved_at,
      });

      setShowWalletModal(true);
    } catch (err) {
      console.error(err);
      alert("Failed to load wallet details");
    }
  };

  // ================= STATUS =================
  const getStatusBadge = (status) => {
    if (status === "pending") return "badge bg-warning text-dark";
    if (status === "approved") return "badge bg-success";
    if (status === "rejected") return "badge bg-danger";
    return "badge bg-secondary";
  };

  // ================= EXCEL =================
  const downloadExcel = () => {
    const excelData = filteredData.map((item, i) => ({
      "#": i + 1,
      User: item.name || "-",
      Phone: item.phone || "-",
      Balance: item.balance || 0,
      ClaimAmount: item.claim_amount || 0,
      Status: item.claim_status || "-",
      ClaimDate: formatDate(item.claim_created_at),
      ApprovedDate: formatDate(item.claim_approved_at),
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Wallet Report");
    XLSX.writeFile(wb, "Wallet_Report.xlsx");
  };

  // ================= PDF =================
  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.text("Wallet & Claim Report", 14, 15);

    const columns = [
      "#",
      "User",
      "Phone",
      "Balance",
      "Claim",
      "Status",
      "Claim Date",
      "Approved Date",
    ];

    const rows = filteredData.map((item, i) => [
      i + 1,
      item.name || "-",
      item.phone || "-",
      `₹${item.balance || 0}`,
      `₹${item.claim_amount || 0}`,
      item.claim_status || "-",
      formatDate(item.claim_created_at),
      formatDate(item.claim_approved_at),
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 20,
    });

    doc.save("Wallet_Report.pdf");
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">
        {/* HEADER */}
        <div className="d-flex justify-content-between mb-3">
          <h4 className="fw-bold text-success">
            Wallet & Claim Report
          </h4>

          <div>
            <button
              className="btn btn-success me-2"
              onClick={downloadExcel}
            >
              Excel
            </button>

            <button
              className="btn btn-danger"
              onClick={downloadPDF}
            >
              PDF
            </button>
          </div>
        </div>

        {/* SEARCH */}
        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, phone, status, date, amount..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* TABLE */}
        <div className="card shadow-sm border-success">
          <div className="card-body">
            {loading ? (
              <div className="text-center">Loading...</div>
            ) : filteredData.length === 0 ? (
              <div className="text-center text-muted">
                No Data Found
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-bordered table-hover">
                  <thead className="table-success text-center">
                    <tr>
                      <th>#</th>
                      <th>User</th>
                      <th>Phone</th>
                      <th>Balance</th>
                      <th>Claim</th>
                      <th>Status</th>
                      <th>Claim Date</th>
                      <th>Approved Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredData.map((item, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>

                        {/* USER CLICK */}
                        <td>
                          <span
                            className="text-primary fw-bold"
                            style={{ cursor: "pointer" }}
                            onClick={() => openModal(item)}
                          >
                            {item.name || "-"}
                          </span>
                        </td>

                        <td>{item.phone || "-"}</td>

                        {/* BALANCE CLICK */}
                        <td
                          className="text-success fw-bold"
                          style={{ cursor: "pointer" }}
                          onClick={() => fetchWalletDetails(item)}
                        >
                          ₹{item.balance || 0}
                        </td>

                        <td>₹{item.claim_amount || 0}</td>

                        <td>
                          <span
                            className={getStatusBadge(item.claim_status)}
                          >
                            {item.claim_status || "-"}
                          </span>
                        </td>

                        <td>{formatDate(item.claim_created_at)}</td>
                        <td>{formatDate(item.claim_approved_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SHOP MODAL */}
      {showModal && shopDetails && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5>User / Shop Details</h5>

                  <button
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>

                <div className="modal-body">
                  <p><b>Name:</b> {shopDetails.name || "-"}</p>
                  <p><b>Phone:</b> {shopDetails.phone || "-"}</p>
                  <p><b>Balance:</b> ₹{shopDetails.balance || 0}</p>
                  <p><b>Claim Amount:</b> ₹{shopDetails.claim_amount || 0}</p>
                  <p><b>Claim Status:</b> {shopDetails.claim_status || "-"}</p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="modal-backdrop fade show"
            onClick={() => setShowModal(false)}
          ></div>
        </>
      )}

      {/* WALLET MODAL */}
      {showWalletModal && walletDetails && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg">
              <div className="modal-content">

                <div className="modal-header">
                  <h5>Wallet Details</h5>

                  <button
                    className="btn-close"
                    onClick={() => setShowWalletModal(false)}
                  ></button>
                </div>

                <div className="modal-body">
                  <p><b>Name:</b> {walletDetails.name || "-"}</p>
                  <p><b>Phone:</b> {walletDetails.phone || "-"}</p>
                  <p><b>Current Balance:</b> ₹{walletDetails.balance || 0}</p>
                  <p><b>Total Credit:</b> ₹{walletDetails.summary?.total_credit || 0}</p>
                  <p><b>Total Debit:</b> ₹{walletDetails.summary?.total_debit || 0}</p>
                  <p><b>Claim Amount:</b> ₹{walletDetails.claim_amount || 0}</p>
                  <p><b>Claim Status:</b> {walletDetails.claim_status || "-"}</p>
                  <p><b>Claim Created At:</b> {formatDate(walletDetails.claim_created_at)}</p>
                  <p><b>Claim Approved At:</b> {formatDate(walletDetails.claim_approved_at)}</p>

                  <hr />

                  <h6 className="fw-bold">Recent Transactions</h6>

                  {walletDetails.transactions?.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-bordered">
                        <thead className="table-success">
                          <tr>
                            <th>#</th>
                            <th>Amount</th>
                            <th>Type</th>
                            <th>Source</th>
                            <th>Description</th>
                            <th>Date</th>
                          </tr>
                        </thead>

                        <tbody>
                          {walletDetails.transactions.map((txn, i) => (
                            <tr key={txn.id}>
                              <td>{i + 1}</td>
                              <td>₹{txn.amount}</td>
                              <td>{txn.type}</td>
                              <td>{txn.source}</td>
                              <td>{txn.description}</td>
                              <td>{formatDate(txn.date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p>No Transactions Found</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className="modal-backdrop fade show"
            onClick={() => setShowWalletModal(false)}
          ></div>
        </>
      )}
    </DashboardLayout>
  );
};

export default WalletReport;