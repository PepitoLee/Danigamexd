
import React, { useState, useEffect } from 'react';
import { LOADING_MESSAGES } from '../constants';
import { LoadingSpinner } from './icons';

const LoadingScreen: React.FC = () => {
  const [message, setMessage] = useState(LOADING_MESSAGES[0]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
    }, 2000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50">
      <LoadingSpinner className="w-16 h-16 text-red-500"/>
      <p className="mt-8 text-xl text-gray-300 font-cinzel animate-pulse">{message}</p>
    </div>
  );
};

export default LoadingScreen;
