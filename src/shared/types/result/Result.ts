export type Result<T, E> =
  | { success: true; value: T }
  | { success: false; error: E };

export function success<T = void>(value?: T): Result<T, never> {
  return { success: true, value: value as T };
}

export function failure<E>(error: E): Result<never, E> {
  return { success: false, error };
}
