import React from "react";

interface TreeNodeProps {
  key?: string;
  label: string;
  children: Record<string, any>;
  depth?: number;
}

export default function TreeNode({ label, children, depth = 0 }: TreeNodeProps) {
  const childKeys = Object.keys(children);

  return (
    <div className="flex flex-col ml-8 relative mt-1.5 mb-1.5">
      {/* Connector lines */}
      {depth > 0 && (
        <div className="absolute -left-5 top-0 bottom-3 w-5 border-l-2 border-b-2 border-slate-200 rounded-bl-lg pointer-events-none" />
      )}

      <div className="flex items-center gap-2 py-1">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold text-xs shadow-xs hover:scale-110 transition-transform">
          {label}
        </div>
        
        {childKeys.length > 0 && (
          <span className="text-[10px] text-indigo-400 font-mono font-medium tracking-wide">
            ({childKeys.length} subnode{childKeys.length > 1 ? "s" : ""})
          </span>
        )}
      </div>

      {childKeys.length > 0 && (
        <div className="flex flex-col pl-1.5">
          {childKeys.map((childKey) => (
            <TreeNode
              key={childKey}
              label={childKey}
              children={children[childKey]}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
