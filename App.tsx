
import React, { useState, useCallback, useEffect, useRef } from 'react';
import MainMenu from './components/MainMenu';
import GameScreen from './components/GameScreen';
import LoadingScreen from './components/LoadingScreen';
import { GameState } from './types';
import type { Genre, ArtStyle, StorySegment } from './types';
import { generateStorySegment, generateImage, generateSpeech } from './services/geminiService';
import { MIN_STORY_LENGTH } from './constants';

// --- Audio Decoding Helper ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, 24000); // 1 channel, 24000 sample rate

  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}


const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MainMenu);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<ArtStyle | null>(null);
  
  const [storyHistory, setStoryHistory] = useState<StorySegment[]>([]);
  const storyTextHistory = useRef<string[]>([]);
  const [currentChoices, setCurrentChoices] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext after a user interaction (like starting the game)
    // This is required by modern browsers.
    if (gameState !== GameState.MainMenu && !audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, [gameState]);

  const playAudio = useCallback(async (audioData: string) => {
    if (!audioContextRef.current || !audioData) return;
    try {
        const audioBytes = decode(audioData);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
    } catch (error) {
        console.error("Failed to play audio:", error);
    }
  }, []);

  const fetchNextSegment = useCallback(async (choice: string | null) => {
    if (!selectedGenre || !selectedStyle) return;

    setGameState(GameState.Loading);
    
    const storyResponse = await generateStorySegment(selectedGenre, selectedStyle, storyTextHistory.current, choice);
    
    if (storyResponse) {
      const { story_text, choices, image_prompt } = storyResponse;
      
      const [imageData, audioData] = await Promise.all([
        generateImage(image_prompt, selectedStyle),
        generateSpeech(story_text)
      ]);

      const newSegment: StorySegment = {
        text: story_text,
        image: imageData,
        audio: audioData
      };

      setStoryHistory(prev => [...prev, newSegment]);
      storyTextHistory.current.push(story_text);
      
      if (storyHistory.length + 1 >= MIN_STORY_LENGTH) {
        // Simple end condition, can be improved to have Gemini generate a conclusion
        setCurrentChoices(["La historia llega a su fin..."]); 
      } else {
        setCurrentChoices(choices);
      }
      
      setGameState(GameState.Playing);
      playAudio(audioData); // Autoplay the narration for the new segment
    } else {
      // Handle error - maybe show an error message and return to main menu
      alert("Hubo un error al generar la historia. Por favor, intenta de nuevo.");
      setGameState(GameState.MainMenu);
    }
  }, [selectedGenre, selectedStyle, playAudio, storyHistory.length]);

  const handleStartGame = (genre: Genre, style: ArtStyle) => {
    setSelectedGenre(genre);
    setSelectedStyle(style);
    setStoryHistory([]);
    storyTextHistory.current = [];
    setCurrentChoices([]);
    fetchNextSegment(null);
  };
  
  const handleSelectChoice = (choice: string) => {
    if (storyHistory.length >= MIN_STORY_LENGTH) {
        setGameState(GameState.MainMenu); // Restart
        return;
    }
    fetchNextSegment(choice);
  };

  const renderContent = () => {
    const currentSegment = storyHistory[storyHistory.length - 1];
    switch (gameState) {
      case GameState.MainMenu:
        return (
          <MainMenu
            onStartGame={handleStartGame}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedStyle={selectedStyle}
            setSelectedStyle={setSelectedStyle}
          />
        );
      case GameState.Playing:
        if (!currentSegment) return <LoadingScreen />;
        return (
          <GameScreen
            currentSegment={currentSegment}
            choices={currentChoices}
            onSelectChoice={handleSelectChoice}
            storyProgress={storyHistory.length}
            playAudio={playAudio}
          />
        );
      case GameState.Loading:
        return (
          <>
            {currentSegment && (
              <GameScreen
                currentSegment={currentSegment}
                choices={[]}
                onSelectChoice={() => {}}
                storyProgress={storyHistory.length}
                playAudio={playAudio}
              />
            )}
            <LoadingScreen />
          </>
        );
      default:
        return <MainMenu 
            onStartGame={handleStartGame}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedStyle={selectedStyle}
            setSelectedStyle={setSelectedStyle}
        />;
    }
  };

  return <div className="bg-gray-900 min-h-screen">{renderContent()}</div>;
};

export default App;

