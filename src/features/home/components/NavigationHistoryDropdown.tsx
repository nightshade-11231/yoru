import { useState } from "react";

type NavigationHistoryDropdownProps = {
	navigationHistory: Array<string | null>;
	onSelectPath: (path: string | null) => void;
};

export const NavigationHistoryDropdown = ({
	navigationHistory,
	onSelectPath,
}: NavigationHistoryDropdownProps) => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div>
			<button
				type="button"
				aria-expanded={isOpen}
				aria-controls="navigation-history-list"
				onClick={() => setIsOpen((open) => !open)}
			>
				History
			</button>
			{isOpen && (
				<ul id="navigation-history-list">
					{navigationHistory.map((path, index) => (
						<li key={`${path ?? "home"}-${index}`}>
							<button
								type="button"
								onClick={() => {
									onSelectPath(path);
									setIsOpen(false);
								}}
							>
								{path ?? "Home"}
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};
