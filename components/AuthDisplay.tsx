import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface AuthDisplayProps {
  onNewGame: () => void;
  setGameStarted: (started: boolean) => void;
}


export const AuthDisplay: React.FC<AuthDisplayProps> = ({ onNewGame, setGameStarted }) => {
  const { isSignedIn, userProfile, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const handleNewGameClick = () => {
    if (window.confirm(language === 'ar' ? 'هل أنت متأكد أنك تريد بدء لعبة جديدة؟ سيتم فقدان التقدم الحالي.' : 'Are you sure you want to start a new game? Current progress will be lost.')) {
        setGameStarted(false); // Go back to start screen to show all options
    }
  };


  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
      <div>
        <button onClick={handleNewGameClick} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded text-sm">
            {t('startNewGameNav')}
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <select
            value={language}
            onChange={(e) => {
              if (window.confirm(language === 'ar' ? 'تغيير اللغة سيبدأ مغامرة جديدة. هل أنت متأكد؟' : 'Changing the language will start a new adventure. Are you sure?')) {
                setLanguage(e.target.value as 'en' | 'ar');
                setGameStarted(false); // Go to start screen on lang change
              }
            }}
            className="bg-gray-800 border border-gray-700 rounded-md py-2 px-4 text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 appearance-none text-sm"
          >
            <option value="en">{t('english')}</option>
            <option value="ar">{t('arabic')}</option>
          </select>
        </div>
        {isSignedIn && userProfile ? (
          <div className="flex items-center gap-2">
            <img src={userProfile.imageUrl} alt={userProfile.name} className="w-8 h-8 rounded-full" />
            <span className="text-sm hidden md:block">{userProfile.name}</span>
            <button onClick={signOut} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded text-sm">
              {t('signOutButton')}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
