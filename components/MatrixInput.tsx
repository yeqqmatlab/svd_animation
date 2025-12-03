import React from 'react';
import { Matrix2x2 } from '../utils/math';

interface MatrixInputProps {
  matrix: Matrix2x2;
  onChange: (newMatrix: Matrix2x2) => void;
  disabled?: boolean;
}

const MatrixInput: React.FC<MatrixInputProps> = ({ matrix, onChange, disabled }) => {
  const handleChange = (row: 0 | 1, col: 0 | 1, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return; // Simple validation
    
    // Explicitly construct the tuple to match Matrix2x2 type
    const newMatrix: Matrix2x2 = [
      [matrix[0][0], matrix[0][1]],
      [matrix[1][0], matrix[1][1]],
    ];
    newMatrix[row][col] = num;
    onChange(newMatrix);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-serif italic text-xl font-bold text-slate-700">A</span>
        <span className="text-slate-400">=</span>
      </div>
      <div className="relative flex">
        {/* Matrix Brackets */}
        <div className="absolute -left-3 top-0 bottom-0 w-3 border-l-2 border-t-2 border-b-2 border-slate-800 rounded-l-lg"></div>
        <div className="absolute -right-3 top-0 bottom-0 w-3 border-r-2 border-t-2 border-b-2 border-slate-800 rounded-r-lg"></div>
        
        <div className="grid grid-rows-2 gap-2">
            <div className="flex gap-2">
                <input 
                    disabled={disabled}
                    type="number" 
                    step="0.1"
                    className="w-16 h-12 text-center bg-slate-50 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-mono"
                    value={matrix[0][0]}
                    onChange={(e) => handleChange(0, 0, e.target.value)}
                />
                <input 
                    disabled={disabled}
                    type="number" 
                    step="0.1"
                    className="w-16 h-12 text-center bg-slate-50 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-mono"
                    value={matrix[0][1]}
                    onChange={(e) => handleChange(0, 1, e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <input 
                    disabled={disabled}
                    type="number" 
                    step="0.1"
                    className="w-16 h-12 text-center bg-slate-50 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-mono"
                    value={matrix[1][0]}
                    onChange={(e) => handleChange(1, 0, e.target.value)}
                />
                <input 
                    disabled={disabled}
                    type="number" 
                    step="0.1"
                    className="w-16 h-12 text-center bg-slate-50 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-mono"
                    value={matrix[1][1]}
                    onChange={(e) => handleChange(1, 1, e.target.value)}
                />
            </div>
        </div>
      </div>
    </div>
  );
};

export default MatrixInput;