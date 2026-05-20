import { BrowserRouter, Routes, Route } from "react-router-dom"
import Login from "./login"
import Dashboard from "./Dashboard"
import AddType from "./AddType"
import Restaurant from "./Restaurant"
import Orders from "./Orders"
import Timing from "./timing"
import Approval from "./Approval"
import Faq from "./Faq"
import MenuDetails from "./MenuDetails"
import Ads from "./Ads"
import PaymentReport from "./PaymentReport"
import ClaimRequest from "./ClaimRequest"
import WalletReport from "./WalletReport"
import IssuePage from "./IssuePage"
import TravelMenuDetails from "./TravelMenuDetails"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-type" element={<AddType />} />
        <Route path="/approval" element={<Approval />} />
        <Route path="/restaurant" element={<Restaurant />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/timing" element={<Timing />} />
        <Route path="/approval" element={<Approval />} />
        <Route path='/faqs' element={<Faq/>}/>
        <Route path='/menus' element={<MenuDetails/>}/>
        <Route path='/ads' element={<Ads/>}/>
        <Route path='/payment-report' element={<PaymentReport/>}/>
        <Route path='/ClaimRequest' element={<ClaimRequest/>}/>
        <Route path='/WalletReport' element={<WalletReport/>}/>
        <Route path='/IssuePage' element={<IssuePage/>}/>
        <Route path='/TravelMenuDetails' element={<TravelMenuDetails/>}/>
       
      </Routes>
    </BrowserRouter>
  )
}

export default App
