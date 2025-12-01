import React from 'react';

export const Overlay: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between py-12 px-4 z-10">
      
      {/* Header */}
      <div className="text-center opacity-90">
        <h1 className="text-5xl md:text-7xl font-bold text-yellow-500 tracking-wider drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] border-b-2 border-yellow-600 pb-4 mb-2" style={{ fontFamily: '"Playfair Display", serif' }}>
          LOKI LOKI LOKI
        </h1>
        <h2 className="text-xl md:text-2xl text-white tracking-[0.3em] font-light uppercase">
          Interactive Christmas
        </h2>
      </div>

      {/* Instructions */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="bg-black/40 backdrop-blur-md border border-yellow-600/30 p-6 rounded-lg shadow-2xl">
          <p className="text-yellow-100 text-lg md:text-xl font-light tracking-wide mb-2">
            <span className="text-yellow-500 font-bold">CLICK & HOLD</span> TO UNLEASH CHAOS
          </p>
          <p className="text-gray-400 text-sm tracking-widest uppercase">
            Release to Reform Structure
          </p>
        </div>
        
        <div className="text-emerald-800/50 text-xs">
          Interactive WebGL Experience
        </div>
      </div>
    </div>
  );
};