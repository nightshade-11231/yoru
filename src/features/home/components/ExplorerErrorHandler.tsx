import {
	Cpu,
	FolderLock,
	FolderSearch,
	FolderX,
	StarX,
} from "@icons-d2/react/vadivam";
import type { ExplorerError } from "@/types/tauri";

export const ExplorerErrorHandler = ({
	explorerError,
}: {
	explorerError: ExplorerError;
}) => {
	switch (explorerError.kind) {
		case "missingSpecialDir":
			return (
				<div className="flex flex-col gap-4 items-center text-center">
					<StarX size={60}></StarX>
					<div className="flex flex-col gap-1">
						<h1 className="text-2xl font-bold">
							Yoru couldn't find your special directory.
						</h1>
						<p className="text-base text-ice/70">
							Location: {explorerError.payload}
						</p>
					</div>
				</div>
			);
		case "notFound":
			return (
				<div className="flex flex-col gap-4 items-center text-center">
					<FolderSearch size={60}></FolderSearch>
					<div className="flex flex-col gap-1">
						<h1 className="text-2xl font-bold">
							Yoru couldn't find your directory.
						</h1>
						<p className="text-base text-ice/70">
							Location: {explorerError.payload}
						</p>
					</div>
				</div>
			);
		case "notADir":
			return (
				<div className="flex flex-col gap-4 items-center text-center">
					<FolderX size={60}></FolderX>
					<div className="flex flex-col gap-1">
						<h1 className="text-2xl font-bold">
							Yoru can't list the contents because this isn't a folder!
						</h1>
						<p className="text-base text-ice/70">
							Location: {explorerError.payload}
						</p>
					</div>
				</div>
			);
		case "permissionDenied":
			return (
				<div className="flex flex-col gap-4 items-center text-center">
					<FolderLock size={60}></FolderLock>
					<div className="flex flex-col gap-1">
						<h1 className="text-2xl font-bold">
							Permission denied trying to access this folder.
						</h1>
						<p className="text-base text-ice/70">
							Can't list {explorerError.payload.path}:{" "}
							{explorerError.payload.reason}
						</p>
					</div>
				</div>
			);
		case "io":
			return (
				<div className="flex flex-col gap-4 items-center text-center">
					<Cpu size={60}></Cpu>
					<div className="flex flex-col gap-1">
						<h1 className="text-2xl font-bold">
							I/O (Input/Output) error occured.
						</h1>
						<p className="text-base text-ice/70">
							Can't list {explorerError.payload.path}:{" "}
							{explorerError.payload.reason}
						</p>
					</div>
				</div>
			);
	}
};
