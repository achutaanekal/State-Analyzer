// adapters = thin framework bindings over the core API
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { trackStateChange } from "../../core";

export function useTrackedState<T>(
  initialValue: T,
  stateName: string,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState(initialValue);

  const setTrackedValue: Dispatch<SetStateAction<T>> = (nextValue) => {
    setValue((prevValue) => {
      const resolvedValue =
        typeof nextValue === "function"
          ? (nextValue as (value: T) => T)(prevValue)
          : nextValue;

      trackStateChange(stateName, prevValue, resolvedValue);
      return resolvedValue;
    });
  };

  return [value, setTrackedValue];
}
