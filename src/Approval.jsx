import { useEffect, useState } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const Approval = () => {

  const [shops, setShops] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchApprovedShops();
  }, []);

  const fetchApprovedShops = async () => {
    try {
      const res = await axios.get(
        "http://api.theparcelapp.in/shop/admin/approved"
      );
      setShops(res.data);
    } catch (error) {
      console.error("Error fetching shops:", error);
    }
  };

  // ✅ FILTER LOGIC (UPDATED)
  const filteredShops = shops.filter((shop) => {
    const value = search.toLowerCase();

    return (
      shop.shop_name?.toLowerCase().includes(value) ||
      shop.address?.toLowerCase().includes(value) ||
      shop.gst_number?.toLowerCase().includes(value) ||
      shop.certificate_no?.toLowerCase().includes(value) ||
      shop.bank_name?.toLowerCase().includes(value) ||
      shop.IFSC_Code?.toLowerCase().includes(value) ||
      shop.account_number?.toLowerCase().includes(value) ||
      shop.status?.toLowerCase().includes(value) ||

      // ✅ NEW SEARCH FIELDS
      shop.phone?.toLowerCase().includes(value) ||
      shop.email?.toLowerCase().includes(value)
    );
  });

  return (
    <DashboardLayout>

      <div className="container mt-4">

        {/* HEADER */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h4 className="fw-bold text-success">
            Approved Shops
          </h4>

          {/* ✅ SEARCH BAR */}
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            className="form-control"
            style={{ maxWidth: "300px" }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="card shadow-sm border-success">

          <div className="card-body">

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead className="bg-success text-white">
                  <tr>
                    <th>#</th>
                    <th>Shop Name</th>
                    <th>Phone</th>   {/* ✅ NEW */}
                    <th>Email</th>   {/* ✅ NEW */}
                    <th>Address</th>
                    <th>GST</th>
                    <th>Certificate</th>
                    <th>Bank</th>
                    <th>IFSC</th>
                    <th>Account</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredShops.length === 0 ? (
                    <tr>
                      <td colSpan="11" className="text-center text-muted">
                        No Matching Shops Found
                      </td>
                    </tr>
                  ) : (
                    filteredShops.map((shop, index) => (
                      <tr key={shop.id}>

                        <td>{index + 1}</td>

                        <td>{shop.shop_name}</td>

                        {/* ✅ NEW FIELDS */}
                        <td>{shop.phone || "-"}</td>
                        <td>{shop.email || "-"}</td>

                        <td>{shop.address}</td>

                        <td>{shop.gst_number}</td>

                        <td>{shop.certificate_no}</td>

                        <td>{shop.bank_name}</td>

                        <td>{shop.IFSC_Code}</td>

                        <td>{shop.account_number}</td>

                        <td>
                          <span className="badge bg-success">
                            {shop.status}
                          </span>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

    </DashboardLayout>
  );
};

export default Approval;