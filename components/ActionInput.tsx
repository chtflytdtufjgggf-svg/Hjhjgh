import React, { useState } from 'react';
import { Loader } from './Loader';
import { useLanguage } from '../contexts/LanguageContext';

interface ActionInputProps {
  onSubmit: (action: string) => void;
  isLoading: boolean;
}

export const ActionInput: React.FC<ActionInputProps> = ({ onSubmit, isLoading }) => {
  const [action, setAction] = useState('');
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !action.trim()) return;
    onSubmit(action);
    setAction('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={action}
        onChange={(e) => setAction(e.target.value)}
        placeholder={t('actionPlaceholder')}
        disabled={isLoading}
        className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-500 transition-all"
        autoComplete="off"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="bg-gray-600 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
      >
        {isLoading ? <Loader size="sm" /> : t('send')}
      </button>
    </form>
  );
};