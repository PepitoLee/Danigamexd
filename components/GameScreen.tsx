
import React from 'react';
import type { StorySegment } from '../types';
import { SpeakerIcon } from './icons';

interface GameScreenProps {
  currentSegment: StorySegment;
  choices: string[];
  onSelectChoice: (choice: string) => void;
  storyProgress: number;
  playAudio: (audioData: string) => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ currentSegment, choices, onSelectChoice, storyProgress, playAudio }) => {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center p-4 pt-8 md:pt-12 relative overflow-hidden">
        <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 animate-pulse-slow"
            style={{ backgroundImage: `url(data:image/jpeg;base64,${currentSegment.image})`, opacity: 0.15 }}
        ></div>

        <div className="w-full max-w-5xl mx-auto z-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex flex-col items-center">
                 <div className="relative w-full max-w-lg aspect-square rounded-lg shadow-2xl shadow-red-900/30 overflow-hidden border-2 border-gray-700">
                    {currentSegment.image ? (
                        <img 
                            src={`data:image/jpeg;base64,${currentSegment.image}`} 
                            alt="Current scene" 
                            className="w-full h-full object-cover animate-fade-in"
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <p className="text-gray-500">Cargando imagen...</p>
                        </div>
                    )}
                 </div>
            </div>
            
            <div className="flex flex-col justify-between bg-black bg-opacity-50 p-6 rounded-lg border border-gray-700">
                <div>
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-2xl font-bold text-gray-200 font-cinzel">Capítulo {storyProgress}</h2>
                        <button 
                            onClick={() => playAudio(currentSegment.audio)} 
                            className="p-2 rounded-full hover:bg-red-500/20 text-gray-400 hover:text-white transition-colors"
                            aria-label="Escuchar narración"
                        >
                            <SpeakerIcon className="w-6 h-6" />
                        </button>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg whitespace-pre-wrap animate-fade-in">
                        {currentSegment.text}
                    </p>
                </div>
                
                <div className="mt-8">
                    <h3 className="text-xl text-red-400 mb-4 font-bold">¿Qué hará Daniela?</h3>
                    <div className="flex flex-col space-y-3">
                        {choices.map((choice, index) => (
                            <button
                                key={index}
                                onClick={() => onSelectChoice(choice)}
                                className="w-full text-left p-4 bg-gray-800 border border-gray-600 rounded-md
                                hover:bg-red-800 hover:border-red-600 transition-all duration-200
                                transform hover:scale-105"
                            >
                                {choice}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default GameScreen;
