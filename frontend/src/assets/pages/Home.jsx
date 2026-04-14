import React, { useContext, useEffect, useRef, useState } from 'react';
import { userDataContext } from '../../context/userContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import userImg from '../../assets/images/user.gif';
import aiImg from '../../assets/images/ai.gif';
import { RiMenu3Line } from "react-icons/ri";
import { RxCross1 } from "react-icons/rx";



function Home() {
  const { userData, serverUrl, setUserData, getGeminiResponse } = useContext(userDataContext);
  const navigate = useNavigate();

  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState('');
  const [aiText, setAiText] = useState('');
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const isRecognizingRef = useRef(false);
  const restartTimeout = useRef(null);
  const synth = window.speechSynthesis;

  const [ham, setHam] = useState(false);

  const getFemaleVoice = () => {
    const voices = synth.getVoices();
    return voices.find(v => 
      v.name.includes('Female') || 
      v.name.includes('female') ||
      (v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
    ) || voices[0]; 
  };

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      setUserData(null);
      navigate('/signin');
    } catch (error) {
      setUserData(null);
      console.log(error);
    }
  };

  const startRecognition = () => {
    if (!isSpeakingRef.current && !isRecognizingRef.current){
    try {
      recognitionRef.current?.start();
      setListening(true);
      console.log('Speech recognition started');
    } catch (error) {
      if (!error.name.includes('start')) {
        console.error('Recognition start error:', error);
      }
    }}
  };

  const speak = (text) => {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const femaleVoice = getFemaleVoice();
    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }

    isSpeakingRef.current = true;

    utterance.onend = () => {
      setAiText('');
      isSpeakingRef.current = false;
      setTimeout(() => {
        startRecognition();
      }, 800);
    };
    synth.speak(utterance);
  };

  const handleCommand = (data) => {
    const { type, userInput, response } = data;
    speak(response);

    if (type === 'google-search') {
      window.open(`https://www.google.com/search?q=${userInput}`, '_blank');
    } else if (['youtube-search', 'youtube-open', 'youtube-play'].includes(type)) {
      const query = encodeURIComponent(userInput);
      window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
    } else if (type === 'calculator-open') {
      window.open('https://www.google.com/search?q=calculator', '_blank');
    } else if (type === 'weather-show') {
      window.open(`https://www.google.com/search?q=weather+${userInput}`, '_blank');
    } else if (type === 'instagram-open') {
      window.open(`https://www.instagram.com/${userInput}`, '_blank');
    } else if (type === 'facebook-open') {
      window.open(`https://www.facebook.com/${userInput}`, '_blank');
    }
  };

  useEffect(() => {

    const loadVoices = () => {
      if (synth.getVoices().length > 0) {
        setVoicesLoaded(true);
        // Speak initial greeting
        const greeting = new SpeechSynthesisUtterance(`Hello ${userData?.name}, I'm ${userData?.assistantName}. How can I help you today?`);
        greeting.voice = getFemaleVoice();
        synth.speak(greeting);
      }
    };
    synth.onvoiceschanged = loadVoices;
    loadVoices();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognitionRef.current = recognition;


    
    let isMounted = true;

    const startTimeout = setTimeout(() => {
      if(isMounted && !isRecognizingRef.current && !isSpeakingRef.current) {
        try{
          recognition.start();
          console.log('Speech recognition started');
        }
        catch(error) {
          if (!error.name.includes('start')) {
            console.error('Recognition start error:', error);
          }
        }
      }
    }, 1000)

    recognition.onstart = () => {
      isRecognizingRef.current = true;
      setListening(true);
      console.log('Recognition started');
    };

    recognition.onend = () => {
      isRecognizingRef.current = false;
      setListening(false);
      if (isMounted && !isSpeakingRef.current) {
        setTimeout(() => {
          if(isMounted) {
            try{
              recognition.start();
              console.log('Speech recognition restarted');
            }
            catch(error) {
              if (!error.name.includes('start')) {
                console.error('Recognition restart error:', error);
              }
            }
          }
        }, 1000);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      isRecognizingRef.current = false;
      setListening(false);
      if (event.error !== 'aborted' && !isSpeakingRef.current && isMounted) {
        setTimeout(() => {
          if(isMounted) {
            try{
              recognition.start();
              console.log('Speech recognition restarted');
            }
            catch(error) {
              if (!error.name.includes('start')) {
                console.error('Recognition restart error:', error);
              }
            }
          }
        }, 1000);
      }
    };

    recognition.onresult = async (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript.trim();
      console.log('Transcript:', transcript);

      if (transcript.toLowerCase().includes(userData?.assistantName.toLowerCase())) {
        setAiText('');
        setUserText(transcript);
        recognition.stop();
        isRecognizingRef.current = false;
        setListening(false);

        const data = await getGeminiResponse(transcript);
        console.log(data);

        handleCommand(data);
        setAiText(data.response);
        setUserText('');
      }
    };

    return () => {
      recognition.stop();
      synth.cancel();
      isRecognizingRef.current = false;
      isMounted = false;
      clearTimeout(startTimeout);
      setListening(false);
    };
  }, []);

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-black to-[#030353] flex justify-center items-center flex-col gap-[15px] relative overflow-hidden'>
      
      <RiMenu3Line className='lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px] cursor-pointer' 
        onClick={() => setHam(true)} />

        {/* desktop */}
        <div className='hidden lg:flex  absolute top-[20px] right-[20px] gap-[15px]'>
      
      <button
        className="min-w-[130px] h-[50px] text-black font-semibold bg-white rounded-full text-[19px] cursor-pointer px-[20px] py-[10px]"
        onClick={() => navigate("/customize")}>
        Customize
      </button>
      
      <button
        className="min-w-[130px] h-[50px] text-black font-semibold bg-white rounded-full text-[19px] cursor-pointer"
        onClick={handleLogOut}>
        Log Out
      </button>
    </div>

      {/* mobile */}
      <div className={` absolute top-0 w-full h-full bg-[#00000053] backdrop-blur-lg p-[20px] flex flex-col items-start  gap-[20px]
        ${ham ? "translate-x-0" : "translate-x-full"} transition-all duration-300 ease-in-out`}>

        <RxCross1 className=' text-white absolute top-[20px] right-[20px] w-[25px] h-[25px] cursor-pointer' 
          onClick={() => setHam(false)} />

        <button
          className=" min-w-[130px] h-[50px] text-black font-semibold bg-white rounded-full text-[19px] cursor-pointer  px-[20px] py-[10px]"
          onClick={() => navigate("/customize")}>
          Customize
        </button>

        <button
          className=" min-w-[130px] h-[50px] text-black font-semibold bg-white rounded-full text-[19px] cursor-pointer  "
          onClick={handleLogOut}>
          Log Out
        </button>

        <div className='w-full h-[2px] bg-gray-400 '></div>
        <h1 className='text-white font-semibold text-[19px] '>History</h1>

        <div className='w-full h-[65%] overflow-y-auto flex flex-col gap-[20px] '>
          {userData?.history?.map((his, index) => (
            <span className='text-gray-400 text-[18px] font-semibold' key={index}>
              {his}
            </span>
          ))}
        </div>
      </div>

      

      <div className='w-[250px] h-[320px] sm:w-[300px] sm:h-[400px] mt-[10px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>
        <img src={userData?.assistantImage} className='h-full w-full object-cover' />
      </div>

      <h1 className='text-white text-[18px] font-semibold'>
        I'm {userData?.assistantName} ,  Your Virtual Assistant.
      </h1>

      {!aiText && (
        <div className='flex flex-col items-center'>
          <img src={userImg} className='w-[200px]' />
          <h1 className='text-white text-[18px] '>Listening...</h1>
        </div>
      )}
      {aiText && <img src={aiImg} className='w-[200px]' />}

      <i><h1 className='text-white text-[18px] font-semibold'>{userText?userText : aiText?aiText : null} </h1></i>
    </div>
  );
}

export default Home;
