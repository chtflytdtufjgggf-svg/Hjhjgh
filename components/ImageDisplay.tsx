import React from 'react';
import { Loader } from './Loader';
import { useLanguage } from '../contexts/LanguageContext';

interface ImageDisplayProps {
  imageUrl: string;
  isLoading: boolean;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageUrl, isLoading }) => {
  const { t } = useLanguage();
  return (
    <div className="relative w-full aspect-video bg-gray-800 rounded-lg shadow-lg overflow-hidden flex items-center justify-center">
      {isLoading ? (
        <div className="flex flex-col items-center">
          <Loader />
          <p className="text-amber-300 mt-4 animate-pulse">{t('imaginingScene')}</p>
        </div>
      ) : (
        imageUrl && <img src={imageUrl} alt="Current scene" className="w-full h-full object-cover transition-opacity duration-500 ease-in-out opacity-100" />
      )}
    </div>
  );
};