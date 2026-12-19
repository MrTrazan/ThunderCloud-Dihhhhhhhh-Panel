import {
    FileArchiveOutlineIcon,
    FileTextOutlineIcon,
    FolderOutlineIcon,
    LinkOutlineIcon,
} from '@/components/elements/HyperIcons';
import { encodePathSegments } from '@/helpers';
import { differenceInHours, format, formatDistanceToNow } from 'date-fns';
import React, { memo } from 'react';
import { FileObject } from '@/api/server/files/loadDirectory';
import FileDropdownMenu from '@/components/server/files/FileDropdownMenu';
import { ServerContext } from '@/state/server';
import { NavLink, useRouteMatch } from 'react-router-dom';
import tw from 'twin.macro';
import isEqual from 'react-fast-compare';
import SelectFileCheckbox from '@/components/server/files/SelectFileCheckbox';
import { usePermissions } from '@/plugins/usePermissions';
import { join } from 'pathe';
import { bytesToString } from '@/lib/formatters';
import styles from './style.module.css';

const Clickable: React.FC<{ file: FileObject }> = memo(({ file, children }) => {
    const [canRead] = usePermissions(['file.read']);
    const [canReadContents] = usePermissions(['file.read-content']);
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    const match = useRouteMatch();

    return (file.isFile && (!file.isEditable() || !canReadContents)) || (!file.isFile && !canRead) ? (
        <div className={styles.details}>{children}</div>
    ) : (
        <NavLink
            className={styles.details}
            to={`${match.url}${file.isFile ? '/edit' : ''}#${encodePathSegments(join(directory, file.name))}`}
        >
            {children}
        </NavLink>
    );
}, isEqual);

const FileObjectRow = ({ file }: { file: FileObject }) => (
    <div
        className={styles.file_row}
        key={file.name}
        onContextMenu={(e) => {
            e.preventDefault();
            window.dispatchEvent(
                new CustomEvent(`pterodactyl:files:ctx:${file.key}`, { detail: { x: e.clientX, y: e.clientY } })
            );
        }}
    >
        <SelectFileCheckbox name={file.name} />
        <Clickable file={file}>
            <div css={tw`flex-none ml-6 mr-4 pl-3 flex items-center`} style={{ color: file.isFile ? 'rgba(var(--hp-primary-rgb), 0.9)' : '#fbbf24' }}>
                {file.isFile ? (
                    file.isSymlink ? (
                        <LinkOutlineIcon size={17} />
                    ) : file.isArchiveType() ? (
                        <FileArchiveOutlineIcon size={17} />
                    ) : (
                        <FileTextOutlineIcon size={17} />
                    )
                ) : (
                    <FolderOutlineIcon size={17} />
                )}
            </div>
            <div css={tw`flex-1 truncate`}>{file.name}</div>
            {file.isFile && (
                <div css={tw`w-1/6 text-right mr-4 hidden sm:block`} style={{ color: '#a1a1aa', fontSize: '13.5px' }}>
                    {bytesToString(file.size)}
                </div>
            )}
            <div
                css={tw`w-1/5 text-right mr-4 hidden md:block`}
                style={{ color: '#a1a1aa', fontSize: '13.5px' }}
                title={file.modifiedAt.toString()}
            >
                {Math.abs(differenceInHours(file.modifiedAt, new Date())) > 48
                    ? format(file.modifiedAt, 'MMM do, yyyy h:mma')
                    : formatDistanceToNow(file.modifiedAt, { addSuffix: true })}
            </div>
            <span
                className={'hidden sm:inline-flex items-center flex-none mr-1'}
                style={{
                    padding: '2.5px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    backgroundColor: file.isFile ? 'rgba(59, 130, 246, 0.14)' : 'rgba(245, 158, 11, 0.14)',
                    border: file.isFile ? '1px solid rgba(59, 130, 246, 0.35)' : '1px solid rgba(245, 158, 11, 0.35)',
                    color: file.isFile ? '#60a5fa' : '#fbbf24',
                }}
            >
                {file.isFile ? 'File' : 'Directory'}
            </span>
        </Clickable>
        <FileDropdownMenu file={file} />
    </div>
);

export default memo(FileObjectRow, (prevProps, nextProps) => {
    /* eslint-disable @typescript-eslint/no-unused-vars */
    const { isArchiveType, isEditable, ...prevFile } = prevProps.file;
    const { isArchiveType: nextIsArchiveType, isEditable: nextIsEditable, ...nextFile } = nextProps.file;
    /* eslint-enable @typescript-eslint/no-unused-vars */

    return isEqual(prevFile, nextFile);
});
