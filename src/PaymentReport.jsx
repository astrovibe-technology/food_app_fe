import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";

const API = `${import.meta.env.VITE_API_BASE_URL}/admin/payment-report`;
const SHOP_API = `${import.meta.env.VITE_API_BASE_URL}/shop/admin/approved`;

const PaymentReport = () => {

  const [data, setData] = useState({
    overall: { total_sales: 0, total_gst: 0 },
    shops: []
  });

  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);

  const [shopId, setShopId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // ✅ NEW FILTER TYPE
  const [filterType, setFilterType] = useState("monthly");

  useEffect(() => {
    fetchShops();
    fetchReport(); // default monthly
  }, []);

  // ================= FETCH SHOPS =================
  const fetchShops = async () => {
    try {
      const res = await axios.get(SHOP_API);
      setShops(res.data || []);
    } catch (err) {
      console.error("Shop fetch error", err);
    }
  };

  // ================= FETCH REPORT =================
  const fetchReport = async () => {
    try {
      setLoading(true);

      if (startDate && endDate && endDate < startDate) {
        alert("End date cannot be earlier than start date");
        return;
      }

      let params = {};

      // ✅ PRIORITY: DATE FILTER
      if (startDate || endDate) {
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
      } else {
        params.filter_type = filterType; // ✅ IMPORTANT
      }

      if (shopId) params.shop_id = shopId;
      if (paymentMethod) params.payment_method = paymentMethod;

      const res = await axios.get(API, { params });

      setData(res.data || {
        overall: { total_sales: 0, total_gst: 0 },
        shops: []
      });

    } catch (err) {
      console.error("Report error", err);
      alert("Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* HEADER */}
        <h4 className="fw-bold text-success mb-3">
          💰 Payment Report
        </h4>

        {/* ================= FILTER TYPE BUTTONS ================= */}
        <div className="mb-3 d-flex gap-2 flex-wrap">
          <button
            className={`btn ${filterType === "today" ? "btn-success" : "btn-outline-success"}`}
            onClick={() => {
              setFilterType("today");
              setStartDate("");
              setEndDate("");
            }}
          >
            Today
          </button>

          <button
            className={`btn ${filterType === "monthly" ? "btn-success" : "btn-outline-success"}`}
            onClick={() => {
              setFilterType("monthly");
              setStartDate("");
              setEndDate("");
            }}
          >
            Monthly
          </button>

          <button
            className={`btn ${filterType === "yearly" ? "btn-success" : "btn-outline-success"}`}
            onClick={() => {
              setFilterType("yearly");
              setStartDate("");
              setEndDate("");
            }}
          >
            Yearly
          </button>
        </div>

        {/* ================= FILTERS ================= */}
        <div className="card shadow-sm border-success mb-3">
          <div className="card-body row g-3">

            <div className="col-md-3">
              <label className="fw-semibold">Shop</label>
              <select
                className="form-select"
                value={shopId}
                onChange={(e) => setShopId(e.target.value)}
              >
                <option value="">All Shops</option>
                {shops.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.shop_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="fw-semibold">Payment Method</label>
              <select
                className="form-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="">All</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cod">COD</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="fw-semibold">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="fw-semibold">End Date</label>
              <input
                type="date"
                className="form-control"
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div className="col-12 text-end">
              <button className="btn btn-success" onClick={fetchReport}>
                Apply Filters
              </button>
            </div>

          </div>
        </div>

        {/* ================= SUMMARY ================= */}
        <div className="row mb-4">

          <div className="col-md-6 col-12 mb-2">
            <div className="card shadow border-success text-center">
              <div className="card-body">
                <h6>Total Sales</h6>
                <h3 className="text-success">
                  ₹{data?.overall?.total_sales || 0}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-12 mb-2">
            <div className="card shadow border-success text-center">
              <div className="card-body">
                <h6>Total GST</h6>
                <h3 className="text-danger">
                  ₹{data?.overall?.total_gst || 0}
                </h3>
              </div>
            </div>
          </div>

        </div>

        {/* ================= TABLE ================= */}
        <div className="card shadow-sm border-success">
          <div className="card-body table-responsive">

            {loading ? (
              <div className="text-center">Loading...</div>
            ) : data?.shops?.length === 0 ? (
              <div className="text-center text-muted">
                No Data Found
              </div>
            ) : (
              <table className="table table-bordered table-hover">

                <thead className="table-success text-center">
                  <tr>
                    <th>#</th>
                    <th>Shop</th>
                    <th>Mobile</th>
                    <th>Total</th>
                    <th>GST</th>
                    <th>Daily Sales</th>
                  </tr>
                </thead>

                <tbody>
                  {data.shops.map((shop, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{shop.shop_name || "-"}</td>
                      <td>{shop.mobile || "-"}</td>
                      <td className="text-success">₹{shop.total_sales}</td>
                      <td className="text-danger">₹{shop.total_gst?.toFixed(2)}</td>
                      <td>
                        {Object.entries(shop.daily_sales || {}).map(([d, a]) => (
                          <div key={d}>{d} → ₹{a}</div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            )}

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default PaymentReport;