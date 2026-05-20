import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const DISH_API = "http://api.theparcelapp.in/cooking/travel";
const RESTAURANT_API = "http://api.theparcelapp.in/shop/admin/approved";

const TravelMenuDetails = () => {

  const [menus, setMenus] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [restaurantId, setRestaurantId] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  // ================= INIT =================
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setStartDate(today);
    setEndDate(today);
    fetchRestaurants();
  }, []);

  useEffect(() => {
    fetchMenus();
  }, [startDate, endDate, restaurantId]);

  // ================= FETCH RESTAURANTS =================
  const fetchRestaurants = async () => {
    try {
      const res = await axios.get(RESTAURANT_API);
      setRestaurants(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // ================= FETCH DISHES =================
  const fetchMenus = async () => {
    try {
      if (endDate < startDate) {
        alert("End Date cannot be earlier than Start Date");
        return;
      }

      const params = {
        start_date: startDate,
        end_date: endDate,
      };

      if (restaurantId) {
        params.restaurant_id = parseInt(restaurantId);
      }

      const res = await axios.get(DISH_API, { params });
      setMenus(res.data.dishes || []);

    } catch (error) {
      console.error(error);
    }
  };

  // ================= MODAL =================
  const openDishModal = (dish) => {
    setSelectedDish(dish);
    setShowModal(true);
  };

  // ================= PDF =================
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Travel Dish Report", 14, 10);

    const rows = menus.map((m, i) => [
      i + 1,
      m.title,
      m.shop_name,
      m.travel_type,
      m.route,
      m.price,
      new Date(m.delivery_datetime).toLocaleString()
    ]);

    autoTable(doc, {
      head: [["#", "Dish", "Shop", "Type", "Route", "Price", "Delivery"]],
      body: rows,
      startY: 20
    });

    doc.save("travel_dish_report.pdf");
  };

  // ================= EXCEL =================
  const downloadExcel = () => {
    const data = menus.map((m, i) => ({
      "#": i + 1,
      Dish: m.title,
      Shop: m.shop_name,
      Type: m.travel_type,
      Route: m.route,
      Price: m.price,
      Delivery: m.delivery_datetime
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Travel");

    XLSX.writeFile(wb, "travel_dish_report.xlsx");
  };

  return (
    <DashboardLayout>

      <div className="container mt-4">

        {/* HEADER */}
        <div className="d-flex justify-content-between mb-3">
          <h4 className="fw-bold text-success">Travel Dish Details</h4>

          <div>
            <button className="btn btn-danger me-2" onClick={downloadPDF}>
              PDF
            </button>
            <button className="btn btn-success" onClick={downloadExcel}>
              Excel
            </button>
          </div>
        </div>

        {/* FILTER */}
        <div className="card mb-3 shadow-sm border-success">
          <div className="card-body">

            <div className="row g-3">

              <div className="col-md-4">
                <label className="fw-semibold text-success">Restaurant</label>
                <select
                  className="form-select border-success"
                  value={restaurantId}
                  onChange={(e) => setRestaurantId(e.target.value)}
                >
                  <option value="">All</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.shop_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="fw-semibold text-success">Start Date</label>
                <input
                  type="date"
                  className="form-control border-success"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="fw-semibold text-success">End Date</label>
                <input
                  type="date"
                  className="form-control border-success"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

            </div>

          </div>
        </div>

        {/* TABLE */}
        <div className="card shadow-sm border-success">
          <div className="card-body table-responsive">

            <table className="table table-bordered">
              <thead className="table-success">
                <tr>
                  <th>#</th>
                  <th>Dish</th>
                  <th>Shop</th>
                  <th>Type</th>
                  <th>Route</th>
                  <th>Price</th>
                  <th>Delivery</th>
                </tr>
              </thead>

              <tbody>
                {menus.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No Data
                    </td>
                  </tr>
                ) : (
                  menus.map((m, i) => (
                    <tr key={m.dish_id}>
                      <td>{i + 1}</td>

                      <td>
                        <span
                          style={{
                            color: "#198754",
                            cursor: "pointer",
                            fontWeight: "600"
                          }}
                          onClick={() => openDishModal(m)}
                        >
                          {m.title}
                        </span>
                      </td>

                      <td>{m.shop_name}</td>
                      <td>{m.travel_type}</td>
                      <td>{m.route}</td>
                      <td className="fw-bold text-success">₹{m.price}</td>
                      <td>{new Date(m.delivery_datetime).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

          </div>
        </div>

      </div>

      {/* MODAL */}
      {showModal && selectedDish && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg">
              <div className="modal-content">

                <div className="modal-header bg-success text-white">
                  <h5 className="modal-title">
                    {selectedDish.title} - Details
                  </h5>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>

                <div className="modal-body">

                  <div className="row">
                    <div className="col-md-6">
                      <p><b>Shop:</b> {selectedDish.shop_name}</p>
                      <p><b>Food Type:</b> {selectedDish.food_type}</p>
                      <p><b>Halal:</b> {selectedDish.is_halal ? "Yes" : "No"}</p>
                      <p><b>Price:</b> ₹{selectedDish.price}</p>
                    </div>

                    <div className="col-md-6">
                      <p><b>Delivery:</b> {new Date(selectedDish.delivery_datetime).toLocaleString()}</p>
                      <p><b>Last Order:</b> {new Date(selectedDish.last_order_time).toLocaleString()}</p>
                      <p><b>Dish Type:</b> {selectedDish.dish_type}</p>
                    </div>
                  </div>

                  <hr />

                  <p><b>Description:</b> {selectedDish.description}</p>

                  <hr />

                  <h6 className="text-success">Travel Details</h6>

                  <div className="row">
                    <div className="col-md-6">
                      <p><b>Travel Type:</b> {selectedDish.travel_type}</p>
                      <p><b>Route:</b> {selectedDish.route}</p>
                      <p><b>Bus Number:</b> {selectedDish.bus_number}</p>
                    </div>

                    <div className="col-md-6">
                      <p><b>Train Name:</b> {selectedDish.train_name}</p>
                      <p><b>Train Number:</b> {selectedDish.train_number}</p>
                      <p><b>Bogie:</b> {selectedDish.bogie_number}</p>
                      <p><b>Seat:</b> {selectedDish.seat_number}</p>
                    </div>
                  </div>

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

    </DashboardLayout>
  );
};

export default TravelMenuDetails;