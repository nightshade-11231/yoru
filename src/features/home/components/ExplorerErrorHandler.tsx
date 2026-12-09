import type { ExplorerError } from '@/types/tauri'
import { MSIcon } from '@/utils/components/Icon'

export const ExplorerErrorHandler = ({
  explorerError
}: {
  explorerError: ExplorerError
}) => {
  switch (explorerError.kind) {
    case 'missingSpecialDir':
      return (
        <div className="flex flex-col gap-4">
          <MSIcon name="crisis_alert" size={56}></MSIcon>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">
              Yoru couldn't find your special directory.
            </h1>
            <p className="text-base font-neutral-200">
              {explorerError.payload}
            </p>
          </div>
        </div>
      )
    case 'notFound':
      return (
        <div className="flex flex-col gap-4">
          <MSIcon name="mood_bad" size={56}></MSIcon>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">
              Yoru couldn't find your directory.
            </h1>
            <p className="text-base font-neutral-200">
              {explorerError.payload}
            </p>
          </div>
        </div>
      )
    case 'notADir':
      return (
        <div className="flex flex-col gap-4">
          <MSIcon name="folder_off" size={56}></MSIcon>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">
              Yoru can't list the contents because this isn't a folder!
            </h1>
            <p className="text-base font-neutral-200">
              {explorerError.payload}
            </p>
          </div>
        </div>
      )
    case 'permissionDenied':
      return (
        <div className="flex flex-col gap-4">
          <MSIcon name="security" size={56}></MSIcon>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">
              Permission denied trying to access this folder.
            </h1>
            <p className="text-base font-neutral-200">
              Can't list {explorerError.payload.path}:{' '}
              {explorerError.payload.reason}
            </p>
          </div>
        </div>
      )
    case 'io':
      return (
        <div className="flex flex-col gap-4">
          <MSIcon name="input" size={56}></MSIcon>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">
              I/O (Input/Output) error occured.
            </h1>
            <p className="text-base font-neutral-200">
              Can't list {explorerError.payload.path}:{' '}
              {explorerError.payload.reason}
            </p>
          </div>
        </div>
      )
  }
}
