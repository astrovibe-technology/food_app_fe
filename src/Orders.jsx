import { useState, useEffect } from "react"
import DashboardLayout from "./components/DashboardLayout"
import axios from "axios"

const API_URL = "http://api.theparcelapp.in/admin/orders"

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [status, setStatus] = useState("")

  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async (filters = {}) => {
    setLoading(true)
    try {
      const response = await axios.get(API_URL, {
        params: filters
      })

      setOrders(response.data) // your API returns array ✅
    } catch (error) {
      console.error("Error:", error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = () => {
    const filters = {}

    if (startDate) filters.start_date = startDate
    if (endDate) filters.end_date = endDate
    if (status) filters.status = status

    fetchOrders(filters)
  }

  const handleReset = () => {
    setStartDate("")
    setEndDate("")
    setStatus("")
    fetchOrders()
  }

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "badge bg-warning text-dark"
      case "cancelled":
        return "badge bg-danger"
      case "delivered":
        return "badge bg-success"
      default:
        return "badge bg-secondary"
    }
  }
  const handleView = async (orderId) => {
  try {
    const response = await axios.get(`${API_URL}/${orderId}`)
    setSelectedOrder(response.data)
  } catch (error) {
    console.error("Error loading order details:", error)
  }
}

  const formatDate = (date) => {
    if (!date) return "-"
    return new Date(date).toLocaleString()
  }

  return (
    <DashboardLayout>
      <div className="container-fluid mt-4">

        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h4 className="fw-bold text-success">Orders Management</h4>
            <small className="text-muted">View & filter all customer orders</small>
          </div>
          <div className="text-muted">
            Total Orders: <strong>{orders.length}</strong>
          </div>
        </div>

        {/* Filters Card */}
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3 align-items-end">

              <div className="col-md-3">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Order Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              <div className="col-md-3 d-flex gap-2">
                <button
                  className="btn btn-success w-100"
                  onClick={handleFilter}
                >
                  Apply
                </button>
                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={handleReset}
                >
                  Reset
                </button>
              </div>

            </div>
          </div>
        </div>
       <div
  className="modal fade"
  id="orderModal"
  tabIndex="-1"
>
  <div className="modal-dialog modal-lg">
    <div className="modal-content">

      <div className="modal-header bg-success text-white">
        <h5 className="modal-title">
          Order #{selectedOrder?.order_id}
        </h5>
        <button
          type="button"
          className="btn-close btn-close-white"
          data-bs-dismiss="modal"
        ></button>
      </div>

      <div className="modal-body">

        {selectedOrder ? (
          <>
            <p><strong>Customer:</strong> {selectedOrder.customer_name}</p>
            <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
            <p><strong>Contact Number:</strong> {selectedOrder.customer_phone}</p>
            <p><strong>Status:</strong> {selectedOrder.status}</p>

            <hr />

            <h6 className="fw-bold mb-3">Ordered Items</h6>

            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items?.map((item, index) => (
                  <tr key={index}>
                    <td>{item.menu_name}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.price}</td>
                    <td className="fw-bold text-success">
                      ₹{item.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </>
        ) : (
          <div className="text-center py-3">
            Loading order details...
          </div>
        )}

      </div>

    </div>
  </div>
</div>
        {/* Orders Table */}
        <div className="card shadow-sm">
          <div className="card-body">

            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-success"></div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center text-muted py-4">
                No Orders Found
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-success">
                    <tr>
                      <th>#</th>
                      <th>Customer</th>
                      <th>Email</th>
                    
                      <th>Total</th>
                      <th>Payable</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.order_id}>
                        <td>#{order.order_id}</td>
                        <td>{order.customer_name}</td>
                        <td>{order.customer_email}</td>
                      
                        <td>₹{order.total_amount}</td>
                        <td className="fw-semibold text-success">
                          ₹{order.payable_amount}
                        </td>
                        <td>
                          <span className={getStatusBadge(order.status)}>
                            {order.status}
                          </span>
                        </td>
                        <td>{formatDate(order.created_at)}</td>
                        <button
  className="btn btn-sm btn-outline-success"
  data-bs-toggle="modal"
  data-bs-target="#orderModal"
  onClick={() => handleView(order.order_id)}
>
  View
</button>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default Orders