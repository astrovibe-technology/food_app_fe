import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "./components/DashboardLayout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const DISH_API = `${import.meta.env.VITE_API_BASE_URL}/cooking/society`;
const RESTAURANT_API = `${import.meta.env.VITE_API_BASE_URL}/shop/admin/approved`;

const MenuDetails = () => {
  const [menus, setMenus] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [restaurantId, setRestaurantId] = useState("");
  const [landmark, setLandmark] = useState("");
  const [areaName, setAreaName] = useState("");
  const [pincode, setPincode] = useState("");

  // Modal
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
    if (startDate && endDate) {
      fetchMenus();
    }
  }, [
    startDate,
    endDate,
    restaurantId,
    landmark,
    areaName,
    pincode
  ]);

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

      if (landmark) params.landmark = landmark;
      if (areaName) params.area_name = areaName;
      if (pincode) params.pincode = pincode;

      const res = await axios.get(DISH_API, { params });

      let dishes = res.data.dishes || [];

      // frontend restaurant filter
      if (restaurantId) {
        dishes = dishes.filter(
          (dish) => dish.restaurant_id == restaurantId
        );
      }

      setMenus(dishes);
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

    doc.text("Society Dish Report", 14, 10);

    const rows = menus.map((m, i) => [
      i + 1,
      m.title,
      m.food_type,
      m.is_halal ? "Yes" : "No",
      m.price,
      new Date(m.delivery_datetime).toLocaleString(),
    ]);

    autoTable(doc, {
      head: [["#", "Dish", "Food", "Halal", "Price", "Delivery"]],
      body: rows,
      startY: 20,
    });

    doc.save("society_dish_report.pdf");
  };

  // ================= EXCEL =================
  const downloadExcel = () => {
    const data = menus.map((m, i) => ({
      "#": i + 1,
      Dish: m.title,
      Food: m.food_type,
      Halal: m.is_halal ? "Yes" : "No",
      Price: m.price,
      Delivery: m.delivery_datetime,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Society");
    XLSX.writeFile(wb, "society_dish_report.xlsx");
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">

        {/* HEADER */}
        <div className="d-flex justify-content-between mb-3">
          <h4 className="fw-bold text-success">
            Society Dish Details
          </h4>

          <div>
            <button
              className="btn btn-danger me-2"
              onClick={downloadPDF}
            >
              PDF
            </button>

            <button
              className="btn btn-success"
              onClick={downloadExcel}
            >
              Excel
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="card mb-3 shadow-sm border-success">
          <div className="card-body">
            <div className="row g-3">

              {/* Restaurant */}
              <div className="col-md-3">
                <label>Restaurant</label>
                <select
                  className="form-select"
                  value={restaurantId}
                  onChange={(e) =>
                    setRestaurantId(e.target.value)
                  }
                >
                  <option value="">All</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.shop_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Landmark */}
              <div className="col-md-3">
                <label>Landmark</label>
                <input
                  type="text"
                  className="form-control"
                  value={landmark}
                  onChange={(e) =>
                    setLandmark(e.target.value)
                  }
                  placeholder="Enter landmark"
                />
              </div>

              {/* Area Name */}
              <div className="col-md-3">
                <label>Area Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={areaName}
                  onChange={(e) =>
                    setAreaName(e.target.value)
                  }
                  placeholder="Enter area"
                />
              </div>

              {/* Pincode */}
              <div className="col-md-3">
                <label>Pincode</label>
                <input
                  type="text"
                  className="form-control"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(e.target.value)
                  }
                  placeholder="Enter pincode"
                />
              </div>

              {/* Start Date */}
              <div className="col-md-6">
                <label>Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) =>
                    setStartDate(e.target.value)
                  }
                />
              </div>

              {/* End Date */}
              <div className="col-md-6">
                <label>End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  min={startDate}
                  onChange={(e) =>
                    setEndDate(e.target.value)
                  }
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
                  <th>Food</th>
                  <th>Price</th>
                  <th>Delivery</th>
                </tr>
              </thead>

              <tbody>
                {menus.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center">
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
                            color: "blue",
                            cursor: "pointer",
                          }}
                          onClick={() => openDishModal(m)}
                        >
                          {m.title}
                        </span>
                      </td>

                      <td>{m.food_type}</td>
                      <td>₹{m.price}</td>
                      <td>
                        {new Date(
                          m.delivery_datetime
                        ).toLocaleString()}
                      </td>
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

                <div className="modal-header">
                  <h5>Dish Details</h5>
                  <button
                    className="btn-close"
                    onClick={() =>
                      setShowModal(false)
                    }
                  ></button>
                </div>

                <div className="modal-body">
                  <p><b>Shop:</b> {selectedDish.shop_name}</p>
                  <p><b>Dish:</b> {selectedDish.title}</p>
                  <p><b>Description:</b> {selectedDish.description}</p>
                  <p><b>Food:</b> {selectedDish.food_type}</p>
                  <p><b>Halal:</b> {selectedDish.is_halal ? "Yes" : "No"}</p>
                  <p><b>Price:</b> ₹{selectedDish.price}</p>
                  <p><b>Delivery:</b> {new Date(selectedDish.delivery_datetime).toLocaleString()}</p>
                  <p><b>Last Order:</b> {new Date(selectedDish.last_order_time).toLocaleString()}</p>
                  <p><b>Address Line:</b> {selectedDish.address_line || "-"}</p>
                  <p><b>Landmark:</b> {selectedDish.landmark || "-"}</p>
                  <p><b>Area Name:</b> {selectedDish.area_name || "-"}</p>
                  <p><b>Pincode:</b> {selectedDish.pincode || "-"}</p>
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

export default MenuDetails;