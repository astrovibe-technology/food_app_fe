import { useEffect, useState } from "react"
import axios from "axios"
import DashboardLayout from "./components/DashboardLayout"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts"

const Dashboard = () => {

  const [adminData, setAdminData] = useState({})
  const [dashboardData, setDashboardData] = useState({})

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const adminRes = await axios.get(
        "http://api.theparcelapp.in/admin/admin/dashboard"
      )

      const dashRes = await axios.get(
        "http://api.theparcelapp.in/admin/dashboard"
      )

      setAdminData(adminRes.data)
      setDashboardData(dashRes.data)

    } catch (error) {
      console.error("API Error:", error)
    }
  }

  // Graph Data
  const salesData = [
    {
      name: "Today",
      sales: adminData.today_sales || 0
    },
    {
      name: "Monthly",
      sales: adminData.monthly_sales || 0
    }
  ]

  return (
    <DashboardLayout>
      <div className="container-fluid px-3 px-md-4 mt-4">

        {/* Title */}
        <div className="mb-4">
          <h3 className="fw-bold text-success">Dashboard</h3>
          <p className="text-muted small">
            Welcome to Food App Admin Dashboard
          </p>
        </div>

        {/* Cards */}
        <div className="row g-3 g-md-4">

          <Card title="Total Types" value={dashboardData.total_types} />
          <Card title="Total Foods" value={dashboardData.total_foods} />
          <Card title="Total Shops" value={dashboardData.total_shops} />
          <Card title="Approved Shops" value={dashboardData.approved_shops} />
          <Card title="Pending Shops" value={dashboardData.pending_shops} />
          <Card title="Today's Menus" value={dashboardData.todays_menus} />

          <Card title="Total Users" value={adminData.total_users} />
          <Card title="Kitchen Users" value={adminData.kitchen_users} />

        </div>

        {/* Graph */}
       {/* Graph */}
<div className="row mt-4 justify-content-center">
  <div className="col-12 col-md-8 col-lg-6">
    <div className="card shadow border-0 dashboard-card">
      <div className="card-body">

        <h6 className="fw-bold text-success text-center mb-3">
          Sales Overview
        </h6>

        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={salesData}>
            
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#28a745" stopOpacity={0.9}/>
                <stop offset="95%" stopColor="#28a745" stopOpacity={0.3}/>
              </linearGradient>
            </defs>

            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />

            <Tooltip
              contentStyle={{
                borderRadius: "10px",
                border: "none",
                boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
              }}
            />

            <Bar
              dataKey="sales"
              fill="url(#colorSales)"
              radius={[10, 10, 0, 0]}
              barSize={40}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>
    </div>
  </div>
</div>

      </div>

      <style>
        {`
          .dashboard-card {
            transition: 0.3s;
            border-radius: 14px;
          }
          .dashboard-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
          }
        `}
      </style>

    </DashboardLayout>
  )
}

// Reusable Card Component
const Card = ({ title, value }) => {
  return (
    <div className="col-12 col-sm-6 col-lg-3">
      <div className="card shadow-sm border-success h-100 dashboard-card">
        <div className="card-body text-center">
          <h6 className="text-muted">{title}</h6>
          <h3 className="fw-bold text-success">
            {value ?? 0}
          </h3>
        </div>
      </div>
    </div>
  )
}

export default Dashboard