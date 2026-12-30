import { Bug } from "@icons-d2/react/vadivam";
import { motion } from "motion/react";

type ModalErrorProps = {
	error: string;
	onClose: () => void;
};

export const ErrorModal = ({ error, onClose }: ModalErrorProps) => (
	<motion.button
		initial={{ opacity: 0 }}
		animate={{ opacity: 1 }}
		exit={{ opacity: 0 }}
		type="button"
		onClick={onClose}
		className="flex flex-col gap-4 justify-center items-center w-full h-screen bg-neutral-950/50 backdrop-blur-lg absolute top-0 left-0 z-50"
	>
		<Bug size={60}></Bug>
		<div className="flex flex-col gap-1 text-center">
			<h1 className="text-2xl font-bold">Yoru encountered an error.</h1>
			<p>{error}</p>
		</div>
	</motion.button>
);
