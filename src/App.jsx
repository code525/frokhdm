import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import PrivateRoute from './components/PrivateRoute'

import CataloguePage from './pages/CataloguePage'
import ProductDetailPage from './pages/ProductDetailPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

//admin
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminRfqsPage from './pages/admin/AdminRfqsPage'
import AdminRfqDetailPage from './pages/admin/AdminRfqDetailPage'
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage'
import AdminInquiryDetailPage from './pages/admin/AdminInquiryDetailPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminProductDetailPage from './pages/admin/AdminProductDetailPage'
import AdminQuotationsPage from './pages/admin/AdminQuotationsPage'


//buyer
import BuyerDashboardPage from './pages/buyer/BuyerDashboardPage'
import MyRfqsPage from './pages/buyer/MyRfqsPage'
import CreateRfqPage from './pages/buyer/CreateRfqPage'
import BuyerRfqDetailPage from './pages/buyer/BuyerRfqDetailPage'
import MyInquiriesPage from './pages/buyer/MyInquiriesPage'
import CreateInquiryPage from './pages/buyer/CreateInquiryPage'
import BuyerInquiryDetailPage from './pages/buyer/BuyerInquiryDetailPage'
import BuyerProfilePage from './pages/buyer/BuyerProfilePage'
import EditRfqPage from './pages/buyer/EditRfqPage'
import BuyerQuotationsPage from './pages/buyer/MyQuotationsPage'


//supplier
import SupplierDashboardPage from './pages/supplier/SupplierDashboardPage'
import PublishedRfqsPage from './pages/supplier/PublishedRfqsPage'
import SupplierRfqDetailPage from './pages/supplier/SupplierRfqDetailPage'
import MyQuotationsPage from './pages/supplier/MyQuotationsPage'
import MyProductsPage from './pages/supplier/MyProductsPage'
import SupplierProfilePage from './pages/supplier/SupplierProfilePage'
import MyProductDetailPage from './pages/supplier/MyProductDetailPage'
import SupplierInquiriesPage from './pages/supplier/SupplierInquiriesPage'
import SupplierInquiryDetailPage from './pages/supplier/SupplierInquiryDetailPage'



import NotificationsPage from './pages/NotificationsPage'



function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Pages publiques */}
      <Route path="/" element={<CataloguePage />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin */}
      <Route path="/admin/dashboard"    element={<PrivateRoute roles={['ADMIN']}><AdminDashboardPage /></PrivateRoute>} />

      <Route path="/admin/rfqs" element={
        <PrivateRoute roles={['ADMIN']}><AdminRfqsPage /></PrivateRoute>
      } />
      <Route path="/admin/rfqs/:id" element={
        <PrivateRoute roles={['ADMIN']}><AdminRfqDetailPage /></PrivateRoute>
      } />
      <Route path="/admin/*" element={
      <PrivateRoute roles={['ADMIN']}><AdminDashboardPage /></PrivateRoute>
    } />

      <Route path="/admin/inquiries" element={<PrivateRoute roles={['ADMIN']}><AdminInquiriesPage /></PrivateRoute>} />
      <Route path="/admin/inquiries/:id" element={<PrivateRoute roles={['ADMIN']}><AdminInquiryDetailPage /></PrivateRoute>} />
      <Route path="/admin/users" element={<PrivateRoute roles={['ADMIN']}><AdminUsersPage /></PrivateRoute>} />
      <Route path="/admin/products" element={<PrivateRoute roles={['ADMIN']}><AdminProductsPage /></PrivateRoute>} />
      <Route path="/admin/products/:id" element={<PrivateRoute roles={['ADMIN']}><AdminProductDetailPage /></PrivateRoute>} />
      <Route path="/admin/notifications"    element={<PrivateRoute roles={['ADMIN']}><NotificationsPage /></PrivateRoute>} />
<Route path="/admin/quotations" element={<PrivateRoute roles={['ADMIN']}><AdminQuotationsPage /></PrivateRoute>} />



      {/* Buyer */}
      <Route path="/buyer/dashboard"    element={<PrivateRoute roles={['BUYER']}><BuyerDashboardPage /></PrivateRoute>} />
      <Route path="/buyer/rfqs" element={<PrivateRoute roles={['BUYER']}><MyRfqsPage /></PrivateRoute>} />
      <Route path="/buyer/rfqs/new" element={<PrivateRoute roles={['BUYER']}><CreateRfqPage /></PrivateRoute>} />
      <Route path="/buyer/rfqs/:id" element={<PrivateRoute roles={['BUYER']}><BuyerRfqDetailPage /></PrivateRoute>} />
      <Route path="/buyer/inquiries" element={<PrivateRoute roles={['BUYER']}><MyInquiriesPage /></PrivateRoute>} />
      <Route path="/buyer/inquiries/new" element={<PrivateRoute roles={['BUYER']}><CreateInquiryPage /></PrivateRoute>} />
      <Route path="/buyer/rfqs/:id/edit" element={<PrivateRoute roles={['BUYER']}><EditRfqPage /></PrivateRoute>} />
      <Route path="/buyer/inquiries/:id" element={<PrivateRoute roles={['BUYER']}><BuyerInquiryDetailPage /></PrivateRoute>} />
      <Route path="/buyer/profile" element={<PrivateRoute roles={['BUYER']}><BuyerProfilePage /></PrivateRoute>} />
      <Route path="/buyer/notifications"    element={<PrivateRoute roles={['BUYER']}><NotificationsPage /></PrivateRoute>} />
      <Route path="/buyer/quotations" element={<PrivateRoute roles={['BUYER']}><BuyerQuotationsPage /></PrivateRoute>} />
      <Route path="/buyer/*" element={<PrivateRoute roles={['BUYER']}><BuyerDashboardPage /></PrivateRoute>} />


      {/* Supplier */}
      <Route path="/supplier/dashboard" element={<PrivateRoute roles={['SUPPLIER']}><SupplierDashboardPage /></PrivateRoute>} />
      <Route path="/supplier/rfqs" element={<PrivateRoute roles={['SUPPLIER']}><PublishedRfqsPage /></PrivateRoute>} />
      <Route path="/supplier/rfqs/:id" element={<PrivateRoute roles={['SUPPLIER']}><SupplierRfqDetailPage /></PrivateRoute>} />
      <Route path="/supplier/quotations" element={<PrivateRoute roles={['SUPPLIER']}><MyQuotationsPage /></PrivateRoute>} />
      <Route path="/supplier/products" element={<PrivateRoute roles={['SUPPLIER']}><MyProductsPage /></PrivateRoute>} />
      <Route path="/supplier/profile" element={<PrivateRoute roles={['SUPPLIER']}><SupplierProfilePage /></PrivateRoute>} />
      <Route path="/supplier/*" element={<PrivateRoute roles={['SUPPLIER']}><SupplierDashboardPage /></PrivateRoute>} />
      <Route path="/supplier/notifications" element={<PrivateRoute roles={['SUPPLIER']}><NotificationsPage /></PrivateRoute>} />
      <Route path="/supplier/products/:id" element={<PrivateRoute roles={['SUPPLIER']}><MyProductDetailPage /></PrivateRoute>} />
      <Route path="/supplier/inquiries" element={<PrivateRoute roles={['SUPPLIER']}><SupplierInquiriesPage /></PrivateRoute>} />
<Route path="/supplier/inquiries/:id" element={<PrivateRoute roles={['SUPPLIER']}><SupplierInquiryDetailPage /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}