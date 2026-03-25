import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import AppRoutes from './router/AppRoutes'
import { ToastContainer, Zoom } from 'react-toastify'
import axios from 'axios'
//import './App.css'

function App() {
  const [count, setCount] = useState(0)
  axios.defaults.baseURL="http://localhost:3000"

  return (
    <>

      <AppRoutes>
        
      </AppRoutes>
      <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          transition={Zoom}
        />
    </>
  )
}

export default App;
