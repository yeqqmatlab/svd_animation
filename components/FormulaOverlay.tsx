import React from 'react';
import { SVDResult, round } from '../utils/math';

interface FormulaOverlayProps {
  svd: SVDResult;
  progress: number;
  lang: 'en' | 'zh';
}

const TEXT = {
  en: {
    fundamentalTheorem: "Fundamental Theorem",
    finalRotate: "Final Rotate",
    scale: "Scale",
    initRotate: "Init Rotate",
    currentTransform: "Current Transformation",
    ready: "Ready to transform...",
    rotation: "Rotation",
    scaling: "Scaling",
    step1Desc: "Aligning input basis vectors (V^T)",
    step2Desc: "Stretching along axis by singular values",
    step3Desc: "Rotating to output basis vectors (U)",
  },
  zh: {
    fundamentalTheorem: "奇异值分解定理",
    finalRotate: "最终旋转",
    scale: "缩放 (奇异值)",
    initRotate: "初始旋转",
    currentTransform: "当前变换阶段",
    ready: "准备变换...",
    rotation: "旋转",
    scaling: "缩放",
    step1Desc: "对齐输入基向量 (V^T)",
    step2Desc: "沿坐标轴伸缩 (奇异值)",
    step3Desc: "旋转至输出基向量 (U)",
  }
};

const FormulaOverlay: React.FC<FormulaOverlayProps> = ({ svd, progress, lang }) => {
  // progress is 0 to 3
  // 0-1: Vt (Rotation)
  // 1-2: Sigma (Scaling)
  // 2-3: U (Rotation)

  const t = TEXT[lang];
  const activeStep = Math.min(Math.floor(progress), 2);
  const { U, S, Vt } = svd;

  // Helper for matrix rendering in latex-style HTML
  const MatrixDisplay = ({ data, label }: { data: number[][] | number[], label?: string }) => {
    const isVector = typeof data[0] === 'number';
    const rows = isVector ? [data as number[]] : data as number[][];
    
    return (
      <div className="inline-flex items-center mx-1">
        {label && <span className="mr-1 italic">{label}</span>}
        <div className="relative px-2 py-1">
            <div className="absolute left-0 top-0 bottom-0 w-2 border-l border-t border-b border-slate-800"></div>
            <div className="absolute right-0 top-0 bottom-0 w-2 border-r border-t border-b border-slate-800"></div>
            <div className="grid gap-1">
                {rows.map((row, i) => (
                    <div key={i} className="flex gap-2 justify-center">
                        {row.map((val, j) => (
                            <span key={j} className="w-8 text-center text-xs font-mono">{round(val, 2)}</span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
      </div>
    );
  };

  const DiagonalDisplay = ({ s }: { s: [number, number] }) => (
      <MatrixDisplay data={[[s[0], 0], [0, s[1]]]} />
  );

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      
      {/* Persistent Formula */}
      <div className="mb-6 pb-6 border-b border-slate-100">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.fundamentalTheorem}</div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-lg md:text-xl">
             <span className="font-bold italic">A</span>
             <span>=</span>
             <div className="flex flex-col items-center">
                <span className="font-bold text-blue-600">U</span>
                <span className="text-[10px] text-slate-400 uppercase">{t.finalRotate}</span>
             </div>
             <div className="flex flex-col items-center">
                <span className="font-bold text-purple-600">Σ</span>
                <span className="text-[10px] text-slate-400 uppercase">{t.scale}</span>
             </div>
             <div className="flex flex-col items-center">
                <span className="font-bold text-emerald-600">V<sup>T</sup></span>
                <span className="text-[10px] text-slate-400 uppercase">{t.initRotate}</span>
             </div>
        </div>
        
        {/* Numerical values of the decomposition */}
        <div className="mt-4 flex flex-wrap justify-center items-center gap-1 text-slate-600 opacity-80 scale-90 origin-top">
            <MatrixDisplay data={svd.U} />
            <DiagonalDisplay s={svd.S} />
            <MatrixDisplay data={svd.Vt} />
        </div>
      </div>

      {/* Dynamic Step Formula */}
      <div>
         <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.currentTransform}</div>
         <div className="h-24 flex items-center justify-center">
            {progress <= 0.05 ? (
                <div className="text-slate-500 italic">{t.ready}</div>
            ) : (
                <div className="flex items-center gap-3 transition-all duration-300">
                    
                    {/* Stage 1: Rotation */}
                    <div className={`flex flex-col items-center transition-opacity duration-300 ${activeStep === 0 ? 'opacity-100 scale-110' : 'opacity-40 grayscale'}`}>
                        <div className="font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded border border-emerald-100">
                            x' = V<sup>T</sup>x
                        </div>
                        <span className="text-xs mt-1 text-emerald-600 font-medium">{t.rotation}</span>
                    </div>

                    <span className="text-slate-300">→</span>

                    {/* Stage 2: Scaling */}
                    <div className={`flex flex-col items-center transition-opacity duration-300 ${activeStep === 1 ? 'opacity-100 scale-110' : 'opacity-40 grayscale'}`}>
                        <div className="font-mono bg-purple-50 text-purple-700 px-3 py-1 rounded border border-purple-100">
                            x'' = Σx'
                        </div>
                        <span className="text-xs mt-1 text-purple-600 font-medium">{t.scaling}</span>
                    </div>

                    <span className="text-slate-300">→</span>

                    {/* Stage 3: Final Rotation */}
                    <div className={`flex flex-col items-center transition-opacity duration-300 ${activeStep === 2 ? 'opacity-100 scale-110' : 'opacity-40 grayscale'}`}>
                        <div className="font-mono bg-blue-50 text-blue-700 px-3 py-1 rounded border border-blue-100">
                            b = Ux''
                        </div>
                        <span className="text-xs mt-1 text-blue-600 font-medium">{t.rotation}</span>
                    </div>

                </div>
            )}
         </div>
         
         {/* Descriptions */}
         <div className="mt-2 text-center h-8">
            {activeStep === 0 && <span className="text-emerald-600 text-sm">{t.step1Desc}</span>}
            {activeStep === 1 && <span className="text-purple-600 text-sm">{t.step2Desc} σ₁={round(S[0])}, σ₂={round(S[1])}</span>}
            {activeStep === 2 && <span className="text-blue-600 text-sm">{t.step3Desc}</span>}
         </div>
      </div>

    </div>
  );
};

export default FormulaOverlay;