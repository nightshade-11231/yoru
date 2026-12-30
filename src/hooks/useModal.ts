import { useEffect, useRef, useState } from "react";

export const useModal = () => {
	const [isOpen, setOpen] = useState(false);

	const close = () => setOpen(false);
	const open = () => setOpen(true);
	const toggle = () => setOpen((prev) => !prev);

	const modalRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: only isOpen is needed
	useEffect(() => {
		if (!isOpen) return;

		const handleClick = (event: MouseEvent) => {
			if (
				modalRef.current &&
				!modalRef.current.contains(event.target as Node) &&
				buttonRef.current &&
				!buttonRef.current.contains(event.target as Node)
			) {
				close();
			}
		};

		const handleKey = (event: KeyboardEvent) => {
			if (modalRef.current && event.key === "Escape") {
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

	return { isOpen, open, close, modalRef, toggle, buttonRef };
};
