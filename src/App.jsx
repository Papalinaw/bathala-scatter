import React, { useState, useEffect, useRef } from 'react';
import { Settings, Users, Play, Trophy, X, Home, History } from 'lucide-react';

const ROWS = 5;
const COLS = 6;
const TOTAL_CELLS = ROWS * COLS; // 30

// Default participants
const DEFAULT_NAMES = [];

// --- DETAILED AZTEC SVG ICONS (Para sa ukit sa bato) ---

const WarriorScatterIcon = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1 opacity-90 drop-shadow-2xl">
    <path d="M20 30 L80 30 L85 70 L50 90 L15 70 Z" fill="#fbbf24" stroke="#451a03" strokeWidth="2" />
    <path d="M30 40 H70 M30 50 H70 M45 40 V50 M55 40 V50" stroke="#451a03" strokeWidth="3" fill="none" />
    <path d="M40 70 Q50 80 60 70" stroke="#451a03" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M25 25 L10 10 M50 20 V5 M75 25 L90 10" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const AztecBirdIcon = () => (
  <svg viewBox="0 0 100 100" className="w-4/5 h-4/5 opacity-20">
    <path d="M30 50 Q40 20 70 30 Q90 40 70 60 Q50 80 30 50 Z" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
    <circle cx="65" cy="40" r="5" fill="currentColor" />
  </svg>
);

const AztecFaceIcon = () => (
  <svg viewBox="0 0 100 100" className="w-4/5 h-4/5 opacity-20">
    <rect x="25" y="25" width="50" height="50" rx="5" fill="none" stroke="currentColor" strokeWidth="10" />
    <path d="M35 45 H65 M45 60 H55" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
  </svg>
);

export default function BathalaNamePicker() {
  const [participants, setParticipants] = useState(DEFAULT_NAMES);
  const [winnersHistory, setWinnersHistory] = useState([]);
  
  const [inputText, setInputText] = useState(DEFAULT_NAMES.join('\n'));
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const [grid, setGrid] = useState([]);
  const [isSpinning, setIsSpinning] = useState(false);
  
  const [winnerName, setWinnerName] = useState('');
  const [winnerCount, setWinnerCount] = useState(0);
  const [marqueeText, setMarqueeText] = useState('Enter names and spin to pick a winner!');

  // Audio Logic
  const audioContextRef = useRef(null);

  // Initialize Audio Context on first interaction
  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  // Function to create a "Stone Grinding" noise procedurally
  const playGrindSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const bufferSize = ctx.sampleRate * 0.1; 
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noise.start();
  };

  // Sound for the final reveal
  const playWinSound = () => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  // Initial grid render
  useEffect(() => {
    setGrid(generateRandomGrid(participants));
  }, []);

  const getColorFromName = (name) => {
    const colors = [
      { bg: 'bg-[#436341]', text: 'text-[#9ed19b]', border: 'border-[#2d422c]', icon: 'face' },
      { bg: 'bg-[#5c4a7e]', text: 'text-[#d1bdf5]', border: 'border-[#3f3257]', icon: 'bird' },
      { bg: 'bg-[#4a5e7e]', text: 'text-[#bcd5f5]', border: 'border-[#324057]', icon: 'face' },
      { bg: 'bg-[#7e4a4a]', text: 'text-[#f5bcbc]', border: 'border-[#573232]', icon: 'bird' },
      { bg: 'bg-[#6b6b6b]', text: 'text-[#e0e0e0]', border: 'border-[#4a4a4a]', icon: 'face' },
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const generateRandomGrid = (namesList) => {
    const currentNames = namesList.length > 0 ? namesList : ['Empty'];
    return Array(ROWS).fill(null).map(() => 
      Array(COLS).fill(null).map(() => {
        const randomName = currentNames[Math.floor(Math.random() * currentNames.length)];
        return { 
          id: Math.random().toString(36).substring(7), 
          name: randomName,
          style: getColorFromName(randomName)
        };
      })
    );
  };

  const generateWinningGrid = (activeParticipants) => {
    if (activeParticipants.length === 0) return { finalGrid: generateRandomGrid([]), winner: '', count: 0 };

    const winnerIdx = Math.floor(Math.random() * activeParticipants.length);
    const chosenWinner = activeParticipants[winnerIdx];

    let winCount = Math.floor(Math.random() * 6) + 12; 
    
    if (activeParticipants.length === 2) winCount = 16; 
    if (activeParticipants.length === 1) winCount = TOTAL_CELLS; 

    let flatCells = Array(winCount).fill(chosenWinner);

    let others = activeParticipants.filter(p => p !== chosenWinner);
    let otherCounts = {};
    others.forEach(o => otherCounts[o] = 0);

    let remainingSlots = TOTAL_CELLS - winCount;
    
    while (remainingSlots > 0 && others.length > 0) {
      const randIdx = Math.floor(Math.random() * others.length);
      const randomOther = others[randIdx];
      
      flatCells.push(randomOther);
      otherCounts[randomOther]++;
      
      if (otherCounts[randomOther] >= winCount - 1) {
        others = others.filter(x => x !== randomOther);
      }
      remainingSlots--;
    }

    while (remainingSlots > 0) {
      flatCells.push(chosenWinner);
      remainingSlots--;
    }

    flatCells.sort(() => Math.random() - 0.5);

    const finalGrid = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        const name = flatCells[r * COLS + c];
        row.push({
          id: Math.random().toString(36).substring(7),
          name: name,
          style: getColorFromName(name)
        });
      }
      finalGrid.push(row);
    }

    const finalWinCount = flatCells.filter(n => n === chosenWinner).length;

    return { finalGrid, winner: chosenWinner, count: finalWinCount };
  };

  const handleSpin = () => {
    if (isSpinning || participants.length === 0) {
      if (participants.length === 0) alert("No more participants! Please add more to the list.");
      return;
    }
    
    initAudio(); 
    setIsSpinning(true);
    setWinnerName('');
    setWinnerCount(0);
    setMarqueeText('SYSTEM IS PICKING...');

    const { finalGrid, winner, count } = generateWinningGrid(participants);

    let spins = 0;
    const interval = setInterval(() => {
      setGrid(generateRandomGrid(participants));
      playGrindSound(); 
      spins++;
      
      if (spins > 16) {
        clearInterval(interval);
        
        setGrid(finalGrid);
        setWinnerName(winner);
        setWinnerCount(count);
        playWinSound(); 
        
        setParticipants(prev => prev.filter(p => p !== winner));
        setWinnersHistory(prev => [...prev, { name: winner, count: count }]);
        
        setMarqueeText(`✨ ${winner.toUpperCase()} WON! They have been removed from the pool. ✨`);
        setIsSpinning(false);
      }
    }, 120);
  };

  const saveNames = () => {
    const newNames = inputText.split('\n').map(n => n.trim()).filter(n => n !== '');
    if (newNames.length > 0) {
      const uniqueNames = [...new Set(newNames)];
      setParticipants(uniqueNames);
      setGrid(generateRandomGrid(uniqueNames));
      setWinnerName('');
      setWinnerCount(0);
      setWinnersHistory([]); 
      setMarqueeText(`${uniqueNames.length} participants joined. Good luck!`);
    } else {
      alert("Please enter at least one name!");
      return;
    }
    setShowSettings(false);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-black font-sans select-none overflow-hidden relative">
      
      {/* Background gradients */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#1a2e26] via-[#2d2f1a] to-[#3a2617]"></div>
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-yellow-400/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Main App Layout */}
      <div className="relative z-10 w-full h-[100dvh] flex flex-col md:flex-row overflow-hidden">
        
        {/* --- LEFT SIDE: GAME AREA --- */}
        <div className="flex-1 flex flex-col justify-between py-2 md:py-6 h-full min-w-0 relative">
          
          <button className="absolute top-2 left-4 md:top-4 md:left-6 w-9 h-9 md:w-12 md:h-12 rounded-full bg-gradient-to-b from-red-500 to-red-800 border-2 border-yellow-500 flex items-center justify-center shadow-lg hover:scale-105 transition-transform z-30">
            <Home className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </button>

          {/* Header Section */}
          <div className="w-full pt-2 md:pt-0 flex flex-col items-center shrink-0">
            <h1 
              className="text-5xl sm:text-6xl md:text-8xl font-black tracking-widest text-center"
              style={{
                background: 'linear-gradient(to bottom, #FFD700 0%, #FF8C00 50%, #FF4500 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(3px 5px 0px rgba(0,0,0,0.8))'
              }}
            >
              BATHALA
            </h1>
            <p className="text-yellow-200 text-xs md:text-base tracking-[0.3em] font-bold uppercase drop-shadow-md -mt-1 md:-mt-2">
              Raffle Picker
            </p>

            {/* Winner Display Area */}
            <div className="mt-2 flex flex-col items-center justify-center min-h-[80px] md:min-h-[130px] w-full px-4">
               {winnerName ? (
                 <>
                   <div className="flex items-center justify-center gap-2 mb-1 animate-bounce">
                      <Trophy className="text-yellow-400 w-6 h-6 md:w-8 md:h-8 drop-shadow-md" />
                      <span className="text-yellow-400 font-black text-xl md:text-3xl tracking-wider drop-shadow-[0_2px_2px_#000]" style={{WebkitTextStroke: '1px #8B4513'}}>
                        THE WINNER:
                      </span>
                   </div>
                   <span className="text-white font-black text-3xl md:text-6xl drop-shadow-[0_4px_4px_#000] uppercase text-center px-4 leading-tight">
                     {winnerName}
                   </span>
                   <span className="text-yellow-300 text-xs md:text-base font-bold drop-shadow-md mt-1">
                     ({winnerCount} Matches)
                   </span>
                 </>
               ) : (
                 <span className="text-yellow-400/70 font-black text-lg md:text-3xl tracking-wider drop-shadow-[0_2px_2px_#000]">
                   {participants.length > 0 ? 'READY TO SPIN' : 'LIST IS EMPTY'}
                 </span>
               )}
            </div>
          </div>

          {/* Marquee Text */}
          <div className="w-full h-8 md:h-12 flex items-center shrink-0 my-2 relative bg-gradient-to-r from-transparent via-black/80 to-transparent">
             <div className="w-full h-full flex items-center overflow-hidden">
               <div className="flex whitespace-nowrap animate-[scroll_20s_linear_infinite] items-center gap-12">
                 {[1, 2].map(i => (
                   <div key={i} className="flex items-center gap-12 text-white text-xs md:text-base">
                     <span className="flex items-center gap-2 font-bold text-yellow-300">📢 {marqueeText}</span>
                     <span className="flex items-center gap-2 font-semibold">✨ {participants.length} remaining ✨</span>
                     <span className="flex items-center gap-2 font-bold text-yellow-300">📢 {marqueeText}</span>
                   </div>
                 ))}
               </div>
             </div>
          </div>

          {/* GRID AREA: AUTHENTIC STONE BLOCK RENDERING */}
          <div className="w-[98%] md:w-[94%] max-w-7xl mx-auto flex-1 flex flex-col justify-center min-h-0 md:px-4">
            <div className="bg-[#2d1e12] p-2 md:p-5 rounded-xl border-[4px] md:border-[10px] border-[#5c3d2e] shadow-[0_30px_60px_rgba(0,0,0,1)] w-full flex-1 max-h-[58vh] md:max-h-[68vh] flex flex-col relative overflow-hidden">
               <div className="w-full h-full flex-1 grid grid-cols-6 gap-1 md:gap-4 relative z-10">
                 {grid.map((row, rIdx) => row.map((cell, cIdx) => {
                   const isWinningCell = winnerName && cell.name === winnerName;
                   const style = isWinningCell ? { bg: 'bg-gradient-to-b from-red-600 to-red-900', border: 'border-yellow-500 ring-2 ring-yellow-400', text: 'text-yellow-100' } : cell.style;
                   
                   return (
                     <div key={`${rIdx}-${cIdx}`} className={`relative w-full h-full flex items-center justify-center p-[1px] md:p-1.5 ${isSpinning ? 'animate-[bounce_0.2s_infinite]' : ''} ${isWinningCell ? 'z-10' : 'z-0'}`}>
                       <div className={`
                         w-full h-full rounded-md md:rounded-xl flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300
                         ${style.bg} border-[3px] md:border-[5px] ${style.border}
                         shadow-[inset_-6px_-6px_10px_rgba(0,0,0,0.5),inset_6px_6px_10px_rgba(255,255,255,0.1),0_8px_15px_rgba(0,0,0,0.7)]
                         ${isWinningCell ? 'scale-[1.12] z-20 animate-pulse ring-4 ring-yellow-400/50' : ''}
                       `}>
                         
                         {/* Aztec Graphics background layer */}
                         <div className={`absolute inset-0 flex items-center justify-center pointer-events-none ${style.text}`}>
                           {isWinningCell ? <WarriorScatterIcon /> : (
                             <>
                               {style.icon === 'bird' && <AztecBirdIcon />}
                               {style.icon === 'face' && <AztecFaceIcon />}
                             </>
                           )}
                         </div>

                         {/* Name overlay */}
                         <span className={`
                           relative z-10 font-black text-center leading-none px-1 uppercase tracking-tighter drop-shadow-[0_2px_2px_rgba(0,0,0,1)]
                           ${isWinningCell ? 'text-white text-[10px] md:text-2xl' : `text-[8px] md:text-lg ${style.text}`}
                         `}>
                           {cell.name.substring(0, 8)}
                         </span>

                         {/* Scatter footer */}
                         {isWinningCell && (
                           <div className="absolute bottom-0 w-full bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700 py-0.5 text-center border-t-2 border-yellow-200 shadow-lg">
                             <span className="text-black font-black text-[7px] md:text-[12px] tracking-widest uppercase italic">SCATTER</span>
                           </div>
                         )}

                         {/* Chiseled edges highlights */}
                         <div className="absolute top-0 left-0 w-full h-[2px] md:h-[4px] bg-white/20 pointer-events-none"></div>
                         <div className="absolute bottom-0 right-0 w-[2px] md:w-[4px] h-full bg-black/40 pointer-events-none"></div>
                       </div>
                     </div>
                   );
                 }))}
               </div>
            </div>
            
            <div className="mt-4 mx-auto w-[85%] md:w-[50%] bg-[#3E2110] border-2 border-yellow-600 p-[2px] rounded-lg shadow-lg">
               <div className="bg-gradient-to-r from-[#2A1308] via-[#4A2411] to-[#2A1308] px-2 py-1.5 md:py-3 rounded-md flex items-center justify-center gap-2">
                  <Users className="text-yellow-400 w-4 h-4 md:w-6 md:h-6 drop-shadow-md" />
                  <span className="text-yellow-300 font-bold text-sm md:text-xl drop-shadow-[0_1px_1px_#000]">
                    {participants.length} Active Participants
                  </span>
               </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: CONTROLS AREA --- */}
        <div className="w-full md:w-[220px] lg:w-[280px] shrink-0 pb-6 pt-4 md:py-0 md:pr-4 lg:pr-12 relative flex flex-col justify-end md:justify-center z-30">
           
           <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent pointer-events-none z-0 md:hidden"></div>
           <div className="hidden md:block absolute right-0 top-0 w-full h-full bg-gradient-to-l from-black/80 via-black/40 to-transparent pointer-events-none z-0"></div>

           <div className="relative z-10 w-full max-w-2xl mx-auto md:mx-0 flex flex-row md:flex-col justify-between md:justify-center items-end md:items-center px-6 md:px-0 gap-0 md:gap-14 mb-2 md:mb-0">
              
              <div className="flex flex-col items-center">
                 <button 
                   onClick={() => setShowSettings(true)}
                   className="w-[50px] h-[50px] md:w-[80px] md:h-[80px] rounded-full bg-gradient-to-b from-[#ff6b6b] to-[#c92a2a] border-2 md:border-[5px] border-[#ff9e9e] flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.5)] active:translate-y-1 hover:brightness-110 transition-all"
                 >
                    <Settings className="w-6 h-6 md:w-10 md:h-10 text-white" />
                 </button>
                 <span className="text-white font-extrabold text-[10px] md:text-sm mt-2 drop-shadow-[0_1px_1px_#000] bg-black/60 px-4 py-1.5 rounded-full border border-white/10">List</span>
              </div>

              <div className="relative flex items-center justify-center w-[130px] h-[130px] md:w-[200px] md:h-[200px] -mb-4 md:mb-0 md:my-4">
                 <div className="absolute w-[130px] h-[130px] md:w-[200px] md:h-[200px] rounded-full bg-gradient-to-b from-yellow-300 via-orange-400 to-yellow-600 shadow-[0_15px_35px_rgba(0,0,0,0.8)] flex items-center justify-center">
                    <div className="w-[110px] h-[110px] md:w-[170px] md:h-[170px] rounded-full bg-gradient-to-b from-[#8b3a00] to-[#4a1c00] flex items-center justify-center shadow-[inset_0_5px_15px_rgba(0,0,0,0.9)] border border-orange-900">
                       <button 
                         onClick={handleSpin}
                         disabled={isSpinning || participants.length === 0}
                         className={`w-[90px] h-[90px] md:w-[150px] md:h-[150px] rounded-full bg-gradient-to-br from-[#ff922b] via-[#f76707] to-[#d9480f] flex flex-col items-center justify-center border-[3px] md:border-[6px] border-[#ffd8a8] shadow-[inset_0_0_20px_rgba(255,255,255,0.4)] transition-transform ${isSpinning || participants.length === 0 ? 'scale-95 brightness-50 grayscale-[0.5]' : 'hover:scale-105 active:scale-90 cursor-pointer'}`}
                       >
                          <Play className={`w-10 h-10 md:w-18 md:h-18 text-white drop-shadow-md fill-current ${isSpinning ? 'animate-spin' : ''} ml-1 md:ml-3`} />
                          <span className="text-white font-black text-xs md:text-xl drop-shadow-md tracking-widest mt-1 md:mt-2">SPIN</span>
                       </button>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col items-center">
                 <button 
                   onClick={() => setShowHistory(true)}
                   className="w-[50px] h-[50px] md:w-[80px] md:h-[80px] rounded-full bg-gradient-to-b from-[#4dabf7] to-[#1864ab] border-2 md:border-[5px] border-[#a5d8ff] flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.5)] active:translate-y-1 hover:brightness-110 transition-all"
                 >
                    <History className="w-6 h-6 md:w-10 md:h-10 text-white" />
                 </button>
                 <span className="text-white font-extrabold text-[10px] md:text-sm mt-2 drop-shadow-[0_1px_1px_#000] bg-black/60 px-4 py-1.5 rounded-full border border-white/10">History</span>
              </div>
           </div>
        </div>

        {/* MODALS (Settings, History) */}
        {showSettings && (
          <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 border-2 md:border-4 border-yellow-500 w-full max-w-md md:max-w-xl rounded-xl md:rounded-3xl p-5 md:p-8 shadow-[0_0_50px_rgba(251,191,36,0.4)] flex flex-col">
              <div className="flex justify-between items-center mb-4 border-b border-gray-600 pb-3">
                <h2 className="text-yellow-400 font-black text-xl md:text-3xl flex items-center gap-2">
                  <Users className="w-6 h-6 md:w-8 md:h-8" /> Participants
                </h2>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white bg-gray-700 rounded-full p-2 hover:scale-110 transition-transform">
                  <X className="w-5 h-5 md:w-6 md:h-6" />
                </button>
              </div>
              <textarea 
                className="w-full h-48 md:h-72 bg-gray-950 text-white border-2 border-gray-600 rounded-lg p-3 md:p-5 text-sm md:text-lg focus:outline-none focus:border-yellow-400 font-mono resize-none custom-scrollbar"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              ></textarea>
              <div className="mt-4 md:mt-6 flex gap-2">
                <button onClick={saveNames} className="flex-1 bg-gradient-to-r from-green-500 to-green-700 text-white font-bold py-3 md:py-4 md:text-xl rounded-lg shadow-lg hover:brightness-110 active:scale-95 transition-transform">SAVE & RESET</button>
              </div>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 border-2 md:border-4 border-[#4dabf7] w-full max-w-md md:max-w-xl rounded-xl md:rounded-3xl p-5 md:p-8 shadow-[0_0_50px_rgba(77,171,247,0.4)] flex flex-col max-h-[80vh] md:max-h-[85vh]">
              <div className="flex justify-between items-center mb-4 border-b border-gray-600 pb-3 shrink-0">
                <h2 className="text-[#4dabf7] font-black text-xl md:text-3xl flex items-center gap-2">
                  <Trophy className="w-6 h-6 md:w-8 md:h-8" /> Winners History
                </h2>
                <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-white bg-gray-700 rounded-full p-2 hover:scale-110 transition-transform">
                  <X className="w-5 h-5 md:w-6 md:h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {winnersHistory.length === 0 ? <p className="text-gray-400 text-center py-8 md:py-16 italic md:text-lg">No winners yet.</p> : 
                  winnersHistory.map((winner, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-950 border border-gray-700 p-3 md:p-5 rounded-lg md:rounded-2xl shadow-inner">
                      <div className="flex items-center gap-3"><span className="w-7 h-7 md:w-10 md:h-10 rounded-full bg-gray-800 text-gray-400 flex items-center justify-center text-xs md:text-base font-bold border border-gray-600">{index + 1}</span><span className="text-white font-bold md:text-2xl uppercase">{winner.name}</span></div>
                      <span className="text-yellow-400 text-xs md:text-base font-bold bg-yellow-900/30 px-3 py-1.5 md:px-4 md:py-2 rounded-md border border-yellow-700/50">{winner.count} blocks</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        <style dangerouslySetInnerHTML={{__html: `
          @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
          .custom-scrollbar::-webkit-scrollbar { width: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
        `}} />
      </div>
    </div>
  );
}