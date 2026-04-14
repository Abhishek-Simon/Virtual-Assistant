import React, { useContext, useRef, useState } from 'react'
import img1 from "../images/img1.png"
import img2 from "../images/img2.jpg"
import img3 from "../images/img3.png"
import img4 from "../images/img4.jpg"
import img5 from "../images/img5.jpg"
import img6 from "../images/img6.png"
import img7 from "../images/img7.png"
import Card from '../../components/Card'
import { RiImageAddLine } from "react-icons/ri";
import { userDataContext } from '../../context/userContext'
import { useNavigate } from 'react-router-dom'
import { MdKeyboardBackspace } from "react-icons/md";



function Customize() {

  const { serverUrl, userData, setUserData, 
    backendImage, setBackendImage, frontendImage, setFrontendImage, 
    selectedImage, setSelectedImage 
  } = useContext(userDataContext) ;

  const navigate = useNavigate();
  const inputImage = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  }

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-black to-[#030353] 
      flex justify-center items-center flex-col p-[20px] gap-[20px] '>

      <MdKeyboardBackspace className='absolute top-[30px] left-[30px] 
        text-white w-[25px] h-[25px] cursor-pointer '
        onClick = { () =>
          navigate("/")
        }
      />

      <h1 className='text-white text-[30px] text-center mb-[30px]'>
        Select your &nbsp;
        <span className='text-blue-200'>
          Assistant
        </span>
      </h1>
      <div className='w-full max-w-[900px] flex justify-center items-center flex-wrap gap-[15px] '>
        <Card image = {img1} />
        <Card image = {img2} />
        <Card image = {img3} />
        <Card image = {img4} />
        <Card image = {img5} />
        <Card image = {img6} />
        <Card image = {img7} />

        <div className={`w-[70px] h-[140px] lg:w-[150px] lg:h-[250px] 
          bg-[#020220] border-2 border-[#0000ff66] rounded-2xl overflow-hidden 
          hover:shadow-2xl hover:inset-shadow-blue-950 hover:border-4 hover:border-white 
          flex justify-center items-center cursor-pointer
          ${selectedImage === "input" ? "border-4 border-white shadow-2xl shadow-blue-950" : null}
          `}
          onClick={() => {
            if (inputImage.current) {
              inputImage.current.click();
              setSelectedImage("input");
            }
            }}>

          {!frontendImage && <RiImageAddLine className='text-white w-[25px] h-[25px] '/>}
          {frontendImage && (
            <img
              src={frontendImage}
              alt="User Uploaded"
              className='h-full object-cover'
              onError={(e) => {
                console.error("Invalid image file");
                e.target.style.display = 'none';
                setFrontendImage(null);
                setSelectedImage(null);
              }}
            />
          )}
        </div>

        <input type="file" accept='image/*' ref={inputImage} hidden onChange={handleImage} />

      </div>
      {selectedImage && <button className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold
       bg-white rounded-full text-[19px] cursor-pointer"
       onClick={() => navigate("/customize2")}>
        Next
      </button>}
    </div>
  )
}

export default Customize