export const FLOAT_REGEX = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export const isFloat = (text: string) => {
  if (text === "") return false;
  return FLOAT_REGEX.test(text);
};

export const INT_REGEX = /^-?\d+$/;

export const isInt = (text: string) => {
  if (text === "") return false;
  return INT_REGEX.test(text);
};

export const IDENTIFIER_REGEX = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

export const isVariableName = (text: string) => {
  if (text === "") return false;
  return IDENTIFIER_REGEX.test(text);
};
