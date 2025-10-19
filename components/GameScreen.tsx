import React, { useState } from 'react';
import { Scene } from '../types';
import { generateAdventureScene } from '../services/geminiService';
import { ImageDisplay } from './ImageDisplay';
import { GameLog } from './GameLog';
import { ActionInput } from './ActionInput';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { saveGameToDrive } from '../services/googleApiService';

interface GameScreenProps {
    scenes: Scene[];
    setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
    isLoading: boolean;
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const LOCAL_SAVE_KEY = 'gemini-adventure-save';

export const GameScreen: React.FC<GameScreenProps> = ({ scenes, setScenes, isLoading, setIsLoading }) => {
  const { language, t } = useLanguage();
  const { isSignedIn } = useAuth();
  const [saveMessage, setSaveMessage] = useState('');

  const showSaveMessage = (message: string) => {
    setSaveMessage(message);
    setTimeout(() => setSaveMessage(''), 2000);
  };

  const handleSaveLocal = () => {
    localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(scenes));
    showSaveMessage(t('gameSavedLocal'));
  };

  const handleSaveCloud = async () => {
    if (!isSignedIn) return;
    setIsLoading(true);
    try {
        await saveGameToDrive(scenes);
        showSaveMessage(t('gameSavedCloud'));
    } catch (error) {
        console.error('Failed to save to cloud:', error);
        alert(t('errorCloudSave'));
    } finally {
        setIsLoading(false);
    }
  };

  const handlePlayerAction = async (action: string) => {
    if (!action.trim()) return;
    setIsLoading(true);

    const optimisticScene: Scene = {
        id: scenes.length + 1,
        description: '...',
        imageUrl: scenes.length > 0 ? scenes[scenes.length - 1].imageUrl : '',
        playerAction: action,
    };
    setScenes(prev => [...prev, optimisticScene]);

    try {
      const newSceneData = await generateAdventureScene(scenes, action, language);
      const newScene: Scene = {
        id: scenes.length + 1,
        ...newSceneData,
        playerAction: action,
      };
      const updatedScenes = [...scenes, newScene];
      setScenes(updatedScenes);
      localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(updatedScenes));
    } catch (error) {
      console.error("Failed to generate the next scene:", error);
      setScenes(prev => prev.slice(0, -1));
      alert(t('errorNextScene'));
    } finally {
      setIsLoading(false);
    }
  };

  const currentImageUrl = scenes.length > 0 ? scenes[scenes.length - 1].imageUrl : '';
  const isGenerating = isLoading || (scenes.length > 0 && scenes[scenes.length-1].description === '...');

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 5rem)' }}>
      <ImageDisplay imageUrl={currentImageUrl} isLoading={isGenerating} />
      <div className="flex-grow bg-gray-800 bg-opacity-50 p-4 mt-4 rounded-lg shadow-inner flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-2">
            <div className="relative w-full">
                <p className={`absolute text-center w-full transition-opacity duration-300 ${saveMessage ? 'opacity-100' : 'opacity-0'} text-green-400`}>
                    {saveMessage}
                </p>
            </div>
            <div className="flex gap-2 z-10">
                <button onClick={handleSaveLocal} disabled={isGenerating} className="text-sm bg-blue-600 hover:bg-blue-500 text-white font-bold py-1 px-3 rounded disabled:bg-gray-600">
                    {t('saveLocalButton')}
                </button>
                {isSignedIn && (
                    <button onClick={handleSaveCloud} disabled={isGenerating} className="text-sm bg-green-600 hover:bg-green-500 text-white font-bold py-1 px-3 rounded disabled:bg-gray-600">
                       {t('saveCloudButton')}
                    </button>
                )}
            </div>
        </div>
        <GameLog scenes={scenes} />
        <div className="mt-4 pt-4 border-t border-gray-700">
          <ActionInput onSubmit={handlePlayerAction} isLoading={isGenerating} />
        </div>
      </div>
    </div>
  );
};
