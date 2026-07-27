import React from 'react';
import { ConceptDiagram as ConceptDiagramType } from '../types';
import { GitCommit, ArrowDown, Sparkles } from 'lucide-react';

interface ConceptDiagramProps {
  diagram: ConceptDiagramType;
}

export const ConceptDiagramView: React.FC<ConceptDiagramProps> = ({ diagram }) => {
  if (!diagram || !diagram.steps || diagram.steps.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-sm">
        <Sparkles className="h-4 w-4 text-cyan-400" />
        <span>Concept Pathway: {diagram.title}</span>
      </div>

      <div className="relative pl-4 space-y-4 border-l-2 border-indigo-500/30">
        {diagram.steps.map((step, index) => (
          <div key={step.stepNumber || index} className="relative group">
            {/* Dot Node */}
            <div className="absolute -left-[23px] top-1 h-3.5 w-3.5 rounded-full bg-slate-900 border-2 border-indigo-400 group-hover:bg-indigo-500 group-hover:scale-125 transition-all" />

            <div className="bg-slate-950/80 border border-slate-800/80 hover:border-indigo-500/40 rounded-xl p-3.5 space-y-1 transition-all">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300">
                  Step {step.stepNumber || index + 1}
                </span>
                <h4 className="text-sm font-bold text-slate-100">{step.title}</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pl-1">
                {step.description}
              </p>
            </div>

            {index < diagram.steps.length - 1 && (
              <div className="flex justify-center my-1 text-indigo-500/50">
                <ArrowDown className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
