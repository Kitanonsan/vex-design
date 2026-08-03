"use client";
import React from "react";
import CodeMirrorCore from "./CodeMirrorCore";

export default function ConditionStatement({
  expression,
  setExpression,
  className,
  codeClassName,
  fontSize,
  parameterVariables,
  edgeVariable,
  portVariables,
}: {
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
  );
}
