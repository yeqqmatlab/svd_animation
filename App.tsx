import React, { useState, useEffect, useMemo } from 'react';
import SVDVisualizer from './components/SVDVisualizer';
import MatrixInput from './components/MatrixInput';
import FormulaOverlay from './components/FormulaOverlay';
import { 
  Matrix2x2, 
  computeSVD, 
  IDENTITY, 
  matMul, 
  lerpMatrix,
  SVDResult
} from './utils/math';

const PRESETS: { name: string; matrix: Matrix2x2 }[] = [
  { name: 'Default', matrix: [[3, 1], [1, 2]] },
  { name: 'Shear', matrix: [[1, 1], [0, 1]] },
  { name: 'Rotation', matrix: [[0, -1], [1, 0]] },
  { name: 'Symmetric', matrix: [[2, 1], [1, 2]] },
  { name: 'Collapse', matrix: [[1, 1], [2, 2]] }, // Determinant 0
];

const TEXT = {
  en: {
    title: "SVD Geometric Interpretation",
    description: "Visualize Singular Value Decomposition as a sequence of three linear transformations: Rotation, Scaling, and Rotation.",
    configTitle: "Configuration",
    presetsTitle: "Presets",
    start: "Start",
    visitorPrefix: "You are visitor #",
    visitorSuffix: "",
  },
  zh: {
    title: "SVD 几何解释",
    description: "将奇异值分解可视化为三个线性变换的序列：旋转、缩放和再次旋转。",
    configTitle: "配置",
    presetsTitle: "预设",
    start: "开始",
    visitorPrefix: "你是第 ",
    visitorSuffix: " 位浏览该网站的童靴",
  }
};

const App: React.FC = () => {
  // State
  const [matrixA, setMatrixA] = useState<Matrix2x2>(PRESETS[0].matrix);
  const [progress, setProgress] = useState(0); // 0 to 3
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [lang, setLang] = useState<'en' | 'zh'>('zh'); // Default to Chinese as requested by context
  const [visitorCount, setVisitorCount] = useState<number>(8848);

  const t = TEXT[lang];

  // Visitor Counter Logic
  useEffect(() => {
    const key = 'svd_app_visitor_count';
    const stored = localStorage.getItem(key);
    // Start at 8848 for a fun base number if no storage exists
    let count = stored ? parseInt(stored, 10) : 8848;
    
    // Increment count to simulate a hit
    count += 1;
    
    localStorage.setItem(key, count.toString());
    setVisitorCount(count);
  }, []);

  // Derived SVD
  const svd: SVDResult = useMemo(() => computeSVD(matrixA), [matrixA]);

  // Derived Current Transformation Matrix based on progress
  const currentMatrix = useMemo(() => {
    // Stage 1: I -> Vt
    if (progress <= 1) {
      return lerpMatrix(IDENTITY, svd.Vt, progress);
    }
    
    // Stage 2: Vt -> S * Vt
    if (progress <= 2) {
      const p = progress - 1;
      const sigmaMatrix: Matrix2x2 = [[svd.S[0], 0], [0, svd.S[1]]];
      const target = matMul(sigmaMatrix, svd.Vt);
      return lerpMatrix(svd.Vt, target, p);
    }

    // Stage 3: S * Vt -> U * S * Vt (which is A)
    const p = progress - 2;
    const sigmaMatrix: Matrix2x2 = [[svd.S[0], 0], [0, svd.S[1]]];
    const start = matMul(sigmaMatrix, svd.Vt);
    const end = matMul(svd.U, start); // Should equal A approximately
    return lerpMatrix(start, end, p);

  }, [progress, svd]);

  // Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime: number;

    const animate = (time: number) => {
      if (!lastTime) lastTime = time;
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (isPlaying) {
        setProgress(prev => {
          const next = prev + delta * 0.5 * playbackSpeed;
          if (next >= 3) {
            setIsPlaying(false);
            return 3;
          }
          return next;
        });
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(animate);
    }

    return () => {
        if(animationFrameId) cancelAnimationFrame(animationFrameId);
    }
  }, [isPlaying, playbackSpeed]);

  const handlePresetClick = (m: Matrix2x2) => {
    setIsPlaying(false);
    setProgress(0);
    setMatrixA(m);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setProgress(0);
  }

  const togglePlay = () => {
    if (progress >= 3) setProgress(0);
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header with Language Toggle and Visitor Count */}
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              {t.title}
            </h1>
            <p className="text-slate-500 max-w-xl">
              {t.description}
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end gap-3">
             {/* Visitor Counter */}
            <div className="text-xs font-mono text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm whitespace-nowrap">
                {t.visitorPrefix}<span className="font-semibold text-indigo-600">{visitorCount}</span>{t.visitorSuffix}
            </div>
            
            <button 
              onClick={() => setLang(l => l === 'en' ? 'zh' : 'en')}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 shadow-sm transition-colors"
            >
              {lang === 'en' ? '中文' : 'English'}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT Column: Configuration & Formulas */}
          <div className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
            
            {/* Matrix Input & Presets */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{t.configTitle}</h3>
                
                <div className="flex flex-col sm:flex-row gap-8 items-start justify-center">
                    <MatrixInput matrix={matrixA} onChange={(m) => {
                        setMatrixA(m);
                        setProgress(0);
                        setIsPlaying(false);
                    }} />
                    
                    <div className="flex-1 w-full">
                        <label className="text-xs font-semibold text-slate-500 mb-2 block">{t.presetsTitle}</label>
                        <div className="grid grid-cols-2 gap-2">
                            {PRESETS.map(p => (
                                <button
                                    key={p.name}
                                    onClick={() => handlePresetClick(p.matrix)}
                                    className="px-3 py-2 text-sm text-left rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors"
                                >
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulas */}
            <FormulaOverlay svd={svd} progress={progress} lang={lang} />
          </div>

          {/* RIGHT Column: Visualization & Animation Controls */}
          <div className="lg:col-span-7 flex flex-col gap-4 order-1 lg:order-2">
             <SVDVisualizer matrix={currentMatrix} width={600} height={600} />
             
             {/* Animation Controls */}
             <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={togglePlay}
                    className="flex items-center justify-center w-12 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors focus:ring-4 focus:ring-indigo-100 flex-shrink-0"
                  >
                    {isPlaying ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    ) : (
                        <svg className="w-5 h-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <input 
                        type="range" 
                        min="0" 
                        max="3" 
                        step="0.01" 
                        value={progress}
                        onChange={(e) => {
                            setIsPlaying(false);
                            setProgress(parseFloat(e.target.value));
                        }}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mt-2 font-mono uppercase">
                        <span>{t.start}</span>
                        <span>V<sup>T</sup></span>
                        <span>Σ</span>
                        <span>U</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                    title="Reset"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                  </button>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;