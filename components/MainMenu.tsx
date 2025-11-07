
import React from 'react';
// FIX: `Genre` is used as a value (e.g., `Genre.Terror`), so it cannot be imported using `import type`.
import { Genre, ArtStyle } from '../types';
import { GENRES, ART_STYLES, GAME_TITLE, CHARACTER_NAME } from '../constants';

interface MainMenuProps {
  onStartGame: (genre: Genre, style: ArtStyle) => void;
  selectedGenre: Genre | null;
  setSelectedGenre: (genre: Genre) => void;
  selectedStyle: ArtStyle | null;
  setSelectedStyle: (style: ArtStyle) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ 
    onStartGame,
    selectedGenre,
    setSelectedGenre,
    selectedStyle,
    setSelectedStyle 
}) => {

  const handleStart = () => {
    if (selectedGenre && selectedStyle) {
      onStartGame(selectedGenre, selectedStyle);
    }
  };
  
  const getFontForGenre = (genreId: Genre) => {
    return GENRES.find(g => g.id === genreId)?.font || 'font-cinzel';
  }

  return (
    <div className="min-h-screen bg-black bg-opacity-80 flex flex-col items-center justify-center p-4 text-center">
      <div className="absolute inset-0 bg-[url('https://picsum.photos/1920/1080?blur=5&grayscale')] bg-cover bg-center z-[-1]"></div>
      <div className="bg-black bg-opacity-60 p-8 rounded-xl shadow-2xl shadow-red-900/50 max-w-4xl w-full">
        <h1 className={`${getFontForGenre(selectedGenre || Genre.Terror)} text-5xl md:text-7xl text-red-500 tracking-widest`}>{GAME_TITLE}</h1>
        <p className="mt-4 text-xl text-gray-300">Una historia de {CHARACTER_NAME}</p>

        <div className="my-8">
          <h2 className="text-2xl font-bold text-gray-200 mb-4">Elige el Tono de tu Pesadilla</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {GENRES.map((genre) => (
              <button
                key={genre.id}
                onClick={() => setSelectedGenre(genre.id)}
                className={`p-4 border-2 rounded-lg transition-all duration-300 ${genre.font} text-lg
                  ${selectedGenre === genre.id 
                    ? 'bg-red-700 border-red-400 text-white scale-105 shadow-lg shadow-red-700/50' 
                    : 'bg-gray-800 border-gray-600 hover:bg-gray-700 hover:border-red-500'}`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>

        <div className="my-8">
          <h2 className="text-2xl font-bold text-gray-200 mb-4">Define la Estética</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ART_STYLES.map((style) => (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style.id)}
                className={`p-4 border-2 rounded-lg transition-all duration-300 font-cinzel
                  ${selectedStyle === style.id 
                    ? 'bg-red-700 border-red-400 text-white scale-105 shadow-lg shadow-red-700/50' 
                    : 'bg-gray-800 border-gray-600 hover:bg-gray-700 hover:border-red-500'}`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={!selectedGenre || !selectedStyle}
          className="mt-8 px-12 py-4 bg-red-800 text-white font-bold text-xl rounded-lg
            hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed
            transition-all duration-300 shadow-lg hover:shadow-red-600/50
            disabled:shadow-none transform hover:scale-105 disabled:scale-100"
        >
          Comenzar Aventura
        </button>
      </div>
    </div>
  );
};

export default MainMenu;