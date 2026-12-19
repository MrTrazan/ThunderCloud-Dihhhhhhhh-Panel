import React, { memo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisH } from '@fortawesome/free-solid-svg-icons';
import {
    ArrowLeftOutlineIcon,
    CopyOutlineIcon,
    DownloadOutlineIcon,
    FileArchiveOutlineIcon,
    LockOutlineIcon,
    PencilOutlineIcon,
    TrashOutlineIcon,
} from '@/components/elements/HyperIcons';
import RenameFileModal from '@/components/server/files/RenameFileModal';
import { ServerContext } from '@/state/server';
import { join } from 'pathe';
import deleteFiles from '@/api/server/files/deleteFiles';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import copyFile from '@/api/server/files/copyFile';
import Can from '@/components/elements/Can';
import getFileDownloadUrl from '@/api/server/files/getFileDownloadUrl';
import useFlash from '@/plugins/useFlash';
import tw from 'twin.macro';
import { FileObject } from '@/api/server/files/loadDirectory';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import DropdownMenu from '@/components/elements/DropdownMenu';
import styled from 'styled-components/macro';
import useEventListener from '@/plugins/useEventListener';
import compressFiles from '@/api/server/files/compressFiles';
import decompressFiles from '@/api/server/files/decompressFiles';
import isEqual from 'react-fast-compare';
import ChmodFileModal from '@/components/server/files/ChmodFileModal';
import { Dialog } from '@/components/elements/dialog';

type ModalType = 'rename' | 'move' | 'chmod';

const StyledRow = styled.button<{ $danger?: boolean }>`
    width: 100%;
    padding: 9px 11px;
    display: flex;
    align-items: center;
    gap: 11px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: ${(props) => (props.$danger ? '#f87171' : '#e4e4e7')};
    font-size: 14.5px;
    font-weight: 450;
    text-align: left;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;

    &:hover {
        background-color: ${(props) =>
            props.$danger ? 'rgba(239, 68, 68, 0.14)' : 'rgba(var(--hp-primary-rgb), 0.14)'};
        color: ${(props) => (props.$danger ? '#fca5a5' : '#ffffff')};
    }

    & svg {
        color: ${(props) => (props.$danger ? '#f87171' : '#a1a1aa')};
        transition: color 140ms ease;
    }

    &:hover svg {
        color: ${(props) => (props.$danger ? '#fca5a5' : 'var(--hp-primary)')};
    }
`;

interface RowProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    title: string;
    $danger?: boolean;
}

const Row = ({ icon, title, ...props }: RowProps) => (
    <StyledRow type={'button'} {...props}>
        <span style={{ width: '16px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
        </span>
        <span>{title}</span>
    </StyledRow>
);

const FileDropdownMenu = ({ file }: { file: FileObject }) => {
    const onClickRef = useRef<DropdownMenu>(null);
    const [showSpinner, setShowSpinner] = useState(false);
    const [modal, setModal] = useState<ModalType | null>(null);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { mutate } = useFileManagerSwr();
    const { clearAndAddHttpError, clearFlashes } = useFlash();
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    useEventListener(`pterodactyl:files:ctx:${file.key}`, (e: CustomEvent) => {
        if (onClickRef.current) {
            onClickRef.current.triggerMenu(e.detail);
        }
    });

    const doDeletion = () => {
        clearFlashes('files');

        // For UI speed, immediately remove the file from the listing before calling the deletion function.
        // If the delete actually fails, we'll fetch the current directory contents again automatically.
        mutate((files) => files.filter((f) => f.key !== file.key), false);

        deleteFiles(uuid, directory, [file.name]).catch((error) => {
            mutate();
            clearAndAddHttpError({ key: 'files', error });
        });
    };

    const doCopy = () => {
        setShowSpinner(true);
        clearFlashes('files');

        copyFile(uuid, join(directory, file.name))
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .then(() => setShowSpinner(false));
    };

    const doDownload = () => {
        setShowSpinner(true);
        clearFlashes('files');

        getFileDownloadUrl(uuid, join(directory, file.name))
            .then((url) => {
                // @ts-expect-error this is valid
                window.location = url;
            })
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .then(() => setShowSpinner(false));
    };

    const doArchive = () => {
        setShowSpinner(true);
        clearFlashes('files');

        compressFiles(uuid, directory, [file.name])
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .then(() => setShowSpinner(false));
    };

    const doUnarchive = () => {
        setShowSpinner(true);
        clearFlashes('files');

        decompressFiles(uuid, directory, file.name)
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .then(() => setShowSpinner(false));
    };

    return (
        <>
            <Dialog.Confirm
                open={showConfirmation}
                onClose={() => setShowConfirmation(false)}
                title={`Delete ${file.isFile ? 'File' : 'Directory'}`}
                confirm={'Delete'}
                onConfirmed={doDeletion}
            >
                You will not be able to recover the contents of&nbsp;
                <span className={'font-semibold text-gray-50'}>{file.name}</span> once deleted.
            </Dialog.Confirm>
            {modal ? (
                modal === 'chmod' ? (
                    <ChmodFileModal
                        visible
                        appear
                        files={[{ file: file.name, mode: file.modeBits }]}
                        onDismissed={() => setModal(null)}
                    />
                ) : (
                    <RenameFileModal
                        visible
                        appear
                        files={[file.name]}
                        useMoveTerminology={modal === 'move'}
                        onDismissed={() => setModal(null)}
                    />
                )
            ) : null}
            <SpinnerOverlay visible={showSpinner} fixed size={'large'} />
            <DropdownMenu
                ref={onClickRef}
                renderToggle={(onClick) => (
                    <button
                        type={'button'}
                        aria-label={'File actions'}
                        css={tw`px-4 py-2 text-neutral-300 hover:text-white transition-colors duration-150 bg-transparent border-0 cursor-pointer`}
                        onClick={onClick}
                    >
                        <FontAwesomeIcon icon={faEllipsisH} />
                    </button>
                )}
            >
                <Can action={'file.update'}>
                    <Row onClick={() => setModal('rename')} icon={<PencilOutlineIcon size={15} />} title={'Rename'} />
                    <Row onClick={() => setModal('move')} icon={<ArrowLeftOutlineIcon size={15} />} title={'Move'} />
                </Can>
                {file.isFile && (
                    <Can action={'file.create'}>
                        <Row onClick={doCopy} icon={<CopyOutlineIcon size={15} />} title={'Copy'} />
                    </Can>
                )}
                <Can action={'file.update'}>
                    <Row onClick={() => setModal('chmod')} icon={<LockOutlineIcon size={15} />} title={'Permissions'} />
                </Can>
                {file.isArchiveType() ? (
                    <Can action={'file.create'}>
                        <Row onClick={doUnarchive} icon={<FileArchiveOutlineIcon size={15} />} title={'Unarchive'} />
                    </Can>
                ) : (
                    <Can action={'file.archive'}>
                        <Row onClick={doArchive} icon={<FileArchiveOutlineIcon size={15} />} title={'Compress'} />
                    </Can>
                )}
                {file.isFile && (
                    <Row onClick={doDownload} icon={<DownloadOutlineIcon size={15} />} title={'Download'} />
                )}
                <Can action={'file.delete'}>
                    <Row
                        onClick={() => setShowConfirmation(true)}
                        icon={<TrashOutlineIcon size={15} />}
                        title={'Delete'}
                        $danger
                    />
                </Can>
            </DropdownMenu>
        </>
    );
};

export default memo(FileDropdownMenu, isEqual);
