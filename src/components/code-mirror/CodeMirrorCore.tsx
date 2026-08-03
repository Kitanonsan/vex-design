"use client";
import React, { useCallback, useMemo, useState } from "react";
import ReactCodeMirror from "@uiw/react-codemirror";
import {
  drawSelection,
  EditorView,
  highlightSpecialChars,
  keymap,
} from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import type { Extension } from "@codemirror/state";

import {
  history,
  defaultKeymap,
  historyKeymap,
  indentMore,
  insertTab,
} from "@codemirror/commands";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import {
  closeBrackets,
  closeBracketsKeymap,
  autocompletion,
  completionKeymap,
  CompletionContext,
  completionStatus,
  acceptCompletion,
} from "@codemirror/autocomplete";
import { Prec } from "@codemirror/state";

const MATH_FUNCTIONS = [
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "atan2",
  "sinh",
  "cosh",
  "tanh",
  "log",
  "log2",
  "log10",
  "exp",
  "sqrt",
  "cbrt",
  "abs",
  "ceil",
  "floor",
  "round",
  "min",
  "max",
  "mod",
  "pow",
];

const MATH_CONSTANTS = ["pi", "e"];

const BASE_EXTENSIONS: Extension[] = [
  closeBrackets(),
  bracketMatching(),

  Prec.highest(
    keymap.of([
      {
        key: "Tab",
        preventDefault: true,
        run: (view) => {
          if (completionStatus(view.state) !== null) {
            return acceptCompletion(view);
          }

          const trans = view.state.update(view.state.replaceSelection("\t"), {
            scrollIntoView: true,
          });
          view.dispatch(trans);
          return true;
        },
      },
    ]),
  ),

  keymap.of([...historyKeymap, ...closeBracketsKeymap, ...completionKeymap]),

  EditorView.lineWrapping,
];

interface CodeMirrorCoreProps {
  value: string;
  setValue: (value: string) => void;
  fontSize?: string;
  parameterVariables?: string[];
  edgeVariable?: string;
  portVariables?: string[];
  previousParameter?: boolean;
  className?: string;
}

function CodeMirrorCoreComponent({
  value,
  setValue,
  fontSize = "14px",
  parameterVariables = [],
  edgeVariable,
  portVariables = [],
  previousParameter = false,
  className = "",
}: CodeMirrorCoreProps) {
  const extensions = useMemo(() => {
    const options = [
      ...MATH_FUNCTIONS.map((fn) => ({
        label: fn,
        type: "function",
        detail: "math",
        boost: 1,
      })),

      ...MATH_CONSTANTS.map((c) => ({
        label: c,
        type: "constant",
        detail: "math",
        boost: 1,
      })),

      ...parameterVariables.map((p) => ({
        label: p,
        type: "variable",
        detail: "parameter",
        boost: 10,
      })),

      ...(edgeVariable
        ? [
            {
              label: edgeVariable,
              type: "variable",
              detail: "edge",
              boost: 15,
            },
          ]
        : []),

      ...portVariables.map((p) => ({
        label: p,
        type: "variable",
        detail: "port",
        boost: 8,
      })),

      ...portVariables.flatMap((port) =>
        parameterVariables.map((parameter) => ({
          label: `${port}.${parameter}`,
          type: "variable",
          boost: 9,
        })),
      ),

      ...(previousParameter
        ? [
            {
              label: "prev",
              type: "variable",
              boost: 15,
            },
            ...parameterVariables.map((parameter) => ({
              label: `prev.${parameter}`,
              type: "variable",
              boost: 9,
            })),
          ]
        : []),
    ];

    const autoCompletion = [
      autocompletion({
        override: [
          (context: CompletionContext) => {
            const word = context.matchBefore(/[\w.]+/);
            if (!word || (word.from === word.to && !context.explicit))
              return null;
            return {
              from: word.from,
              options: options.filter((o) => o.label.startsWith(word.text)),
            };
          },
        ],
      }),
    ];

    return [
      ...BASE_EXTENSIONS,
      ...autoCompletion,
      ...[
        EditorView.theme({
          "&": { fontSize: fontSize },
          "&.cm-focused": { outline: "none" },
        }),
      ],
    ];
  }, [
    parameterVariables,
    edgeVariable,
    portVariables,
    previousParameter,
    fontSize,
  ]);

  return (
    <ReactCodeMirror
      className={className}
      value={value}
      onChange={(val) => {
        setValue(val);
      }}
      basicSetup={false}
      extensions={extensions}
    />
  );
}

const arePropsEqual = (
  prevProps: CodeMirrorCoreProps,
  nextProps: CodeMirrorCoreProps,
): boolean => {
  return Boolean(
    prevProps.value === nextProps.value &&
    prevProps.fontSize === nextProps.fontSize &&
    prevProps.edgeVariable === nextProps.edgeVariable &&
    prevProps.previousParameter === nextProps.previousParameter &&
    prevProps.className === nextProps.className &&
    prevProps.parameterVariables?.length ===
      nextProps.parameterVariables?.length &&
    prevProps.parameterVariables?.every(
      (val, index) => val === nextProps.parameterVariables?.[index],
    ) &&
    prevProps.portVariables?.length === nextProps.portVariables?.length &&
    prevProps.portVariables?.every(
      (val, index) => val === nextProps.portVariables?.[index],
    ),
  );
};

const CodeMirrorCore = React.memo(CodeMirrorCoreComponent, arePropsEqual);

export default CodeMirrorCore;
