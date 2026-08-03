import React from "react";
import KatexSymbol from "../katex/KatexSymbol";
import CodeMirrorCore from "./CodeMirrorCore";

export default function ParameterExpression({
  parameterSymbol,
  parameterVariableName,
  expression,
  setExpression,
  className,
  codeClassName,
  fontSize,
  parameterVariables,
  edgeVariable,
  portVariables,
}: {
  parameterSymbol: string;
  parameterVariableName: string;
  expression: string;
  setExpression: (value: string) => void;
  className?: string;
  codeClassName?: string;
  fontSize?: string;
  parameterVariables?: string[];
  edgeVariable?: string;
  portVariables?: string[];
}) {
  return (
    <div
      className={`h-auto w-full grid grid-cols-[10%_10%_10%_70%] ${className} items-center justity-item-center`}
    >
      {/* Parameter variable name */}
      <div className="p-2">
        <p className="text-center text-xs font-mono text-grey wrap-break-word opacity-80 select-none">
          [{parameterVariableName}]
        </p>
      </div>

      {/* Parameter symbol */}
      <div className="p-2 select-none">
        <KatexSymbol
          symbol={parameterSymbol}
          option={{ renderParagraph: true, className: "text-center" }}
        />
      </div>

      {/* Equal symbol */}
      <div>
        <p className="text-center select-none">=</p>
      </div>

      {/* Coding section */}
      <div className="border border-light-grey">
        <CodeMirrorCore
          value={expression}
          setValue={(value) => {
            setExpression(value);
          }}
          fontSize={fontSize}
          parameterVariables={parameterVariables}
          edgeVariable={edgeVariable}
          portVariables={portVariables}
          className={codeClassName}
        />
      </div>
    </div>
  );
}
