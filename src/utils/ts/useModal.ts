import { useEffect, useRef, useState } from "react";

export const useModal = () => {
	const [isOpen, setOpen] = useState(false);

	const close = () => setOpen(false);
	const open = () => setOpen(true);

	const ref = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: only isOpen is needed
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
