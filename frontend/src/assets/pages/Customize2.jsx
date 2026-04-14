import React, { useContext, useState } from 'react'
import { userDataContext } from '../../context/userContext'
import axios from "axios";
import { MdKeyboardBackspace } from "react-icons/md";
import { useNavigate } from 'react-router-dom';


function Customize2() {

    const {userData, backendImage, selectedImage, setUserData, serverUrl} = useContext(userDataContext);
    const [assistantName, setAssistantName] = useState(userData?.assistantName || "");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleUpdateAssistant = async() => {
      setLoading(true);
      try{
        let formData = new FormData();
        formData.append('assistantName', assistantName);
        if(backendImage){
          formData.append('assistantImage', backendImage);
        }
        else{
          formData.append('imageUrl', selectedImage);
        }
        const result = await axios.post(`${serverUrl}/api/user/updateAssistant`,
           formData, {withCredentials: true}
        );
        
        setLoading(false);
        console.log(result.data);
        setUserData(result.data);
        navigate('/');
      }
      catch(err){
        setLoading(false);
        console.log(err);
      }
    }

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-black to-[#030353] 
      flex justify-center items-center flex-col p-[20px] gap-[20px] relative'>

        <MdKeyboardBackspace className='absolute top-[30px] left-[30px] 
          text-white w-[25px] h-[25px] cursor-pointer '
          onClick = { () =>
            navigate("/customize")
          }
        />

        <h1 className='text-white text-[30px] text-center mb-[30px]'>
        Select your &nbsp;
        <span className='text-blue-200'>
          Assistant Name
        </span>
      </h1>

        <input type="text" placeholder='Enter your Assistant Name'
          className='w-full max-w-[600px] h-[60px] outline-none border-2 border-white bg-transparent text-white 
          placeholder-gray-300 px-[20px] py-[10px] rounded-full text-[18px] ' 
          value={assistantName} onChange={(e) => setAssistantName(e.target.value)} required/>

        {assistantName && <button className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold
       bg-white rounded-full text-[19px] cursor-pointer" disabled = {loading}
       onClick={() => {
        handleUpdateAssistant()
       }}>
        {!loading ? "Create" : "Loading..."}
        </button>}
      </div>
  )
}

export default Customize2;