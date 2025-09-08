import { useState } from 'react'
import './App.css'
import Navigation from './components/Navigation'
import AdminRedirect from './components/AdminRedirect'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Index from './pages/Index'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Items from './pages/Items'
import ItemDetail from './pages/ItemDetail'
import Cart from './pages/Cart'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Address from './pages/Address'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'

function App() {
  return(
    <>
      <BrowserRouter>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Routes>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/" element={
              <AdminRedirect>
                <Index />
              </AdminRedirect>
            } />
            <Route path="/login" element={
              <AdminRedirect>
                <Login />
              </AdminRedirect>
            } />
            <Route path="/signup" element={
              <AdminRedirect>
                <Signup />
              </AdminRedirect>
            } />
            <Route path="/items" element={
              <AdminRedirect>
                <Items />
              </AdminRedirect>
            } />
            <Route path="/items/:id" element={
              <AdminRedirect>
                <ItemDetail />
              </AdminRedirect>
            } />
            <Route path="/cart" element={
              <AdminRedirect>
                <Cart />
              </AdminRedirect>
            } />
            <Route path="/orders" element={
              <AdminRedirect>
                <Orders />
              </AdminRedirect>
            } />
            <Route path="/orders/:id" element={
              <AdminRedirect>
                <OrderDetail />
              </AdminRedirect>
            } />
            <Route path="/addresses" element={
              <AdminRedirect>
                <Address />
              </AdminRedirect>
            } />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={
              <AdminRedirect>
                <NotFound />
              </AdminRedirect>
            } />
          </Routes>
        </div>
      </BrowserRouter>
    </>
  )
}

export default App
