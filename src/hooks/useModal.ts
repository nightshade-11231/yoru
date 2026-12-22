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

		const handleKey = (event: KeyboardEvent) => {
			if (ref.current && event.key === "Escape") {
				close();
			}
		};

		document.addEventListener("mousedown", handleClick);
		document.addEventListener("keydown", handleKey);

		return () => {
			document.removeEventListener("mousedown", handleClick);
			document.removeEventListener("keydown", handleKey);
		};
	}, [isOpen]);

	return { isOpen, open, close, ref };
};
