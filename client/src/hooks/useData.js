import { useEffect, useState } from "react";
import { api } from "../api";
export function useData(url, version = 0) {
  const [state, set] = useState({}),
    [retry, refresh] = useState(0);
  const key = [url, version, retry].join("|");
  useEffect(() => {
    let live = true;
    if (url)
      api
        .get(url)
        .then((data) => live && set({ key, data }))
        .catch((e) => live && set({ key, error: e.message }));
    return () => {
      live = false;
    };
  }, [key, url]);
  return {
    ...(state.key === key ? state : {}),
    retry: () => refresh(retry + 1),
  };
}
