import React, { useState, useEffect } from 'react';
import { StartScreen } from './components/StartScreen';
import { GameScreen } from './components/GameScreen';
import { AuthDisplay } from './components/AuthDisplay';
import { Scene } from './types';
import { useAuth } from './contexts/AuthContext';
import { loadGameFromDrive } from './services/googleApiService';
import { useLanguage } from './contexts/LanguageContext';
import { generateAdventureScene } from './services/geminiService';


const LOCAL_SAVE_KEY = 'gemini-adventure-save';

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [localSaveExists, setLocalSaveExists] = useState(false);
  const [cloudSaveExists, setCloudSaveExists] = useState<boolean | null>(null); // null means unchecked

  const { isSignedIn, isGapiInitialized } = useAuth();
  const { language, t } = useLanguage();

  useEffect(() => {
    const savedGame = localStorage.getItem(LOCAL_SAVE_KEY);
    setLocalSaveExists(!!savedGame);
  }, []);

  useEffect(() => {
    if (isSignedIn && isGapiInitialized) {
      setCloudSaveExists(null); // Reset to unchecked when signing in
      loadGameFromDrive()
        .then(savedScenes => {
          setCloudSaveExists(!!savedScenes && savedScenes.length > 0);
        })
        .catch(() => setCloudSaveExists(false));
    } else {
      setCloudSaveExists(false);
    }
  }, [isSignedIn, isGapiInitialized]);

  const handleStartNewGame = async () => {
    setIsLoading(true);
    setGameStarted(true);
    try {
      const firstAction = t('firstAction');
      const firstSceneData = await generateAdventureScene([], firstAction, language);
      const firstScene: Scene = {
        id: 1,
        ...firstSceneData,
        playerAction: firstAction,
      };
      setScenes([firstScene]);
      localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify([firstScene]));
    } catch (error) {
      console.error("Failed to start the story:", error);
      alert(t('errorStart'));
      setGameStarted(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadLocalGame = () => {
    const savedGame = localStorage.getItem(LOCAL_SAVE_KEY);
    if (savedGame) {
      setScenes(JSON.parse(savedGame));
      setGameStarted(true);
    }
  };
  
  const handleLoadCloudGame = async () => {
    setIsLoading(true);
    try {
      const savedScenes = await loadGameFromDrive();
      if (savedScenes && savedScenes.length > 0) {
        setScenes(savedScenes);
        setGameStarted(true);
      } else {
        alert(t('errorCloudLoad'));
      }
    } catch (error) {
      console.error("Failed to load from cloud:", error);
      alert(t('errorCloudLoad'));
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 font-serif">
       <AuthDisplay onNewGame={handleStartNewGame} setGameStarted={setGameStarted} />
      {gameStarted ? (
        <GameScreen 
          scenes={scenes}
          setScenes={setScenes}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
        />
      ) : (
        <StartScreen
          onStartNew={handleStartNewGame}
          onLoadLocal={handleLoadLocalGame}
          onLoadCloud={handleLoadCloudGame}
          localSaveExists={localSaveExists}
          cloudSaveExists={cloudSaveExists}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}

export default App;