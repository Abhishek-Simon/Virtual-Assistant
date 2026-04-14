import React, { useContext } from 'react'
import { Navigate, Route, Routes} from 'react-router-dom'
import SignUp from './assets/pages/SignUp'
import SignIn from './assets/pages/SignIn'
import Customize from './assets/pages/Customize'
import { userDataContext } from './context/userContext'
import Home from './assets/pages/Home'
import Customize2 from './assets/pages/Customize2'

function App() {

  const {userData, setUserData} = useContext(userDataContext);

  return (
    <Routes>
      <Route path="/" element={ 
        (userData?.assistantImage && userData?.assistantName) ? <Home /> : <Navigate to = {"/customize"}/>} 
      />
      <Route path="/signup" element={ !userData ? <SignUp /> : <Navigate to = {"/"}/> } />
      <Route path="/signin" element={ !userData ? <SignIn /> : <Navigate to = {"/"}/> } />
      <Route path="/customize" element={ userData ? <Customize /> : <Navigate to = {"/signin"}/> } />
      <Route path="/customize2" element={ userData ? <Customize2 /> : <Navigate to = {"/signin"}/> } />
    </Routes>
  )
}

export default App