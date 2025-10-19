import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Loader } from './Loader';

interface StartScreenProps {
  onStartNew: () => void;
  onLoadLocal: () => void;
  onLoadCloud: () => void;
  localSaveExists: boolean;
  cloudSaveExists: boolean | null;
  isLoading: boolean;
}

export const StartScreen: React.FC<StartScreenProps> = ({ 
  onStartNew, 
  onLoadLocal,
  onLoadCloud,
  localSaveExists, 
  cloudSaveExists,
  isLoading
}) => {
  const { t } = useLanguage();
  const { signIn, isSignedIn } = useAuth();

  const renderButtons = () => {
    if (isLoading) {
      return <Loader size="lg" />;
    }

    return (
       <div className="flex flex-col space-y-4 w-full max-w-xs">
          <button
            onClick={onStartNew}
            className="bg-amber-500 text-gray-900 font-bold py-3 px-8 rounded-md hover:bg-amber-400 disabled:bg-gray-800 transition-colors text-xl shadow-lg"
          >
            {t('startNewButton')}
          </button>
          {localSaveExists && (
            <button
              onClick={onLoadLocal}
              className="bg-blue-500 text-white font-bold py-3 px-8 rounded-md hover:bg-blue-400 disabled:bg-gray-800 transition-colors text-xl shadow-lg"
            >
              {t('continueDeviceButton')}
            </button>
          )}
          {isSignedIn && cloudSaveExists && (
             <button
              onClick={onLoadCloud}
              className="bg-green-500 text-white font-bold py-3 px-8 rounded-md hover:bg-green-400 disabled:bg-gray-800 transition-colors text-xl shadow-lg"
            >
              {t('continueCloudButton')}
            </button>
          )}
           {!isSignedIn && (
             <button
              onClick={signIn}
              className="bg-gray-700 text-white font-bold py-3 px-8 rounded-md hover:bg-gray-600 disabled:bg-gray-800 transition-colors text-xl shadow-lg flex items-center justify-center"
            >
              <svg className="w-6 h-6 mr-2" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.222 0-9.618-3.499-11.181-8.227l-6.573 4.818C9.656 39.663 16.318 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.018 36.331 44 30.659 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>
              {t('signInButton')}
            </button>
           )}
        </div>
    );
  };


  return (
    <div className="flex-grow flex flex-col items-center justify-center p-4 text-center max-w-2xl">
      <h1 className="text-5xl md:text-6xl font-extrabold text-amber-300 drop-shadow-lg">{t('title')}</h1>
      <p className="mt-4 text-lg text-gray-300 leading-relaxed">
        {t('description')}
      </p>
      <div className="mt-8">
        {renderButtons()}
      </div>
    </div>
  );
};
