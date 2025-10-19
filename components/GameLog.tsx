import React, { useRef, useEffect } from 'react';
import { Scene } from '../types';

interface GameLogProps {
  scenes: Scene[];
}

export const GameLog: React.FC<GameLogProps> = ({ scenes }) => {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [scenes]);

  return (
    <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
      {scenes.map((scene, index) => (
        <div key={scene.id} className={`mb-6 ${index > 0 ? 'border-t border-gray-700 pt-4' : ''}`}>
          <p dir="auto" className="text-amber-300 font-semibold italic">
            <span className="text-gray-500 font-sans not-italic mr-2 rtl:mr-0 rtl:ml-2">&gt;</span>{scene.playerAction}
          </p>
          <p dir="auto" className="text-gray-300 mt-2 whitespace-pre-wrap leading-relaxed">{scene.description}</p>
        </div>
      ))}
      <div ref={logEndRef} />
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #2d3748; /* gray-800 */
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #718096; /* gray-500 */
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a0aec0; /* gray-400 */
        }
      `}</style>
    </div>
  );
};