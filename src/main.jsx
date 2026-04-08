import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { NotificationProvider } from './components/common/NotificationProvider'
import { AuthProvider } from './context/AuthContext'
import { NewsProvider } from './context/NewsContext'
import { AdProvider } from './context/AdContext'
import { MarketplaceProvider } from './context/MarketplaceContext'
import { PaymentProvider } from './context/PaymentContext'
import { AdminProvider } from './context/AdminContext'
import { JobProvider } from './context/JobContext'
import { MessageProvider } from './context/MessageContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <NewsProvider>
            <AdProvider>
              <MarketplaceProvider>
                <PaymentProvider>
                  <AdminProvider>
                    <JobProvider>
                      <MessageProvider>
                        <App />
                      </MessageProvider>
                    </JobProvider>
                  </AdminProvider>
                </PaymentProvider>
              </MarketplaceProvider>
            </AdProvider>
          </NewsProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
