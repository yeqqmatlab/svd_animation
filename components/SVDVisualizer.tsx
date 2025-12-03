import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Matrix2x2, Vector2, vecMul } from '../utils/math';

interface SVDVisualizerProps {
  matrix: Matrix2x2;
  width?: number;
  height?: number;
}

const SVDVisualizer: React.FC<SVDVisualizerProps> = ({ 
  matrix, 
  width = 500, 
  height = 500 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  // Constants
  const range = 4; // Axis range from -4 to 4
  const scale = width / (range * 2); 
  const centerX = width / 2;
  const centerY = height / 2;

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    // --- 1. Draw Grid ---
    const gridGroup = svg.append("g").attr("class", "grid");
    const tickValues = d3.range(-range, range + 1, 1);
    
    // X Grid
    tickValues.forEach(val => {
      gridGroup.append("line")
        .attr("x1", centerX + val * scale)
        .attr("y1", 0)
        .attr("x2", centerX + val * scale)
        .attr("y2", height)
        .attr("stroke", val === 0 ? "#1f2937" : "#e5e7eb") // Darker for axis
        .attr("stroke-width", val === 0 ? 2 : 1)
        .attr("stroke-dasharray", val === 0 ? "0" : "4 4");
    });

    // Y Grid
    tickValues.forEach(val => {
      gridGroup.append("line")
        .attr("x1", 0)
        .attr("y1", centerY - val * scale)
        .attr("x2", width)
        .attr("y2", centerY - val * scale)
        .attr("stroke", val === 0 ? "#1f2937" : "#e5e7eb")
        .attr("stroke-width", val === 0 ? 2 : 1)
        .attr("stroke-dasharray", val === 0 ? "0" : "4 4");
    });

    // --- 2. Draw Transformed Unit Circle ---
    const numPoints = 100;
    const circleData: Vector2[] = d3.range(0, 2 * Math.PI, (2 * Math.PI) / numPoints).map(t => [Math.cos(t), Math.sin(t)]);
    
    // Apply current transformation matrix to all circle points
    const transformedPoints = circleData.map(p => {
        const tp = vecMul(matrix, p);
        return [centerX + tp[0] * scale, centerY - tp[1] * scale] as [number, number];
    });

    // Line generator
    const line = d3.line()
      .x(d => d[0])
      .y(d => d[1])
      .curve(d3.curveLinearClosed);

    // Draw the shape
    svg.append("path")
      .datum(transformedPoints)
      .attr("d", line)
      .attr("fill", "rgba(59, 130, 246, 0.1)") // Blue-500 with low opacity
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2);

    // --- 3. Draw Original Unit Circle Reference (Dotted) ---
    const originalPoints = circleData.map(p => [centerX + p[0] * scale, centerY - p[1] * scale] as [number, number]);
    svg.append("path")
        .datum(originalPoints)
        .attr("d", line)
        .attr("fill", "none")
        .attr("stroke", "#9ca3af")
        .attr("stroke-dasharray", "4 2")
        .attr("stroke-width", 1.5);


    // --- 4. Draw Vectors ---
    // Definition of arrows
    svg.append("defs").append("marker")
        .attr("id", "arrowhead-red")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 8)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#ef4444");

    svg.append("defs").append("marker")
        .attr("id", "arrowhead-green")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 8)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#10b981");

    // Original Basis Vectors
    const v1: Vector2 = [1, 0];
    const v2: Vector2 = [0, 1];

    // Transformed Vectors
    const tv1 = vecMul(matrix, v1);
    const tv2 = vecMul(matrix, v2);

    const drawVector = (vec: Vector2, color: string, markerId: string) => {
        svg.append("line")
            .attr("x1", centerX)
            .attr("y1", centerY)
            .attr("x2", centerX + vec[0] * scale)
            .attr("y2", centerY - vec[1] * scale)
            .attr("stroke", color)
            .attr("stroke-width", 3)
            .attr("marker-end", `url(#${markerId})`);
    };

    drawVector(tv1, "#ef4444", "arrowhead-red"); // i-hat transformed
    drawVector(tv2, "#10b981", "arrowhead-green"); // j-hat transformed

  }, [matrix, width, height]);

  return (
    <div className="flex justify-center items-center bg-white rounded-xl shadow-sm border border-slate-200 p-4 overflow-hidden">
      <svg ref={svgRef} width={width} height={height} className="block select-none" />
    </div>
  );
};

export default SVDVisualizer;
