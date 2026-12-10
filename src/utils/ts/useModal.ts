import { useEffect, useRef, useState } from "react";

export const useModal = () => {
  const [isOpen, setOpen] = useState(false);

  const close = () => setOpen(false);
  const open = () => setOpen(true);

  const ref = useRef<HTMLElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: it's just not standard m8
  useEffect(() => {
    if (!isOpen) return;

    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        close();
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  return { isOpen, open, close, ref };
};
