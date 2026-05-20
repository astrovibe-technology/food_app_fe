import Navbar from "./Navbar"
import Sidebar from "./Sidebar"

const DashboardLayout = ({ children }) => {
  return (
    <div className="d-flex vh-100">
      <Sidebar />
      <div className="flex-grow-1">
        <Navbar />
        <div className="p-4 bg-light" style={{ minHeight: "calc(100vh - 56px)" }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout