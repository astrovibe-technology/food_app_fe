import { useState, useEffect } from "react";
import DashboardLayout from "./components/DashboardLayout";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Restaurant = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Fetch pending shops
  const fetchRestaurants = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/shop/admin/pending`);
    setRestaurants(response.data);

  } catch (error) {

    if (error.response?.status === 404) {
      // ✅ No data case
      setRestaurants([]);
    } else {
      console.error("Error fetching shops:", error);
      alert("Failed to load shops");
    }

  } finally {
    setLoading(false);
  }
};
  // Approve shop
  const handleApprove = async (id) => {
    if (!window.confirm("Approve this shop?")) return;

    try {
      const response = await axios.put(
        `${BASE_URL}/shop/admin/approve/${id}`
      );

      alert(response.data.message);

      // remove approved shop from table
      setRestaurants((prev) =>
        prev.filter((shop) => shop.id !== id)
      );

    } catch (error) {
      console.error("Approval error:", error);
      alert("Failed to approve shop");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="container mt-4 text-center">
          <h5>Loading shops...</h5>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mt-4">

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-success">Pending Shop Approvals</h4>
        </div>

        <div className="card shadow-sm border-success">
          <div className="card-body">
            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead className="bg-success text-white">
                  <tr>
                    <th>#</th>
                    <th>Shop Name</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>GST Number</th>
                    <th>Bank Name</th>
                    <th>Account Number</th>
                    <th>Certificate No</th>
                    <th>IFSC Code</th>
                    <th width="140">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {restaurants.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center text-muted">
                        No Pending Shops Found
                      </td>
                    </tr>
                  ) : (
                    restaurants.map((shop, index) => (
                      <tr key={shop.id}>

                        <td>{index + 1}</td>
                        <td className="fw-semibold">{shop.shop_name}</td>
                        <td>{shop.phone}</td>
                        <td>{shop.address}</td>
                        <td>{shop.gst_number}</td>
                        <td>{shop.bank_name}</td>
                        <td>{shop.account_number}</td>
                        <td>{shop.certificate_no}</td>
                        <td>{shop.IFSC_Code}</td>

                        <td>
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleApprove(shop.id)}
                          >
                            Approve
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

      </div>
    </DashboardLayout>
  );
};

export default Restaurant;