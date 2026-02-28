"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Calendar, ChevronLeft, ChevronRight, ChevronsRight, School, Utensils, AlertCircle, Loader2, CloudSun, Wind, Droplets, Sun, Sparkles, RefreshCw, ChefHat, Settings, AlertTriangle, ShieldAlert, FileSpreadsheet, Upload, Download, Users, ChevronDown, ChevronUp, Check, Plus, X, Milk, CloudRain, Footprints, Dices, Trophy, RotateCcw, ArrowDown, Play, Pause, Volume2, VolumeX, Activity, BrainCircuit, PenTool, Star, MessageSquarePlus, Trash2, Crown, Medal, Youtube, MonitorPlay, List, Clock, Presentation } from 'lucide-react';

// --- API 유틸리티 및 상수 ---
const NEIS_BASE_URL = "https://open.neis.go.kr/hub";
const API_KEY = "b337fff3f7a344579f45e8a21409f58f"; 

const ALLERGY_INFO = {
  1: "난류", 2: "우유", 3: "메밀", 4: "땅콩", 5: "대두",
  6: "밀", 7: "고등어", 8: "게", 9: "새우", 10: "돼지고기",
  11: "복숭아", 12: "토마토", 13: "아황산염", 14: "호두", 15: "닭고기",
  16: "쇠고기", 17: "오징어", 18: "조개류", 19: "잣"
};

const getFormatDate = (date:any) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}${month}${day}`;
};

const parseMenuData = (menuStr) => {
  if (!menuStr) return [{ text: "급식 정보가 없습니다.", codes: [] }];
  const lines = menuStr.replace(/<br\/>/g, "\n").split("\n");
  return lines.map(line => {
    const match = line.match(/\(([\d\.]+)\)/);
    let codes = [];
    if (match) {
      codes = match[1].split('.').map(Number);
    }
    const text = line.replace(/\([0-9\.]+\)/g, "").replace(/\s+/g, " ").trim();
    return { text, codes, original: line };
  }).filter(item => item.text !== ""); 
};

// 월드컵용 메뉴 이름 정제 함수
const cleanMenuNameForWorldCup = (name) => {
  return name
    .replace(/\([^)]*\)/g, '') // 괄호 안 내용 삭제
    .replace(/친환경/g, '')
    .replace(/무항생제/g, '')
    .trim();
};

// --- Weather Functions ---
const getWeatherStatus = (code) => {
  if (code === 0) return { label: '맑음', icon: <Sun className="text-orange-400 drop-shadow-md" size={48} /> };
  if (code >= 1 && code <= 3) return { label: '구름 많음', icon: <CloudSun className="text-gray-500 drop-shadow-md" size={48} /> };
  if (code >= 45 && code <= 48) return { label: '안개', icon: <Wind className="text-gray-300 drop-shadow-md" size={48} /> };
  if (code >= 51 && code <= 67) return { label: '비', icon: <Droplets className="text-blue-400 drop-shadow-md" size={48} /> };
  if (code >= 71 && code <= 77) return { label: '눈', icon: <Droplets className="text-sky-200 drop-shadow-md" size={48} /> };
  if (code >= 80 && code <= 82) return { label: '소나기', icon: <Droplets className="text-blue-500 drop-shadow-md" size={48} /> };
  if (code >= 95) return { label: '뇌우', icon: <Wind className="text-purple-500 drop-shadow-md" size={48} /> };
  return { label: '알 수 없음', icon: <Sun className="text-gray-400" size={48} /> };
};

const getDustStatus = (pm10) => {
  if (pm10 <= 30) return { label: '좋음', color: 'text-blue-500', bg: 'bg-blue-50/80' };
  if (pm10 <= 80) return { label: '보통', color: 'text-green-500', bg: 'bg-green-50/80' };
  if (pm10 <= 150) return { label: '나쁨', color: 'text-orange-500', bg: 'bg-orange-50/80' };
  return { label: '매우 나쁨', color: 'text-red-600', bg: 'bg-red-50/80' };
};

const getUltraDustStatus = (pm25) => {
  if (pm25 <= 15) return { label: '좋음', color: 'text-blue-500', bg: 'bg-blue-50/80' };
  if (pm25 <= 35) return { label: '보통', color: 'text-green-500', bg: 'bg-green-50/80' };
  if (pm25 <= 75) return { label: '나쁨', color: 'text-orange-500', bg: 'bg-orange-50/80' };
  return { label: '매우 나쁨', color: 'text-red-600', bg: 'bg-red-50/80' };
};

// --- Custom CSS for Animations ---
const customStyles = `
  @keyframes drawLine {
    to { stroke-dashoffset: 0; }
  }
  @keyframes float {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
    100% { transform: translateY(0px); }
  }
  @keyframes equalizer {
    0% { height: 30%; }
    50% { height: 100%; }
    100% { height: 30%; }
  }
  .bento-card {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.6);
    border-radius: 1.5rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  }
  .bento-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  }
  .animate-draw {
    animation: drawLine 2s linear forwards;
  }
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  .animate-eq-1 { animation: equalizer 0.6s ease-in-out infinite; }
  .animate-eq-2 { animation: equalizer 0.8s ease-in-out infinite; }
  .animate-eq-3 { animation: equalizer 0.7s ease-in-out infinite; }
  
  .custom-scrollbar::-webkit-scrollbar {
    width: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgba(0,0,0,0.1);
    border-radius: 4px;
  }
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`;

// --- 3D Particle Component (Food Version) ---
function Particles3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    const particleCount = 40;
    const foodEmojis = ['🍔', '🍕', '🥗', '🍙', '🍜', '🍣', '🍰', '🍩', '🍎', '🍇', '🍗', '🍟', '🌭', '🥪', '🌮', '🍦', '🍓', '🥕', '🥦', '🌽'];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
      constructor() {
        this.x = (Math.random() - 0.5) * canvas.width * 2;
        this.y = (Math.random() - 0.5) * canvas.height * 2;
        this.z = Math.random() * canvas.width;
        this.emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
        this.radius = Math.random() * 2 + 1;
      }
      update() {
        this.z -= 1.0; 
        if (this.z <= 0) {
          this.z = canvas.width;
          this.x = (Math.random() - 0.5) * canvas.width * 2;
          this.y = (Math.random() - 0.5) * canvas.height * 2;
          this.emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)]; 
        }
      }
      draw() {
        const fov = 300;
        const scale = fov / (fov + this.z);
        const x2d = canvas.width / 2 + this.x * scale;
        const y2d = canvas.height / 2 + this.y * scale;
        
        const size = Math.max(10, 40 * scale); 

        if (size > 0) {
          ctx.font = `${size}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.globalAlpha = Math.min(1, Math.max(0.1, scale)); 
          ctx.fillText(this.emoji, x2d, y2d);
          ctx.globalAlpha = 1.0;
        }
      }
    }

    for (let i = 0; i < particleCount; i++) particles.push(new Particle());

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-0" />;
}

// --- Helper Components ---
const BentoCard = ({ children, className = "", onClick }) => (
  <div onClick={onClick} className={`bento-card overflow-hidden ${className}`}>
    {children}
  </div>
);

const STUDENT_DINNER_OPTIONS = [
  { name: "닭가슴살 샐러드", desc: "가볍고 든든하게", icon: "🥗" },
  { name: "소고기 미역국", desc: "성장기 필수 식단", icon: "🍲" },
  { name: "두부 김치", desc: "단백질의 조화", icon: "🥘" },
  { name: "연어 스테이크", desc: "두뇌 회전 최고", icon: "🐟" },
  { name: "불고기 덮밥", desc: "단짠단짠의 정석", icon: "🍚" },
  { name: "오리 훈제", desc: "건강한 기름", icon: "🌮" },
];
const TEACHER_DINNER_OPTIONS = [
  { name: "매콤 해물찜", desc: "스트레스 타파", icon: "🐙" },
  { name: "삼겹살", desc: "목에 기름칠", icon: "🥩" },
  { name: "곱창 전골", desc: "소주 한 잔", icon: "🍲" },
];

// --- 시작 화면 컴포넌트 ---
function StartScreen({ onStart }) {
  return (
    <div className="absolute inset-0 z-50 overflow-y-auto bg-transparent backdrop-blur-none animate-in fade-in duration-500 custom-scrollbar">
      <div className="flex flex-col items-center justify-center min-h-full py-6 px-4">
        <div className="animate-float mb-4 shrink-0">
          <div className="bg-gradient-to-tr from-emerald-400 to-teal-500 p-4 rounded-3xl shadow-xl shadow-emerald-200 transform rotate-3">
            <Utensils className="w-12 h-12 text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl font-black text-gray-800 mb-1 tracking-tight drop-shadow-sm shrink-0">아이's 급식</h1>
        <p className="text-gray-600 mb-5 text-sm font-bold drop-shadow-sm shrink-0">식단, 알러지, 영양 정보까지 한눈에 확인하세요!</p>
        
        {/* 기능 설명 (콤팩트 레이아웃 적용) */}
        <div className="bg-white/70 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/40 mb-6 max-w-[320px] w-full shrink-0">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 border-b border-gray-200 pb-2 text-sm">
            <List size={16} className="text-emerald-500"/> 주요 기능
          </h3>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <Utensils size={18} className="text-orange-500 mb-0.5"/>
               <span className="text-xs font-bold text-gray-700">오늘의 식단</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">매일매일 달라지는 맛있는 급식 메뉴 확인!</span>
            </div>
            <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <Settings size={18} className="text-gray-500 mb-0.5"/>
               <span className="text-xs font-bold text-gray-700">맞춤 필터</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">내 알러지 정보를 등록해 안전하게 식사해요</span>
            </div>
            <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <div className="relative"><Users size={18} className="text-red-500 mb-0.5"/><Star size={8} className="absolute -top-1 -right-1 text-yellow-400 fill-yellow-400"/></div>
               <span className="text-xs font-bold text-gray-700">우리반 케어</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">선생님이 반 아이들 알러지를 모두 체크 가능</span>
            </div>
            <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <CloudSun size={18} className="text-sky-500 mb-0.5"/>
               <span className="text-xs font-bold text-gray-700">야외 활동</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">미세먼지와 날씨 보고 운동장 놀이 결정해요</span>
            </div>
             <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <Dices size={18} className="text-indigo-500 mb-0.5"/>
               <span className="text-xs font-bold text-gray-700">순서 정하기</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">사다리타기와 룰렛으로 공정하게 순서 정하기</span>
            </div>
             <div className="flex flex-col items-center text-center p-1.5 bg-white/60 rounded-xl">
               <Milk size={18} className="text-pink-500 mb-0.5"/>
               <span className="text-xs font-bold text-gray-700">우유 체크</span>
               <span className="text-[9px] text-gray-500 break-keep leading-tight mt-0.5">매일 마시는 우유, 남은 개수까지 꼼꼼 체크</span>
            </div>
          </div>
        </div>

        <button 
          onClick={onStart}
          className="group relative px-8 py-3.5 bg-gray-800/80 rounded-2xl overflow-hidden shadow-xl transition-all hover:scale-105 active:scale-95 border border-white/20 backdrop-blur-md shrink-0 mb-4"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <span className="relative text-white font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap leading-none">
            시작하기 <ChevronsRight className="w-5 h-5 animate-pulse" />
          </span>
        </button>
        
        <div className="text-gray-400 text-[10px] font-bold shrink-0">
          Made by 뭉슈쌤
        </div>
      </div>
    </div>
  );
}

// --- 음소거 버튼 컴포넌트 ---
function MuteButton({ isMuted, toggleMute }) {
  return (
    <button 
      onClick={toggleMute}
      className={`pl-3 pr-2 py-1.5 rounded-full shadow-sm hover:scale-105 transition-all flex items-center gap-2 ${isMuted ? 'bg-gray-100 text-gray-400 border border-gray-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}
    >
      <span className="text-[10px] font-bold tabular-nums leading-none pt-0.5 w-12 text-center">
        {isMuted ? "BGM OFF" : "BGM ON"}
      </span>
      {isMuted ? (
        <VolumeX size={16} />
      ) : (
        <div className="flex items-end gap-0.5 h-3">
          <div className="w-1 bg-emerald-500 rounded-full animate-eq-1"></div>
          <div className="w-1 bg-emerald-500 rounded-full animate-eq-2"></div>
          <div className="w-1 bg-emerald-500 rounded-full animate-eq-3"></div>
        </div>
      )}
    </button>
  );
}

// --- 칠판(알림장) 탭 컴포넌트 ---
function BoardTab({ data, onSave }) {
  const [text, setText] = useState(data.text || "");
  const [fontSize, setFontSize] = useState(data.fontSize || "text-base");
  const [color, setColor] = useState(data.color || "text-white");
  const [isSaved, setIsSaved] = useState(false);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setText(data.text || "");
    setFontSize(data.fontSize || "text-base");
    setColor(data.color || "text-white");
  }, [data]);

  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const addTime = (seconds) => setTimeLeft(prev => prev + seconds);
  const resetTime = () => { setTimeLeft(0); setIsRunning(false); };

  const handleSave = () => {
    onSave({ text, fontSize, color });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-4 pb-4 animate-in slide-in-from-right-4 duration-500 h-full flex flex-col">
      <div className="w-full flex-1 bg-[#2F5233] border-8 border-[#8B4513] rounded-xl shadow-2xl p-6 flex flex-col relative overflow-hidden min-h-[400px]">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{backgroundImage: 'url("https://www.transparenttextures.com/patterns/black-felt.png")'}}></div>
        <div className="flex justify-between items-center mb-4 z-10 border-b border-white/20 pb-2">
          <h3 className="text-white font-bold text-xl flex items-center gap-2"><Clock /> 타이머 노트</h3>
        </div>
        
        {/* Timer Section */}
        <div className="flex flex-col items-center justify-center bg-black/30 rounded-xl p-4 mb-4 z-10 border border-white/10">
          <div className="text-5xl font-mono text-white mb-3 font-black tracking-widest drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
            {formatTime(timeLeft)}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
             <button onClick={() => addTime(10)} className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded transition-colors">+10초</button>
             <button onClick={() => addTime(60)} className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded transition-colors">+1분</button>
             <button onClick={() => addTime(300)} className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded transition-colors">+5분</button>
             <div className="w-px h-6 bg-white/20 mx-1"></div>
             <button onClick={() => setIsRunning(!isRunning)} className={`text-xs px-4 py-1.5 rounded font-bold shadow-md transition-transform active:scale-95 ${isRunning ? 'bg-red-500 hover:bg-red-400 text-white' : 'bg-emerald-500 hover:bg-emerald-400 text-white'}`}>
               {isRunning ? '일시정지' : '시작'}
             </button>
             <button onClick={resetTime} className="text-xs bg-gray-600 hover:bg-gray-500 text-white px-3 py-1.5 rounded transition-colors">리셋</button>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setIsSaved(false); }}
          placeholder="여기에 알림 내용이나 미션을 적어주세요..."
          className={`w-full flex-1 bg-transparent resize-none focus:outline-none placeholder-white/30 z-10 font-mono leading-relaxed ${fontSize} ${color}`}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 z-10 pt-4 border-t border-white/20">
           <div className="flex gap-2">
             <div className="flex bg-black/20 rounded-lg p-1">
               <button onClick={() => setFontSize("text-sm")} className={`px-2 py-1 rounded text-xs text-white ${fontSize === "text-sm" ? "bg-white/20" : ""}`}>작게</button>
               <button onClick={() => setFontSize("text-base")} className={`px-2 py-1 rounded text-xs text-white ${fontSize === "text-base" ? "bg-white/20" : ""}`}>보통</button>
               <button onClick={() => setFontSize("text-xl")} className={`px-2 py-1 rounded text-xs text-white ${fontSize === "text-xl" ? "bg-white/20" : ""}`}>크게</button>
               <button onClick={() => setFontSize("text-3xl")} className={`px-2 py-1 rounded text-xs text-white ${fontSize === "text-3xl" ? "bg-white/20" : ""}`}>왕크게</button>
             </div>
           </div>
           <div className="flex gap-2">
             <button onClick={() => setColor("text-white")} className={`w-6 h-6 rounded-full bg-white border-2 ${color === "text-white" ? "border-emerald-400" : "border-transparent"}`}></button>
             <button onClick={() => setColor("text-yellow-300")} className={`w-6 h-6 rounded-full bg-yellow-300 border-2 ${color === "text-yellow-300" ? "border-emerald-400" : "border-transparent"}`}></button>
             <button onClick={() => setColor("text-pink-300")} className={`w-6 h-6 rounded-full bg-pink-300 border-2 ${color === "text-pink-300" ? "border-emerald-400" : "border-transparent"}`}></button>
             <button onClick={() => setColor("text-sky-300")} className={`w-6 h-6 rounded-full bg-sky-300 border-2 ${color === "text-sky-300" ? "border-emerald-400" : "border-transparent"}`}></button>
           </div>
        </div>
        <button onClick={handleSave} className={`mt-4 font-bold py-3 rounded-lg shadow-md z-10 transition-colors ${isSaved ? 'bg-gray-500 text-white cursor-default' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}>
          {isSaved ? "저장 완료!" : "저장하기"}
        </button>
      </div>
    </div>
  );
}

// --- 공통 컴포넌트들 ---
function TabButton({ icon, label, active, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center min-w-[50px] h-14 rounded-2xl transition-all duration-300 group ${active ? 'bg-white/80 shadow-md scale-105 -translate-y-1' : 'hover:bg-white/40'}`}
    >
      <div className={`transition-all duration-300 ${active ? color : color}`}>
        {/* 비활성화 상태에서도 색상 유지, 단 약간 투명하게 */}
        {React.cloneElement(icon, { 
           className: active ? "" : "opacity-70 grayscale-[0.3]"
        })}
      </div>
      <span className={`text-[10px] font-bold mt-1 transition-colors duration-300 ${active ? 'text-gray-800' : 'text-gray-500'}`}>
        {label}
      </span>
      {active && (
        <span className={`absolute bottom-1 w-1 h-1 rounded-full ${color.replace('text-', 'bg-')}`}></span>
      )}
    </button>
  );
}

function MenuItem({ item, settings, date, customAllergies }) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const key = `fav_${date}_${item.text}`;
    setIsFavorite(!!localStorage.getItem(key));
  }, [date, item.text]);

  const toggleFavorite = (e) => {
    e.stopPropagation(); // 부모 클릭 방지
    const key = `fav_${date}_${item.text}`;
    if (isFavorite) {
      localStorage.removeItem(key);
      setIsFavorite(false);
    } else {
      localStorage.setItem(key, 'true');
      setIsFavorite(true);
    }
  };

  let status = 'none';
  // 표준 알레르기 체크
  item.codes.forEach(code => {
    if (settings[code] === 'warning') status = 'warning';
    else if (settings[code] === 'caution' && status !== 'warning') status = 'caution';
  });

  // 사용자 정의 알레르기 체크
  if (customAllergies && customAllergies.length > 0) {
    const hasCustomAllergy = customAllergies.some(keyword => item.text.includes(keyword));
    if (hasCustomAllergy) {
        status = 'warning';
    }
  }
  
  let className = "text-gray-700 transition-colors duration-300 flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-2 -ml-2 py-0.5";
  if (status === 'warning') className += " text-red-600 font-black animate-pulse";
  else if (status === 'caution') className += " text-orange-500 font-bold";
  
  return (
    <div className={className} onClick={toggleFavorite}>
      <Star size={14} className={`transition-colors ${isFavorite ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
      {item.text}
    </div>
  );
}

function SchoolSearch({ onSelect, currentSchool }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recentSchools, setRecentSchools] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentSchools');
    if (saved) setRecentSchools(JSON.parse(saved));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) searchSchool(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  const searchSchool = async (searchQuery) => {
    setLoading(true); setError(null); setResults([]);
    try {
      const url = `${NEIS_BASE_URL}/schoolInfo?Type=json&SCHUL_NM=${encodeURIComponent(searchQuery)}&KEY=${API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.schoolInfo) setResults(data.schoolInfo[1].row);
    } catch (err) { setError("학교 정보를 불러오는데 실패했습니다."); } finally { setLoading(false); }
  };

  const handleSelect = (school) => {
      const newRecent = [school, ...recentSchools.filter(s => s.SD_SCHUL_CODE !== school.SD_SCHUL_CODE)].slice(0, 5);
      setRecentSchools(newRecent);
      localStorage.setItem('recentSchools', JSON.stringify(newRecent));
      onSelect(school);
  };

  const removeRecent = (code) => {
      const newRecent = recentSchools.filter(s => s.SD_SCHUL_CODE !== code);
      setRecentSchools(newRecent);
      localStorage.setItem('recentSchools', JSON.stringify(newRecent));
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2 mt-4"><h2 className="text-2xl font-black text-gray-800 tracking-tight">학교를 찾아보세요</h2><p className="text-gray-500 text-sm">맛있는 급식이 기다리고 있어요!</p></div>
      <div className="flex gap-2 relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl blur opacity-30 group-hover:opacity-75 transition duration-500"></div>
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="예시: 서울고" className="relative flex-1 px-4 py-3 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-purple-500 shadow-sm transition-all bg-white/90 backdrop-blur-sm" />
        <button type="submit" disabled={loading} className="relative bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 rounded-xl font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed">{loading ? <Loader2 className="animate-spin" /> : "입력"}</button>
      </div>
      <div className="space-y-3">
        {query.length < 2 && recentSchools.length > 0 && (
            <div>
                <p className="text-xs font-bold text-gray-400 mb-2 ml-1">최근 찾아본 학교</p>
                {recentSchools.map(school => (
                    <div key={school.SD_SCHUL_CODE} className="relative group mb-2">
                        <button onClick={() => handleSelect(school)} className="w-full text-left p-4 rounded-xl border border-gray-100 hover:shadow-md hover:border-purple-200 bg-white/80 backdrop-blur-sm transition-all flex items-center gap-3">
                            <div className="bg-gray-100 text-gray-400 p-2 rounded-full"><Clock size={16} /></div>
                            <div><div className="font-bold text-gray-700">{school.SCHUL_NM}</div><div className="text-xs text-gray-400">{school.ORG_RDNMA}</div></div>
                        </button>
                        <button onClick={(e) => {e.stopPropagation(); removeRecent(school.SD_SCHUL_CODE);}} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-400"><X size={16}/></button>
                    </div>
                ))}
            </div>
        )}
        {results.map((school) => (
          <button key={school.SD_SCHUL_CODE} onClick={() => handleSelect(school)} className={`w-full text-left p-4 rounded-xl border transition-all hover:shadow-lg hover:-translate-y-1 flex items-start gap-3 bg-white/80 backdrop-blur-sm ${currentSchool?.SD_SCHUL_CODE === school.SD_SCHUL_CODE ? 'border-purple-500 ring-2 ring-purple-200 bg-purple-50/90' : 'border-white/40 hover:border-purple-300'}`}>
            <div className="mt-1 bg-gradient-to-br from-purple-100 to-indigo-100 text-indigo-600 p-2 rounded-full shadow-inner"><School size={20} /></div>
            <div><div className="font-bold text-gray-800">{school.SCHUL_NM}</div><div className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin size={12} />{school.ORG_RDNMA}</div><div className="text-xs text-gray-400 mt-1 font-medium">{school.LCTN_SC_NM} / {school.JU_ORG_NM}</div></div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TodayTomorrowMenu({ schoolInfo, allergySettings, customAllergies, studentData }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!schoolInfo) return;
    const fetchMenu = async () => {
      setLoading(true);
      setError(null);
      const dateStr = getFormatDate(currentDate);
      try {
        const url = `${NEIS_BASE_URL}/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${schoolInfo.ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${schoolInfo.SD_SCHUL_CODE}&MLSV_YMD=${dateStr}&KEY=${API_KEY}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data.mealServiceDietInfo) {
          setMenuData(data.mealServiceDietInfo[1].row[0]);
        } else {
          setMenuData(null);
        }
      } catch { setError("메뉴 로딩 실패"); } finally { setLoading(false); }
    };
    fetchMenu();
  }, [schoolInfo, currentDate]);

  if (!schoolInfo) return <NoSchoolSelected />;

  const handleDateChange = (days) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const getTitle = () => {
    const today = new Date();
    const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1);
    const ymd = getFormatDate(currentDate);
    
    if (ymd === getFormatDate(today)) return "오늘의 점심";
    if (ymd === getFormatDate(tomorrow)) return "내일의 점심";
    return "점심 메뉴";
  };

  const dateDisplay = currentDate.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });

  return (
    <div className="flex flex-col gap-5 pb-4 animate-in fade-in duration-700">
      <div className="bg-orange-50 text-orange-600 p-3 rounded-xl text-center text-sm font-bold border border-orange-200 shadow-sm animate-pulse">
        ⭐ 메뉴를 클릭해 좋아하는 음식에 별을 달아주세요! ⭐
      </div>
      <MenuCard 
        title={getTitle()} 
        date={dateDisplay} 
        menu={menuData} 
        loading={loading} 
        error={error} 
        isMain={true} 
        allergySettings={allergySettings} 
        customAllergies={customAllergies} 
        studentData={studentData} 
        color="orange" 
        formatYmd={getFormatDate(currentDate)}
        onPrev={() => handleDateChange(-1)}
        onNext={() => handleDateChange(1)}
      />
    </div>
  );
}

function MenuCard({ title, date, menu, loading, error, isMain, allergySettings, customAllergies, studentData, color, formatYmd, onPrev, onNext }) {
  const menuItems = menu ? parseMenuData(menu.DDISH_NM) : [];
  
  // 교사 기능: 학생 알레르기 매칭
  const [isRiskExpanded, setIsRiskExpanded] = useState(false);
  
  const getRiskStudents = (items) => {
    if (!studentData.length) return [];
    const risks = [];
    items.forEach(food => {
      const affected = studentData.map(s => {
        const causes = [];
        food.codes.forEach(c => { if(s.allergies[c]) causes.push({name: ALLERGY_INFO[c], level: s.allergies[c]}); });
        if(s.customAllergies && Array.isArray(s.customAllergies)) {
           s.customAllergies.forEach(c => { if(food.text.includes(c.name)) causes.push(c); });
        }
        if(causes.length) return { ...s, causes, riskLevel: causes.some(c => c.level === 'warning') ? 'warning' : 'caution' };
        return null;
      }).filter(Boolean);
      if(affected.length) risks.push({foodName: food.text, students: affected});
    });
    return risks;
  };
  const riskList = getRiskStudents(menuItems);

  const headerColor = color === 'orange' ? 'from-orange-400 to-red-500' : 'from-blue-400 to-indigo-500';
  const shadowColor = color === 'orange' ? 'shadow-orange-200' : 'shadow-blue-200';

  return (
    <div className={`w-full bg-white/90 backdrop-blur-md rounded-3xl shadow-xl ${shadowColor} border border-white/50 overflow-hidden flex flex-col transition-all duration-300 hover:scale-[1.01]`}>
      <div className={`bg-gradient-to-r ${headerColor} p-4 text-white flex justify-between items-center px-6 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
        <span className="font-bold flex items-center gap-2 text-lg z-10 shadow-sm">{isMain ? <Utensils size={18} /> : <Calendar size={18} />} {title}</span>
        <div className="flex items-center gap-2 z-10">
            {onPrev && <button onClick={onPrev} className="p-1 hover:bg-white/20 rounded-full transition-colors"><ChevronLeft size={20}/></button>}
            <span className="text-sm font-medium opacity-90 bg-black/10 px-3 py-1 rounded-full">{date}</span>
            {onNext && <button onClick={onNext} className="p-1 hover:bg-white/20 rounded-full transition-colors"><ChevronRight size={20}/></button>}
        </div>
      </div>
      <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
        {loading ? <div className="py-8 flex flex-col items-center gap-3 text-gray-400"><Loader2 className={`animate-spin w-8 h-8 text-${color}-500`} /><span className="text-sm font-medium">맛있는 메뉴 배달 중...</span></div> : menu ? (
          <>
            <div className="text-base leading-loose font-medium w-full text-gray-700">{menuItems.map((item, idx) => <MenuItem key={idx} item={item} settings={allergySettings} customAllergies={customAllergies} date={formatYmd} />)}</div>
            
            {studentData.length > 0 && riskList.length > 0 && (
              <div className="w-full mt-5">
                <button 
                  onClick={() => setIsRiskExpanded(!isRiskExpanded)}
                  className="w-full flex items-center justify-center gap-2 bg-red-100 text-red-600 font-bold text-sm py-2 rounded-xl border border-red-200 shadow-sm hover:bg-red-200 transition-colors"
                >
                  <AlertTriangle size={16} />
                  <span>🚨 알레르기 주의 학생 확인하기 ({riskList.length}건)</span>
                  {isRiskExpanded ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </button>
                
                {isRiskExpanded && (
                  <div className="mt-2 bg-red-50/90 border border-red-100 rounded-2xl p-4 text-left shadow-inner animate-in slide-in-from-top-2 duration-300">
                    <div className="space-y-3">
                      {riskList.map((risk, idx) => (
                        <div key={idx} className="text-sm">
                          <div className="font-bold text-red-700 mb-1 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            {risk.foodName}
                          </div>
                          <div className="pl-3 flex flex-wrap gap-1">
                            {risk.students.map((s, i) => (
                              <span key={i} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border ${s.riskLevel === 'warning' ? 'bg-red-100 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800'}`}>
                                <b>#{s.number}</b>{s.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="mt-5 pt-3 border-t border-gray-100 w-full text-xs text-gray-400 font-medium">🔥 {menu.CAL_INFO}</div>
          </>
        ) : <div className="py-8 text-gray-400 text-sm">급식 정보가 없습니다 😢</div>}
      </div>
    </div>
  );
}

function MonthlyMenu({ schoolInfo, allergySettings, customAllergies }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [menus, setMenus] = useState({});
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (!schoolInfo) return; const fetchM = async () => { setLoading(true); const ym = `${currentDate.getFullYear()}${(currentDate.getMonth()+1).toString().padStart(2,'0')}`; const last = new Date(currentDate.getFullYear(), currentDate.getMonth()+1, 0).getDate(); try { const res = await fetch(`${NEIS_BASE_URL}/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${schoolInfo.ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${schoolInfo.SD_SCHUL_CODE}&MLSV_FROM_YMD=${ym}01&MLSV_TO_YMD=${ym}${last}&KEY=${API_KEY}&pSize=100`); const data = await res.json(); if(data.mealServiceDietInfo) { const map = {}; data.mealServiceDietInfo[1].row.forEach(i => map[i.MLSV_YMD] = i); setMenus(map); } } catch {} finally { setLoading(false); } }; fetchM(); }, [schoolInfo, currentDate]);
  const changeMonth = (offset) => { const newDate = new Date(currentDate); newDate.setDate(1); newDate.setMonth(newDate.getMonth() + offset); setCurrentDate(newDate); };
  if (!schoolInfo) return <NoSchoolSelected />;
  const year = currentDate.getFullYear(); const month = currentDate.getMonth(); const daysInMonth = new Date(year, month + 1, 0).getDate();
  return (
    <div className="space-y-4 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50"><button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-full text-emerald-600 transition-colors"><ChevronLeft /></button><span className="text-xl font-black text-gray-800 tracking-tight">{year}년 <span className="text-emerald-500">{month + 1}월</span></span><button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-full text-emerald-600 transition-colors"><ChevronRight /></button></div>
      <div className="space-y-3 pb-4">{loading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-500 w-10 h-10" /></div> : Array.from({length: daysInMonth}, (_,i)=>i+1).map(day => { const dateStr = `${year}${(month + 1).toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`; const menuData = menus[dateStr]; if (!menuData && (new Date(year, month, day).getDay() === 0 || new Date(year, month, day).getDay() === 6)) return null; return ( <div key={day} className={`bg-white/80 backdrop-blur-sm p-4 rounded-2xl border transition-all duration-300 hover:shadow-md ${getFormatDate(new Date()) === dateStr ? 'border-emerald-400 ring-2 ring-emerald-200 shadow-lg' : 'border-white/60'}`}> <div className="flex items-start gap-4"> <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl font-bold shrink-0 shadow-sm ${getFormatDate(new Date()) === dateStr ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white' : 'bg-gray-100 text-gray-500'}`}><span className="text-lg">{day}</span><span className="text-[10px] font-medium">{['일','월','화','수','목','금','토'][new Date(year, month, day).getDay()]}</span></div> <div className="flex-1 min-w-0">{menuData ? <><div className="text-sm font-medium text-gray-700 leading-relaxed max-h-[100px] overflow-y-auto custom-scrollbar pr-2">{parseMenuData(menuData.DDISH_NM).map((item, i) => <MenuItem key={i} item={item} settings={allergySettings} customAllergies={customAllergies} date={dateStr} />)}</div><p className="text-[10px] text-gray-400 mt-2 text-right">{menuData.CAL_INFO}</p></> : <p className="text-gray-400 text-sm py-2">급식 없음</p>}</div> </div> </div> ); })}</div>
    </div>
  );
}

function WeatherTab({ schoolInfo }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (!schoolInfo) return; const fetchW = async () => { setLoading(true); try { const geo = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(schoolInfo.ORG_RDNMA)}&limit=1`)).json(); const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geo[0].lat}&longitude=${geo[0].lon}&current=temperature_2m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,uv_index_max&timezone=auto`)).json(); const a = await (await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${geo[0].lat}&longitude=${geo[0].lon}&current=pm10,pm2_5&timezone=auto`)).json(); setData({ w, a }); } catch {} finally { setLoading(false); } }; fetchW(); }, [schoolInfo]);
  if (!schoolInfo) return <NoSchoolSelected />;
  const getActivityRecommendation = (wc, pm10, pm25) => { if ((wc >= 51 && wc <= 67) || (wc >= 71 && wc <= 77) || (wc >= 80 && wc <= 82) || wc === 95) return { text: "비나 눈이 와요! 실내 활동 권장 ☔", type: "bad", bg: "bg-blue-500" }; if (pm10 > 80 || pm25 > 35) return { text: "공기가 나빠요! 실내에서 놀아요 😷", type: "bad", bg: "bg-orange-500" }; return { text: "날씨 최고! 운동장으로 나가볼까요? ⚽", type: "good", bg: "bg-emerald-500" }; };
  const rec = data ? getActivityRecommendation(data.w.current.weather_code, data.a.current.pm10, data.a.current.pm2_5) : null;
  return (
    <div className="space-y-5 animate-in zoom-in-95 duration-500">
      <div className="text-center py-2"><h2 className="text-xl font-black text-gray-800 drop-shadow-sm">{schoolInfo.SCHUL_NM}의 운동장</h2></div>
      {loading ? <div className="py-20 text-center text-gray-400">하늘을 보는 중...</div> : data ? (<> {rec && <div className={`p-5 rounded-2xl flex items-center justify-center gap-3 shadow-lg transform hover:scale-105 transition-transform text-white font-bold ${rec.bg}`}>{rec.type === 'good' ? <Footprints className="w-6 h-6 animate-bounce" /> : <CloudRain className="w-6 h-6 animate-pulse" />}<span>{rec.text}</span></div>} <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl border border-white/50 text-center relative overflow-hidden group"> <div className="absolute top-0 right-0 w-32 h-32 bg-sky-100 rounded-full blur-3xl opacity-50 group-hover:bg-sky-200 transition-colors"></div> <div className="flex justify-center mb-4 transform group-hover:scale-110 transition-transform duration-500">{getWeatherStatus(data.w.current.weather_code).icon}</div> <h3 className="text-4xl font-black text-gray-800 mb-1">{Math.round(data.w.current.temperature_2m)}°C</h3> <p className="text-gray-500 font-medium mb-6">{getWeatherStatus(data.w.current.weather_code).label}</p> <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-4"> <div><p className="text-xs text-gray-400">최저/최고</p><p className="font-bold text-gray-700">{Math.round(data.w.daily.temperature_2m_min[0])}° / {Math.round(data.w.daily.temperature_2m_max[0])}°</p></div> <div><p className="text-xs text-gray-400">습도</p><p className="font-bold text-gray-700">{data.w.current.relative_humidity_2m}%</p></div> <div><p className="text-xs text-gray-400">자외선</p><p className="font-bold text-gray-700">{data.w.daily.uv_index_max[0]}</p></div> </div> </div> <div className="grid grid-cols-2 gap-4"> <div className={`p-5 rounded-2xl shadow-md border backdrop-blur-sm flex flex-col items-center justify-center transform hover:translate-y-[-2px] transition-all ${getDustStatus(data.a.current.pm10).bg}`}><p className="text-sm text-gray-600 font-bold mb-1">미세먼지</p><p className={`text-2xl font-black ${getDustStatus(data.a.current.pm10).color}`}>{getDustStatus(data.a.current.pm10).label}</p><p className="text-xs text-gray-500 mt-1">{data.a.current.pm10} µg/m³</p></div> <div className={`p-5 rounded-2xl shadow-md border backdrop-blur-sm flex flex-col items-center justify-center transform hover:translate-y-[-2px] transition-all ${getUltraDustStatus(data.a.current.pm2_5).bg}`}><p className="text-sm text-gray-600 font-bold mb-1">초미세먼지</p><p className={`text-2xl font-black ${getUltraDustStatus(data.a.current.pm2_5).color}`}>{getUltraDustStatus(data.a.current.pm2_5).label}</p><p className="text-xs text-gray-500 mt-1">{data.a.current.pm2_5} µg/m³</p></div> </div> </>) : null}
    </div>
  );
}

function RecommendationTab({ schoolInfo }) {
  const [recommendations, setRecommendations] = useState({ students: [], teacher: null });
  const [seed, setSeed] = useState(0);
  useEffect(() => { const getRandomItems = (arr, count) => { const shuffled = [...arr].sort(() => 0.5 - Math.random()); return shuffled.slice(0, count); }; setRecommendations({ students: getRandomItems(STUDENT_DINNER_OPTIONS, 3), teacher: getRandomItems(TEACHER_DINNER_OPTIONS, 1)[0] }); }, [seed]);
  if (!schoolInfo) return <NoSchoolSelected />;
  return ( <div className="space-y-6 pb-4 animate-in slide-in-from-bottom-4 duration-500"> <BentoCard className="p-6 text-white bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden group"> <Sparkles className="absolute top-4 right-4 text-yellow-300 opacity-80 animate-pulse" size={32} /> <h3 className="text-lg font-bold flex items-center gap-2 mb-3 z-10 relative drop-shadow-md"><ChefHat size={24} /> 오늘의 영양 분석</h3> <p className="text-white/90 text-sm font-medium z-10 relative drop-shadow-sm">저녁엔 <span className="text-white font-bold underline decoration-yellow-400">비타민</span>과 <span className="text-white font-bold underline decoration-yellow-400">단백질</span>을 챙겨보세요!</p> </BentoCard> <div className="flex justify-between items-center px-2"><h3 className="font-bold text-gray-800 text-lg">🍽️ 저녁 추천 메뉴</h3><button onClick={() => setSeed(Math.random())} className="flex items-center gap-1 text-xs bg-white text-emerald-600 px-3 py-1.5 rounded-full shadow-sm hover:shadow border border-emerald-100">새로고침</button></div> <div className="space-y-3">{recommendations.students.map((item, idx) => <div key={idx} className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-white/60 shadow-sm flex items-center gap-4"><div className="text-3xl bg-gray-50 w-12 h-12 flex items-center justify-center rounded-full shadow-inner">{item.icon}</div><div><h4 className="font-bold text-gray-800">{item.name}</h4><p className="text-xs text-gray-500 mt-1">{item.desc}</p></div></div>)}</div> <div className="space-y-3 pt-2"><div className="px-2 text-xs font-bold text-amber-500 uppercase tracking-wider">For Teachers</div>{recommendations.teacher && <div className="bg-amber-50/90 backdrop-blur-sm p-5 rounded-2xl border border-amber-100 shadow-sm flex items-center gap-4"><div className="text-4xl filter drop-shadow-sm">{recommendations.teacher.icon}</div><div><h4 className="font-bold text-gray-900 text-lg">{recommendations.teacher.name}</h4><p className="text-sm text-gray-600">{recommendations.teacher.desc}</p></div></div>}</div> </div> );
}

function NutritionQuizTab() {
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [result, setResult] = useState(null);

  const quizzes = [
    { q: "뼈와 치아를 튼튼하게 해주는 영양소는?", a: "칼슘", opts: ["비타민C", "칼슘", "지방"] },
    { q: "우리 몸의 근육을 만드는 주된 영양소는?", a: "단백질", opts: ["탄수화물", "단백질", "무기질"] },
    { q: "김치에 많이 들어있으며, 장 건강에 좋은 것은?", a: "유산균", opts: ["단백질", "유산균", "지방"] },
    { q: "에너지를 내는 주된 영양소로 밥, 빵에 많은 것은?", a: "탄수화물", opts: ["비타민", "탄수화물", "물"] },
    { q: "눈 건강에 좋고 당근에 많이 들어있는 비타민은?", a: "비타민 A", opts: ["비타민 A", "비타민 C", "비타민 D"] },
  ];

  const generateQuiz = () => {
    const rand = quizzes[Math.floor(Math.random() * quizzes.length)];
    setCurrentQuiz(rand);
    setQuizStarted(true);
    setResult(null);
  };

  return (
    <div className="space-y-4 pb-4 animate-in slide-in-from-right-4 duration-500">
      <BentoCard className="p-6 flex flex-col items-center text-center bg-white relative overflow-hidden">
        <div className="flex items-center gap-2 mb-4 relative z-10"><div className="bg-yellow-100 p-2.5 rounded-full"><BrainCircuit className="text-yellow-600 w-6 h-6" /></div><h2 className="text-xl font-black text-gray-800">영양 퀴즈</h2></div>
        {!quizStarted ? (
          <div className="relative z-10">
            <p className="text-gray-600 mb-6 font-medium">재미있는 영양 상식 퀴즈!</p>
            <button onClick={generateQuiz} className="bg-yellow-500 text-white px-8 py-3 rounded-xl font-black shadow-lg hover:bg-yellow-600 active:scale-95 transition-all">도전하기</button>
          </div>
        ) : (
          <div className="w-full relative z-10">
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl mb-6"><span className="text-yellow-600 text-xs font-black block mb-2">Q.</span><p className="text-lg font-bold text-gray-800 word-keep">{currentQuiz.q}</p></div>
            {result ? (
              <div className="animate-in zoom-in duration-300">
                <div className="text-center mb-6">
                   <div className="text-5xl mb-2">{result === 'correct' ? '🎉' : '😢'}</div>
                   <h3 className={`text-2xl font-black ${result === 'correct' ? 'text-emerald-500' : 'text-red-500'}`}>{result === 'correct' ? '정답입니다!' : '틀렸어요...'}</h3>
                </div>
                <button onClick={generateQuiz} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg font-bold hover:bg-gray-200">다음 문제</button>
              </div>
            ) : (
              <div className="grid gap-3">{currentQuiz.opts.map((opt, i) => <button key={i} onClick={() => setResult(opt === currentQuiz.a ? 'correct' : 'wrong')} className="w-full bg-white border-2 border-gray-100 py-3 rounded-xl font-bold text-gray-600 hover:border-yellow-400 hover:text-yellow-600 transition-all active:scale-95 text-lg">{opt}</button>)}</div>
            )}
          </div>
        )}
      </BentoCard>
    </div>
  );
}

function LunchDiaryTab({ schoolInfo }) {
  const [todayMenu, setTodayMenu] = useState(null);
  const [ratings, setRatings] = useState({}); 
  const [comments, setComments] = useState({});
  const [activeCommentId, setActiveCommentId] = useState(null);

  useEffect(() => {
    if (!schoolInfo) return;
    const fetchMenu = async () => {
      const today = getFormatDate(new Date());
      try {
        const res = await fetch(`${NEIS_BASE_URL}/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${schoolInfo.ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${schoolInfo.SD_SCHUL_CODE}&MLSV_YMD=${today}&KEY=${API_KEY}`);
        const data = await res.json();
        if (data.mealServiceDietInfo) setTodayMenu(data.mealServiceDietInfo[1].row[0]);
      } catch {}
    };
    fetchMenu();
    
    const today = getFormatDate(new Date());
    const saved = localStorage.getItem(`diary_v2_${today}`);
    if (saved) {
        const parsed = JSON.parse(saved);
        setRatings(parsed.ratings || {});
        setComments(parsed.comments || {});
    }
  }, [schoolInfo]);

  const saveData = (newRatings, newComments) => {
      const today = getFormatDate(new Date());
      localStorage.setItem(`diary_v2_${today}`, JSON.stringify({ ratings: newRatings || ratings, comments: newComments || comments }));
  };

  const handleRating = (item, score) => {
      const newRatings = { ...ratings, [item]: score };
      setRatings(newRatings);
      saveData(newRatings, undefined);
  };
  const handleComment = (item, text) => {
      const newComments = { ...comments, [item]: text };
      setComments(newComments);
      saveData(undefined, newComments);
  };

  if (!schoolInfo) return <NoSchoolSelected />;

  const menuItems = todayMenu ? parseMenuData(todayMenu.DDISH_NM) : [];

  return (
    <div className="space-y-4 pb-4 animate-in slide-in-from-right-4 duration-500">
      <BentoCard className="p-6 text-center bg-white">
        <div className="flex justify-center mb-2"><div className="bg-teal-100 p-3 rounded-full"><PenTool className="text-teal-600 w-6 h-6"/></div></div>
        <h2 className="text-xl font-black text-gray-800">급식 일기</h2>
        <p className="text-gray-500 text-sm mb-4">오늘 급식은 어땠나요?</p>
      </BentoCard>

      <div className="space-y-3">
        {menuItems.length > 0 ? menuItems.map((item, idx) => (
           <BentoCard key={idx} className="p-4 bg-white/80">
             <div className="flex flex-col gap-2">
               <div className="flex justify-between items-center">
                   <span className="font-bold text-gray-700 text-lg">{item.text}</span>
                   <button onClick={() => setActiveCommentId(activeCommentId === idx ? null : idx)} className={`p-2 rounded-full ${comments[item.text] ? 'bg-teal-100 text-teal-600' : 'bg-gray-100 text-gray-400'}`}><MessageSquarePlus size={16} /></button>
               </div>
               <div className="flex gap-1">
                   {[1,2,3,4,5].map(score => (
                       <button key={score} onClick={()=>handleRating(item.text, score)}><Star size={24} className={`${(ratings[item.text]||0) >= score ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} transition-colors`}/></button>
                   ))}
               </div>
             </div>
             {(activeCommentId === idx || comments[item.text]) && (
               <div className="mt-3 flex gap-2">
                 <input type="text" placeholder="한줄평..." value={comments[item.text] || ""} onChange={(e) => handleComment(item.text, e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"/>
                 {comments[item.text] && <button onClick={()=>{const nc={...comments}; delete nc[item.text]; setComments(nc); saveData(undefined, nc);}} className="text-red-400 p-2"><Trash2 size={16}/></button>}
               </div>
             )}
           </BentoCard>
        )) : <div className="text-center py-10 text-gray-400">급식 정보가 없습니다.</div>}
      </div>
    </div>
  );
}

function WorldCupTab({ schoolInfo }) {
  const [gameState, setGameState] = useState('idle'); 
  const [candidates, setCandidates] = useState([]);
  const [currentRound, setCurrentRound] = useState([]);
  const [nextRound, setNextRound] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [roundName, setRoundName] = useState("");
  const [finalWinner, setFinalWinner] = useState(null);
  const [history, setHistory] = useState({ second: null, top4: [] });
  const [dataMonth, setDataMonth] = useState("이번 달");

  const fetchMonthlyData = async (offset = 0) => {
    if (!schoolInfo) return;
    if (offset < -3) {
        setCandidates([]);
        return;
    }

    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + offset);
    const year = targetDate.getFullYear();
    const month = (targetDate.getMonth() + 1).toString().padStart(2, '0');
    const lastDay = new Date(year, targetDate.getMonth() + 1, 0).getDate();
    try {
      const res = await fetch(`${NEIS_BASE_URL}/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${schoolInfo.ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${schoolInfo.SD_SCHUL_CODE}&MLSV_FROM_YMD=${year}${month}01&MLSV_TO_YMD=${year}${month}${lastDay}&KEY=${API_KEY}`);
      const data = await res.json();
      if (data.mealServiceDietInfo) {
        const items = data.mealServiceDietInfo[1].row.map(r => {
          const menus = parseMenuData(r.DDISH_NM);
          const bestMenu = menus.reduce((a, b) => a.text.length > b.text.length ? a : b, menus[0]);
          return { date: r.MLSV_YMD, name: cleanMenuNameForWorldCup(bestMenu.text) };
        });
        if (items.length >= 2) {
          const shuffled = items.sort(() => 0.5 - Math.random());
          const count = shuffled.length >= 16 ? 16 : (shuffled.length >= 8 ? 8 : (shuffled.length >= 4 ? 4 : 2));
          setCandidates(shuffled.slice(0, count));
          setDataMonth(offset === 0 ? "이번 달" : `${parseInt(month)}월`);
          return;
        }
      }
      fetchMonthlyData(offset - 1);
    } catch (e) {
      fetchMonthlyData(offset - 1);
    }
  };

  useEffect(() => { if (schoolInfo && candidates.length === 0) fetchMonthlyData(0); }, [schoolInfo]);

  const startGame = () => {
    if (candidates.length < 2) return;
    const round = [];
    for(let i=0; i<candidates.length; i+=2) round.push([candidates[i], candidates[i+1]]);
    setCurrentRound(round); setNextRound([]); setCurrentMatchIndex(0);
    setRoundName(candidates.length === 16 ? "16강" : (candidates.length === 8 ? "8강" : "4강"));
    setHistory({ second: null, top4: [] }); setGameState('playing');
  };

  const handleSelect = (winner) => {
    const next = [...nextRound, winner]; setNextRound(next);
    const match = currentRound[currentMatchIndex];
    const loser = match[0] === winner ? match[1] : match[0];
    
    if (currentRound.length === 2) setHistory(prev => ({ ...prev, top4: [...prev.top4, loser] }));
    if (currentRound.length === 1) { 
        setHistory(prev => ({ ...prev, second: loser })); setFinalWinner(winner); setGameState('finished'); return; 
    }

    if (currentMatchIndex + 1 < currentRound.length) { setCurrentMatchIndex(currentMatchIndex + 1); } 
    else {
      const nextRoundPairs = [];
      for(let i=0; i<next.length; i+=2) nextRoundPairs.push([next[i], next[i+1]]);
      setCurrentRound(nextRoundPairs); setNextRound([]); setCurrentMatchIndex(0);
      if (nextRoundPairs.length === 4) setRoundName("8강"); else if (nextRoundPairs.length === 2) setRoundName("4강"); else if (nextRoundPairs.length === 1) setRoundName("결승");
    }
  };

  if (!schoolInfo) return <NoSchoolSelected />;
  if (gameState === 'idle') return (
      <div className="space-y-4 animate-in slide-in-from-right-4 duration-500 h-full flex flex-col justify-center"><BentoCard className="p-8 text-center flex flex-col items-center gap-6 bg-white/90"><div className="bg-amber-100 p-4 rounded-full shadow-inner animate-bounce"><Trophy className="text-amber-500 w-12 h-12" /></div><div><h2 className="text-2xl font-black text-gray-800">급식 월드컵</h2><p className="text-gray-500 mt-2">{dataMonth} 최고의 메뉴는?</p></div><button onClick={startGame} disabled={candidates.length < 2} className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-3 rounded-xl font-black shadow-lg hover:scale-105 transition-transform active:scale-95 disabled:opacity-50">{candidates.length < 2 ? "메뉴 검색 중..." : "게임 시작"}</button></BentoCard></div>
  );
  if (gameState === 'finished') return (
      <div className="space-y-4 animate-in zoom-in duration-500 pb-10"><div className="text-center mb-2"><h2 className="text-2xl font-black text-amber-500 drop-shadow-sm">🏆 명예의 전당 🏆</h2></div><BentoCard className="p-6 flex flex-col items-center bg-gradient-to-b from-yellow-50 to-white border-2 border-yellow-200 relative overflow-hidden"><div className="absolute top-0 w-full h-1 bg-yellow-400"></div><Crown className="text-yellow-500 w-10 h-10 mb-2 drop-shadow" /><span className="text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded mb-1">WINNER</span><h3 className="text-2xl font-black text-gray-800 text-center break-keep">{finalWinner.name}</h3><span className="text-xs text-gray-400 mt-1">{finalWinner.date}</span></BentoCard><BentoCard className="p-4 flex flex-col items-center bg-gray-50 border border-gray-200"><Medal className="text-gray-400 w-6 h-6 mb-1" /><span className="text-xs font-bold text-gray-500">준우승</span><h4 className="text-lg font-bold text-gray-700">{history.second.name}</h4></BentoCard><div className="grid grid-cols-2 gap-3">{history.top4.map((item, idx) => (<BentoCard key={idx} className="p-3 flex flex-col items-center bg-amber-50/50 border border-amber-100"><span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-1.5 rounded mb-1">4강 진출</span><span className="text-sm font-medium text-gray-600 text-center break-keep leading-tight">{item.name}</span></BentoCard>))}</div><button onClick={() => { setGameState('idle'); setCandidates([]); fetchMonthlyData(0); }} className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">다시 하기</button></div>
  );
  
  const match = currentRound[currentMatchIndex];
  if (!match) return null;
  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300"><div className="text-center py-4"><span className="bg-amber-100 text-amber-700 px-4 py-1 rounded-full text-sm font-black shadow-sm">{roundName} {currentMatchIndex + 1} / {currentRound.length}</span></div><div className="flex-1 flex flex-col gap-4 justify-center pb-8"><button onClick={() => handleSelect(match[0])} className="flex-1 bg-white/80 p-6 rounded-3xl shadow-lg border-2 border-transparent hover:border-amber-400 hover:bg-amber-50 transition-all group flex flex-col items-center justify-center gap-2 active:scale-95"><span className="text-xs text-gray-400 font-medium group-hover:text-amber-500">{match[0].date}</span><span className="text-xl sm:text-2xl font-black text-gray-800 break-keep text-center leading-snug group-hover:text-amber-700">{match[0].name}</span></button><div className="text-center font-black text-white text-xl drop-shadow-md z-10">VS</div><button onClick={() => handleSelect(match[1])} className="flex-1 bg-white/80 p-6 rounded-3xl shadow-lg border-2 border-transparent hover:border-blue-400 hover:bg-blue-50 transition-all group flex flex-col items-center justify-center gap-2 active:scale-95"><span className="text-xs text-gray-400 font-medium group-hover:text-blue-500">{match[1].date}</span><span className="text-xl sm:text-2xl font-black text-gray-800 break-keep text-center leading-snug group-hover:text-blue-700">{match[1].name}</span></button></div></div>
  );
}

function VideoResourcesTab() {
  const openYoutube = (query) => {
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="space-y-4 pb-4 animate-in slide-in-from-right-4 duration-500">
      <BentoCard className="p-6 text-center bg-white">
        <div className="flex justify-center mb-3">
          <div className="bg-red-100 p-3 rounded-full"><Youtube className="text-red-600 w-8 h-8" /></div>
        </div>
        <h2 className="text-xl font-black text-gray-800">영상 자료실</h2>
        <p className="text-gray-500 text-sm mt-1">재미있는 영상으로 건강을 챙겨요!</p>
      </BentoCard>

      <div className="grid gap-4">
        <button 
          onClick={() => openYoutube("초등 영양")} 
          className="bg-white/90 p-5 rounded-2xl shadow-sm border border-emerald-100 flex items-center gap-4 hover:scale-105 transition-transform active:scale-95"
        >
          <div className="bg-emerald-100 p-3 rounded-full text-emerald-600"><Utensils size={24}/></div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-800">골고루 먹어요 🥗</h3>
            <p className="text-xs text-gray-500">영양소 이야기 보러가기</p>
          </div>
        </button>

        <button 
          onClick={() => openYoutube("청소년 비만 예방")} 
          className="bg-white/90 p-5 rounded-2xl shadow-sm border border-blue-100 flex items-center gap-4 hover:scale-105 transition-transform active:scale-95"
        >
          <div className="bg-blue-100 p-3 rounded-full text-blue-600"><Activity size={24}/></div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-800">튼튼한 몸 만들기 💪</h3>
            <p className="text-xs text-gray-500">비만 예방 운동 따라하기</p>
          </div>
        </button>

        <button 
          onClick={() => openYoutube("식욕을 돋우는 음악")} 
          className="bg-white/90 p-5 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4 hover:scale-105 transition-transform active:scale-95"
        >
          <div className="bg-orange-100 p-3 rounded-full text-orange-600"><Volume2 size={24}/></div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-800">즐거운 식사 시간 🎵</h3>
            <p className="text-xs text-gray-500">입맛 돋우는 BGM 듣기</p>
          </div>
        </button>
      </div>
    </div>
  );
}

function AllergySettingsTab({ settings, onSave, customAllergies, onCustomSave }) { 
  const [newKeyword, setNewKeyword] = useState("");
  
  const toggleSetting = (id, level) => { 
    const newSettings = { ...settings }; 
    if (newSettings[id] === level) delete newSettings[id]; else newSettings[id] = level; 
    onSave(newSettings); 
  };
  
  const addCustomKeyword = () => {
    if(!newKeyword.trim()) return;
    if(customAllergies.includes(newKeyword.trim())) return;
    const next = [...(customAllergies || []), newKeyword.trim()];
    onCustomSave(next);
    setNewKeyword("");
  };

  const removeCustomKeyword = (keyword) => {
    const next = (customAllergies || []).filter(k => k !== keyword);
    onCustomSave(next);
  };

  return ( 
    <div className="space-y-4 pb-4 animate-in slide-in-from-right-4 h-full flex flex-col"> 
      <BentoCard className="p-6 text-center bg-white shrink-0"><div className="flex justify-center mb-3"><ShieldAlert className="text-emerald-500 w-12 h-12 drop-shadow-md" /></div><h2 className="text-xl font-black text-gray-800">알레르기 필터</h2></BentoCard> 
      
      <BentoCard className="p-5 bg-orange-50 border border-orange-100 shrink-0">
         <h3 className="font-bold text-orange-700 mb-3 flex items-center gap-2"><Plus size={18}/> 나만의 알러지 키워드</h3>
         <div className="flex gap-2 mb-3">
            <input type="text" value={newKeyword} onChange={e=>setNewKeyword(e.target.value)} placeholder="예: 오이, 당근" className="flex-1 px-3 py-2 rounded-lg border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300 text-sm"/>
            <button onClick={addCustomKeyword} className="bg-orange-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md active:scale-95">추가</button>
         </div>
         <div className="flex flex-wrap gap-2">
            {(customAllergies || []).map((k, i) => (
                <span key={i} className="bg-white text-orange-600 px-3 py-1 rounded-full text-xs font-bold border border-orange-200 flex items-center gap-1 shadow-sm">
                   {k} <button onClick={()=>removeCustomKeyword(k)}><X size={12} className="text-orange-400 hover:text-red-500"/></button>
                </span>
            ))}
            {(!customAllergies || customAllergies.length === 0) && <span className="text-xs text-gray-400">등록된 키워드가 없습니다.</span>}
         </div>
      </BentoCard>

      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 h-[320px] overflow-hidden flex flex-col">
        <div className="overflow-y-auto custom-scrollbar divide-y divide-gray-100 flex-1">
            {Object.entries(ALLERGY_INFO).map(([id, name]) => (
                <div key={id} className="p-4 flex items-center justify-between">
                    <span className="font-bold text-gray-700">{name}</span>
                    <div className="flex gap-2">
                        <button onClick={() => toggleSetting(id, 'caution')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${settings[id] === 'caution' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-400'}`}>주의</button>
                        <button onClick={() => toggleSetting(id, 'warning')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${settings[id] === 'warning' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400'}`}>경고</button>
                    </div>
                </div>
            ))}
        </div>
      </div> 
    </div> 
  ); 
}

function TeacherSettingsTab({ studentData, onSave }) { 
  const fileInputRef = useRef(null); 
  const [expandedStudentIndex, setExpandedStudentIndex] = useState(null);
  const [customInput, setCustomInput] = useState("");

  const handleFileUpload = (e) => { 
    const file = e.target.files[0]; 
    if (!file) return; 
    const reader = new FileReader(); 
    reader.onload = (event) => { 
      const lines = event.target.result.split('\n'); 
      const data = []; 
      for (let i = 1; i < lines.length; i++) { 
        const parts = lines[i].split(','); 
        if (parts.length >= 2) {
          const num = parts[0].trim();
          const name = parts[1].trim();
          if(num && name) {
             data.push({ number: num, name: name, allergies: {}, customAllergies: [] });
          }
        }
      }
      onSave(data); 
      alert(`${data.length}명 등록 완료!`);
      e.target.value = ''; 
    }; 
    reader.readAsText(file); 
  }; 
  
  const downloadTemplate = () => {
      const header = "번호,이름\n1,김철수\n2,이영희";
      const blob = new Blob(["\uFEFF" + header], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '학생명단_양식.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  };
  
  const toggleStudentAllergy = (idx, code) => {
    const newData = [...studentData];
    const s = { ...newData[idx] };
    const c = parseInt(code);
    if (!s.allergies[c]) s.allergies[c] = 'caution';
    else if (s.allergies[c] === 'caution') s.allergies[c] = 'warning';
    else delete s.allergies[c];
    newData[idx] = s;
    onSave(newData);
  };

  const deleteStudent = (idx) => {
      if(window.confirm("정말 삭제하시겠습니까?")) {
          const newData = [...studentData];
          newData.splice(idx, 1);
          onSave(newData);
      }
  };

  const addCustomAllergyToStudent = (idx, allergyName) => {
      if(!allergyName || !allergyName.trim()) return;
      const newData = [...studentData];
      const s = { ...newData[idx] };
      if(!s.customAllergies) s.customAllergies = [];
      if(!s.customAllergies.some(c => c.name === allergyName.trim())) {
         s.customAllergies.push({name: allergyName.trim(), level:'warning'});
         newData[idx] = s;
         onSave(newData);
      }
  };

  const removeCustomAllergyFromStudent = (idx, cIdx) => {
      const newData = [...studentData];
      const s = { ...newData[idx] };
      s.customAllergies.splice(cIdx, 1);
      newData[idx] = s;
      onSave(newData);
  };

  return ( <div className="space-y-6 pb-4 animate-in slide-in-from-right-4"><BentoCard className="p-6 text-center bg-white"><Users className="mx-auto text-emerald-600 w-12 h-12 mb-2" /><h2 className="text-xl font-black text-gray-800">교사 전용</h2></BentoCard><BentoCard className="p-5 space-y-4"><h3 className="font-bold text-gray-800">데이터 관리</h3><div className="grid grid-cols-2 gap-3"><button onClick={downloadTemplate} className="p-4 border border-gray-200 rounded-xl bg-white text-sm font-bold hover:bg-gray-50 transition-colors">양식 다운</button><button onClick={() => fileInputRef.current?.click()} className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-bold hover:bg-emerald-100 transition-colors">명단 업로드</button><input type="file" ref={fileInputRef} hidden accept=".csv" onChange={handleFileUpload}/></div></BentoCard>
    
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 overflow-hidden">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center"><h3 className="font-bold text-gray-700">학생 목록 ({studentData.length}명)</h3></div>
        <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
            {studentData.map((s, idx) => {
                const isExpanded = expandedStudentIndex === idx;
                const allergyCount = Object.keys(s.allergies).length + (s.customAllergies?.length || 0);
                return (
                    <div key={idx} className="bg-white">
                        <div onClick={()=>{setExpandedStudentIndex(isExpanded?null:idx); setCustomInput("");}} className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50">
                            <div className="flex gap-3 font-bold text-gray-700"><span className="w-6 text-gray-400">{s.number}</span>{s.name}</div>
                            <div className="flex items-center gap-2">
                                {allergyCount > 0 && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">{allergyCount}개 주의</span>}
                                <button onClick={(e)=>{e.stopPropagation(); deleteStudent(idx);}} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={14}/></button>
                                {isExpanded?<ChevronUp size={16}/>:<ChevronDown size={16}/>}
                            </div>
                        </div>
                        {isExpanded && (
                            <div className="p-4 bg-gray-50 border-t border-gray-100 animate-in slide-in-from-top-2">
                                <div className="grid grid-cols-4 gap-2 mb-4">
                                    {Object.entries(ALLERGY_INFO).map(([code, name]) => (
                                        <button key={code} onClick={()=>toggleStudentAllergy(idx, code)} className={`text-[10px] py-2 rounded-lg font-bold border ${s.allergies[code] ? (s.allergies[code]==='warning'?'bg-red-600 text-white':'bg-orange-500 text-white') : 'bg-white text-gray-400'}`}>{name}</button>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold text-gray-500">사용자 정의 알러지</span></div>
                                <div className="flex gap-2 mb-3">
                                    <input type="text" value={customInput} onChange={(e)=>setCustomInput(e.target.value)} placeholder="예: 오이" className="flex-1 px-3 py-1 text-xs border rounded"/>
                                    <button onClick={()=>{addCustomAllergyToStudent(idx, customInput); setCustomInput("");}} className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded font-bold">추가</button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {(s.customAllergies||[]).map((c, cIdx) => (
                                        <span key={cIdx} className="bg-white border border-red-200 text-red-600 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">{c.name} <button onClick={()=>removeCustomAllergyFromStudent(idx, cIdx)}><X size={10}/></button></span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    </div>
  </div> ); 
}

function MilkCheckTab() { 
  const [count, setCount] = useState(20); 
  const [checks, setChecks] = useState({}); 
  const [excludedInput, setExcludedInput] = useState('');
  
  const removeStudent = (num) => {
    const currentExcluded = excludedInput.split(/[,.\s]+/).map(s => s.trim()).filter(Boolean);
    if(!currentExcluded.includes(String(num))) {
       const newExcluded = [...currentExcluded, num].join(', ');
       setExcludedInput(newExcluded);
       localStorage.setItem('milk_excluded', newExcluded);
    }
  };

  useEffect(() => { const c = localStorage.getItem('milk_studentCount'); if(c) setCount(parseInt(c)); }, []); 
  
  const excludedIds = excludedInput.split(/[,.\s]+/).map(s => parseInt(s.trim())).filter(n => !isNaN(n));
  const actualStudents = Array.from({length:count},(_,i)=>i+1).filter(n => !excludedIds.includes(n));

  return ( 
    <div className="flex flex-col h-full space-y-4 pb-4 animate-in slide-in-from-right-4">
      <BentoCard className="p-4 flex flex-col items-center">
        <h2 className="text-xl font-black text-gray-800">우유 급식</h2>
        <input type="number" value={count} onChange={e=>setCount(parseInt(e.target.value)||0)} className="w-full text-center border p-2 rounded"/>
      </BentoCard>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-4 gap-2 p-2">
          {actualStudents.map(n=>(
             <button key={n} onClick={()=>setChecks({...checks, [n]:!checks[n]})} className={`aspect-square rounded-xl font-bold p-1 text-[10px] break-keep relative group ${checks[n]?'bg-green-500 text-white':'bg-orange-100 text-orange-400'}`}>
                <div onClick={(e)=>{e.stopPropagation(); removeStudent(n);}} className="absolute top-0 right-0 p-1 text-gray-400 hover:text-red-500 z-10"><X size={10}/></div>
                {checks[n] ? "다먹었어요" : "우유가져가세요"}<br/><span className="text-sm">{n}</span>
             </button>
          ))}
        </div>
      </div>
    </div> 
  ); 
}

function LuckyDrawTab() { 
  const [mode, setMode] = useState('gender');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  
  const [groupCount, setGroupCount] = useState(4);
  const [ladderData, setLadderData] = useState(null);
  const [animationPaths, setAnimationPaths] = useState([]);
  const [revealedResults, setRevealedResults] = useState([]);
  
  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true); setWinner(null);
    const segs = mode === 'gender' ? ['남','여'] : ['홀','짝'];
    const newRot = Math.ceil(rotation/360)*360 + 1440 + Math.floor(Math.random()*360);
    setRotation(newRot);
    setTimeout(() => {
      setIsSpinning(false);
      const idx = Math.floor(((360 - (newRot % 360)) % 360) / (360/segs.length));
      setWinner(segs[idx]);
    }, 3000);
  };
  
  const generateLadder = () => {
    setLadderData(null); setAnimationPaths([]); setRevealedResults([]);
    const steps = 8; const bridges = [];
    for(let i=0; i<steps; i++) {
        const row = [];
        for(let j=0; j<groupCount-1; j++) {
            if(Math.random() > 0.5 && (j===0 || !row[j-1])) row.push(true); else row.push(false);
        }
        bridges.push(row);
    }
    const results = Array.from({length: groupCount}, (_,i)=>`${i+1}등`);
    for(let i=results.length-1; i>0; i--) { const j=Math.floor(Math.random()*(i+1)); [results[i],results[j]]=[results[j],results[i]]; }
    
    const destinations = [];
    for(let start=0; start<groupCount; start++) {
      let current = start;
      for(let r=0; r<steps; r++) {
        if(current < groupCount-1 && bridges[r][current]) current++;
        else if(current > 0 && bridges[r][current-1]) current--;
      }
      destinations[start] = current;
    }
    setLadderData({ steps, bridges, results });
  };

  const startLadderAnimation = async () => {
    if (!ladderData) return;
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98FB98', '#DDA0DD'];
    const paths = []; const outcomes = [];
    for(let i=0; i<groupCount; i++) {
        let col = i; let d = `M ${col * (300/(groupCount-1))} 0 `; 
        for(let r=0; r<ladderData.steps; r++) {
            d += `L ${col * (300/(groupCount-1))} ${(r+1) * (240/ladderData.steps)} `;
            if(col < groupCount-1 && ladderData.bridges[r][col]) { col++; d += `L ${col * (300/(groupCount-1))} ${(r+1) * (240/ladderData.steps)} `; } 
            else if(col > 0 && ladderData.bridges[r][col-1]) { col--; d += `L ${col * (300/(groupCount-1))} ${(r+1) * (240/ladderData.steps)} `; }
        }
        d += `L ${col * (300/(groupCount-1))} 260 `;
        paths.push({ color: colors[i % colors.length], d });
        outcomes.push({ group: `${i+1}모둠`, rank: ladderData.results[col] });
    }
    for (let i = 0; i < paths.length; i++) { setAnimationPaths(prev => [...prev, paths[i]]); await new Promise(r => setTimeout(r, 600)); }
    setRevealedResults(outcomes.sort((a,b)=> (parseInt(a.rank.replace(/[^0-9]/g, ''))||999) - (parseInt(b.rank.replace(/[^0-9]/g, ''))||999)));
  };

  return (
    <div className="space-y-4 pb-4 animate-in zoom-in-95 duration-500">
       <BentoCard className="p-6 flex flex-col items-center">
         <h2 className="text-xl font-black text-gray-800 mb-4">행운의 뽑기</h2>
         <div className="flex gap-2 mb-8">{['gender','odd-even','ladder'].map(m => <button key={m} onClick={()=>setMode(m)} className={`px-4 py-2 rounded-xl text-xs font-bold ${mode===m?'bg-indigo-600 text-white':'bg-gray-100'}`}>{m==='gender'?'남/여':(m==='odd-even'?'홀/짝':'모둠')}</button>)}</div>
         
         {mode !== 'ladder' ? (
             <div className="flex flex-col items-center">
                <div className="relative w-64 h-64 mb-8">
                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-20 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[30px] border-t-red-500 drop-shadow-xl"></div>
                    <div className="w-full h-full rounded-full shadow-2xl border-8 border-white overflow-hidden relative transition-transform duration-[3000ms] cubic-bezier(0.2, 0.8, 0.2, 1)" style={{background: `conic-gradient(#4ECDC4 0% 50%, #FF6B6B 50% 100%)`, transform:`rotate(${rotation}deg)`}}>
                    <div className="absolute top-0 left-0 w-full h-full" style={{transform:'rotate(0deg)'}}>
                        <span className="absolute top-[50%] left-[75%] transform -translate-x-1/2 -translate-y-1/2 rotate-90 text-white font-black text-3xl drop-shadow-md">{mode==='gender'?'남':'홀'}</span>
                    </div>
                    <div className="absolute top-0 left-0 w-full h-full">
                        <span className="absolute top-[50%] left-[25%] transform -translate-x-1/2 -translate-y-1/2 -rotate-90 text-white font-black text-3xl drop-shadow-md">{mode==='gender'?'여':'짝'}</span>
                    </div>
                    </div>
                </div>
                <button onClick={spinWheel} className="bg-indigo-600 text-white px-10 py-3 rounded-full font-black shadow-lg active:scale-95">돌려 돌려!</button>
                {winner && <div className="mt-6 text-2xl font-black text-indigo-600 animate-bounce">🎉 {winner} 🎉</div>}
             </div>
         ) : (
             <div className="w-full flex flex-col items-center">
                 <div className="flex items-center gap-3 mb-6"><button onClick={()=>setGroupCount(Math.max(2,groupCount-1))}><ChevronLeft/></button><span className="font-bold">{groupCount} 모둠</span><button onClick={()=>setGroupCount(Math.min(10,groupCount+1))}><ChevronRight/></button> <button onClick={generateLadder} className="bg-indigo-500 text-white px-3 py-1 rounded text-xs">생성</button></div>
                 {ladderData && (
                     <div className="w-full">
                        <div className="relative w-full bg-white border border-gray-100 rounded-3xl p-4 mb-4 shadow-inner overflow-hidden" style={{height:'360px'}}>
                            <div className="flex justify-between px-0 mb-2 relative z-10">{Array.from({length:groupCount}).map((_,i)=><div key={i} className="text-xs font-black text-indigo-900 w-6 text-center">{i+1}</div>)}</div>
                            <svg width="100%" height="260" viewBox={`0 0 300 260`} preserveAspectRatio="none" className="overflow-visible">
                                {Array.from({length:groupCount}).map((_,i)=><line key={`v-${i}`} x1={i*(300/(groupCount-1))} y1="0" x2={i*(300/(groupCount-1))} y2="260" stroke="#F3F4F6" strokeWidth="6" strokeLinecap="round"/>)}
                                {ladderData.bridges.map((row,r)=>row.map((b,c)=>b && <line key={`h-${r}-${c}`} x1={c*(300/(groupCount-1))} y1={(r+1)*(240/ladderData.steps)} x2={(c+1)*(300/(groupCount-1))} y2={(r+1)*(240/ladderData.steps)} stroke="#E5E7EB" strokeWidth="6" strokeLinecap="round"/>))}
                                {animationPaths.map((path, i) => <path key={i} d={path.d} stroke={path.color} strokeWidth="4" fill="none" strokeLinecap="round" className="animate-draw" strokeDasharray="1000" strokeDashoffset="1000"/>)}
                            </svg>
                            <div className="flex justify-between px-0 mt-2 relative z-10">{ladderData.results.map((res,i)=><div key={i} className="text-[10px] font-bold text-gray-500 w-6 text-center"><span className="text-indigo-600 font-black whitespace-nowrap">{res}</span></div>)}</div>
                        </div>
                        <button onClick={startLadderAnimation} disabled={animationPaths.length > 0} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-4 rounded-2xl font-black shadow-xl active:scale-95 disabled:opacity-50">출발!</button>
                     </div>
                 )}
                 {revealedResults.length > 0 && <div className="w-full mt-6 grid grid-cols-2 gap-3 animate-in slide-in-from-bottom-4">{revealedResults.map((item, idx) => <div key={idx} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex justify-between"><span className="bg-indigo-100 text-indigo-700 text-xs font-black px-2 py-1 rounded-lg">{item.rank}</span><span className="font-bold text-gray-700 text-sm">{item.group}</span></div>)}</div>}
             </div>
         )}
       </BentoCard>
    </div>
  );
}

function NoSchoolSelected({ onGoSearch }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 py-20">
      <div className="bg-white/80 p-8 rounded-full shadow-xl backdrop-blur-md animate-bounce"><School size={64} className="text-emerald-500" /></div>
      <h3 className="text-2xl font-black text-gray-800">학교를 선택해주세요!</h3>
      <button onClick={onGoSearch} className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-emerald-200 hover:-translate-y-1 transition-all">학교 검색하러 가기</button>
    </div>
  );
}

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [activeTab, setActiveTab] = useState('search');
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [allergySettings, setAllergySettings] = useState({});
  const [customAllergies, setCustomAllergies] = useState([]); 
  const [studentData, setStudentData] = useState([]);
  
  const [chalkboardData, setChalkboardData] = useState({ text: "", fontSize: "text-base", color: "text-white" });

  const [bgm] = useState(new Audio('https://raw.githubusercontent.com/moonsugugu/noall//main/lunch.mp3'));
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const savedSchool = localStorage.getItem('mySchool');
    if (savedSchool) setSchoolInfo(JSON.parse(savedSchool));
    const savedAllergies = localStorage.getItem('allergySettings');
    if (savedAllergies) setAllergySettings(JSON.parse(savedAllergies));
    const savedCustomAllergies = localStorage.getItem('customAllergies');
    if (savedCustomAllergies) setCustomAllergies(JSON.parse(savedCustomAllergies));
    const savedStudents = localStorage.getItem('studentData');
    if (savedStudents) {
      try {
        let parsedData = JSON.parse(savedStudents);
        parsedData = parsedData.map(student => {
          if (Array.isArray(student.allergies)) {
            const newAllergies = {};
            student.allergies.forEach(code => newAllergies[code] = 'warning');
            return { ...student, allergies: newAllergies, customAllergies: student.customAllergies || [] };
          }
          return { ...student, allergies: student.allergies || {}, customAllergies: student.customAllergies || [] };
        });
        setStudentData(parsedData);
      } catch (e) { console.error(e); }
    }
    
    const savedChalkboard = localStorage.getItem('chalkboardData');
    if (savedChalkboard) setChalkboardData(JSON.parse(savedChalkboard));

    bgm.loop = true;
    bgm.volume = 0.5;

    return () => {
      bgm.pause();
      bgm.currentTime = 0;
    };
  }, [bgm]);

  const handleStart = () => {
    setHasStarted(true);
    bgm.play().catch(error => console.log("Audio play failed:", error));
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    bgm.muted = newMutedState;
  };

  const handleAllergyChange = (newSettings) => {
    setAllergySettings(newSettings);
    localStorage.setItem('allergySettings', JSON.stringify(newSettings));
  };
  
  const handleCustomAllergyChange = (newCustom) => {
    setCustomAllergies(newCustom);
    localStorage.setItem('customAllergies', JSON.stringify(newCustom));
  };

  const handleStudentDataChange = (data) => {
    setStudentData(data);
    localStorage.setItem('studentData', JSON.stringify(data));
  };
  
  const saveChalkboard = (data) => {
    setChalkboardData(data);
    localStorage.setItem('chalkboardData', JSON.stringify(data));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-gray-800 font-sans max-w-md mx-auto shadow-2xl overflow-hidden flex flex-col relative">
      <style>{customStyles}</style>
      <Particles3D />
      
      {!hasStarted ? (
        <StartScreen onStart={handleStart} />
      ) : (
        <>
          {/* Header */}
          <header className="bg-white/60 backdrop-blur-lg p-3 sm:p-4 flex items-center justify-between z-20 border-b border-white/40 sticky top-0 animate-in slide-in-from-top-4 duration-500 gap-2">
            <div className="flex items-center gap-2 shrink-0">
              <div className="bg-gradient-to-tr from-emerald-400 to-teal-500 p-2 sm:p-2.5 rounded-xl text-white shadow-lg shadow-emerald-200">
                <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h1 className="text-base sm:text-lg font-black text-gray-800 leading-none whitespace-nowrap">아이's 급식</h1>
            </div>
            
            <div className="flex items-center gap-2 min-w-0 justify-end">
              {schoolInfo && (
                <div className="text-[10px] sm:text-xs font-bold bg-white/50 px-2 sm:px-3 py-1.5 rounded-full text-emerald-600 border border-emerald-100 shadow-sm backdrop-blur-sm truncate max-w-[70px] sm:max-w-[100px]">
                  {schoolInfo.SCHUL_NM}
                </div>
              )}
              <div className="shrink-0">
                <MuteButton isMuted={isMuted} toggleMute={toggleMute} />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-4 custom-scrollbar z-10 relative">
            {activeTab === 'search' && <SchoolSearch onSelect={(s)=>{setSchoolInfo(s); localStorage.setItem('mySchool', JSON.stringify(s)); setActiveTab('today');}} currentSchool={schoolInfo} />}
            {activeTab === 'today' && <TodayTomorrowMenu schoolInfo={schoolInfo} allergySettings={allergySettings} customAllergies={customAllergies} studentData={studentData} />}
            {activeTab === 'monthly' && <MonthlyMenu schoolInfo={schoolInfo} allergySettings={allergySettings} customAllergies={customAllergies} />}
            {activeTab === 'weather' && <WeatherTab schoolInfo={schoolInfo} />}
            {activeTab === 'recommend' && <RecommendationTab schoolInfo={schoolInfo} />}
            {activeTab === 'quiz' && <NutritionQuizTab />}
            {activeTab === 'diary' && <LunchDiaryTab schoolInfo={schoolInfo} />}
            {activeTab === 'worldcup' && <WorldCupTab schoolInfo={schoolInfo} />}
            {activeTab === 'video' && <VideoResourcesTab />}
            {activeTab === 'settings' && <AllergySettingsTab settings={allergySettings} onSave={handleAllergyChange} customAllergies={customAllergies} onCustomSave={handleCustomAllergyChange} />}
            {activeTab === 'teacher' && <TeacherSettingsTab studentData={studentData} onSave={handleStudentDataChange} />}
            {activeTab === 'milk' && <MilkCheckTab />}
            {activeTab === 'luckydraw' && <LuckyDrawTab />}
            {activeTab === 'board' && <BoardTab data={chalkboardData} onSave={saveChalkboard} />}
          </main>

          {/* Navigation - Wrapped Layout */}
          <nav className="bg-white/80 backdrop-blur-xl border-t border-white/50 flex flex-wrap justify-center items-center py-3 px-1 z-20 gap-2 shadow-[0_-10px_20px_rgba(255,255,255,0.8)] animate-in slide-in-from-bottom-4 duration-500 delay-100">
            <TabButton icon={<Search size={22} />} label="검색" active={activeTab === 'search'} onClick={() => setActiveTab('search')} color="text-blue-500" />
            <TabButton icon={<Utensils size={22} />} label="오늘의 메뉴" active={activeTab === 'today'} onClick={() => setActiveTab('today')} color="text-orange-500" />
            <TabButton icon={<Calendar size={22} />} label="월간" active={activeTab === 'monthly'} onClick={() => setActiveTab('monthly')} color="text-green-500" />
            <TabButton icon={<CloudSun size={22} />} label="운동장" active={activeTab === 'weather'} onClick={() => setActiveTab('weather')} color="text-sky-500" />
            <TabButton icon={<BrainCircuit size={22} />} label="퀴즈" active={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} color="text-yellow-500" />
            <TabButton icon={<PenTool size={22} />} label="일기" active={activeTab === 'diary'} onClick={() => setActiveTab('diary')} color="text-teal-500" />
            <TabButton icon={<Trophy size={22} />} label="월드컵" active={activeTab === 'worldcup'} onClick={() => setActiveTab('worldcup')} color="text-amber-500" />
            <TabButton icon={<MonitorPlay size={22} />} label="자료실" active={activeTab === 'video'} onClick={() => setActiveTab('video')} color="text-red-500" />
            <TabButton icon={<Sparkles size={22} />} label="추천" active={activeTab === 'recommend'} onClick={() => setActiveTab('recommend')} color="text-purple-500" />
            <TabButton icon={<Settings size={22} />} label="나의알러지" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} color="text-gray-500" />
            <TabButton 
              icon={
                <div className="relative">
                  <Users size={22} />
                  <Star size={10} className="absolute -top-1 -right-1 text-yellow-400 fill-yellow-400 animate-pulse" />
                </div>
              } 
              label="우리반알러지" 
              active={activeTab === 'teacher'} 
              onClick={() => setActiveTab('teacher')} 
              color="text-red-500" 
            />
            <TabButton icon={<Milk size={22} />} label="우유" active={activeTab === 'milk'} onClick={() => setActiveTab('milk')} color="text-pink-500" />
            <TabButton icon={<Dices size={22} />} label="뽑기" active={activeTab === 'luckydraw'} onClick={() => setActiveTab('luckydraw')} color="text-indigo-500" />
            <TabButton icon={<Clock size={22} />} label="타이머노트" active={activeTab === 'board'} onClick={() => setActiveTab('board')} color="text-emerald-600" />
          </nav>
        </>
      )}
    </div>
  );
}