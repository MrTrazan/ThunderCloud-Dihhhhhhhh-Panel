import React from 'react';
import { faCog } from '@fortawesome/free-solid-svg-icons';
import { SettingsOutlineIcon } from '@/components/elements/HyperIcons';
import TitledGreyBox from '@/components/elements/TitledGreyBox';
import { ServerContext } from '@/state/server';
import { useStoreState } from 'easy-peasy';
import RenameServerBox from '@/components/server/settings/RenameServerBox';
import FlashMessageRender from '@/components/FlashMessageRender';
import Can from '@/components/elements/Can';
import ReinstallServerBox from '@/components/server/settings/ReinstallServerBox';
import tw from 'twin.macro';
import Input from '@/components/elements/Input';
import Label from '@/components/elements/Label';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import PageHeader from '@/components/elements/PageHeader';
import ServerHeaderBar from '@/components/server/ServerHeaderBar';
import isEqual from 'react-fast-compare';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { ip } from '@/lib/formatters';

export default () => {
    const username = useStoreState((state) => state.user.data!.username);
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const node = ServerContext.useStoreState((state) => state.server.data!.node);
    const sftp = ServerContext.useStoreState((state) => state.server.data!.sftpDetails, isEqual);

    return (
        <ServerContentBlock title={'Settings'}>
            <PageHeader
                icon={<SettingsOutlineIcon size={17} />}
                title={'Server Settings'}
                subtitle={'Configure server details, access SFTP, and manage server settings.'}
            />
            <ServerHeaderBar />
            <FlashMessageRender byKey={'settings'} css={tw`mb-4`} />

            <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                <div style={{ display: 'grid', gap: '20px', alignContent: 'start' }}>
                    <Can action={'file.sftp'}>
                        <TitledGreyBox title={'SFTP Details'} icon={faCog}>
                            <div>
                                <Label>Server Address</Label>
                                <CopyOnClick text={`sftp://${ip(sftp.ip)}:${sftp.port}`}>
                                    <Input type={'text'} value={`sftp://${ip(sftp.ip)}:${sftp.port}`} readOnly />
                                </CopyOnClick>
                            </div>
                            <div css={tw`mt-5`}>
                                <Label>Username</Label>
                                <CopyOnClick text={`${username}.${id}`}>
                                    <Input type={'text'} value={`${username}.${id}`} readOnly />
                                </CopyOnClick>
                            </div>
                            <div
                                style={{
                                    marginTop: '18px',
                                    padding: '12px 14px',
                                    borderRadius: '10px',
                                    backgroundColor: 'rgba(var(--hp-primary-rgb), 0.08)',
                                    border: '1px solid rgba(var(--hp-primary-rgb), 0.35)',
                                    display: 'grid',
                                    gap: '10px',
                                }}
                            >
                                <p style={{ fontSize: '12px', color: '#e4e4e7', margin: 0 }}>
                                    Your SFTP password is the same as the password you use to access this panel.
                                </p>
                                <div>
                                    <a
                                        href={`sftp://${username}.${id}@${ip(sftp.ip)}:${sftp.port}`}
                                        className={'hp-btn-white'}
                                    >
                                        Launch SFTP
                                    </a>
                                </div>
                            </div>
                        </TitledGreyBox>
                    </Can>

                    <TitledGreyBox title={'Support Information'}>
                        <div css={tw`flex items-center justify-between text-sm`}>
                            <p style={{ color: '#e4e4e7', margin: 0 }}>Node</p>
                            <span className={'hp-chip'}>{node}</span>
                        </div>
                        <CopyOnClick text={uuid}>
                            <div css={tw`flex items-center justify-between mt-3 text-sm cursor-pointer`}>
                                <p style={{ color: '#e4e4e7', margin: 0 }}>Server ID</p>
                                <code className={'hp-chip hp-mask'}>{uuid}</code>
                            </div>
                        </CopyOnClick>
                    </TitledGreyBox>
                </div>

                <div style={{ display: 'grid', gap: '20px', alignContent: 'start' }}>
                    <Can action={'settings.rename'}>
                        <RenameServerBox />
                    </Can>
                    <Can action={'settings.reinstall'}>
                        <ReinstallServerBox />
                    </Can>
                </div>
            </div>
        </ServerContentBlock>
    );
};
