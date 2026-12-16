import React from 'react';
import { Link } from 'react-router-dom';
import TitledGreyBox from '@/components/elements/TitledGreyBox';
import { useThunderCloudPrefs } from '@/lib/thundercloud';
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
import isEqual from 'react-fast-compare';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { ip } from '@/lib/formatters';
import { Button } from '@/components/elements/button/index';

export default () => {
    const [prefs, updatePrefs] = useThunderCloudPrefs();
    const username = useStoreState((state) => state.user.data!.username);
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const node = ServerContext.useStoreState((state) => state.server.data!.node);
    const sftp = ServerContext.useStoreState((state) => state.server.data!.sftpDetails, isEqual);

    return (
        <ServerContentBlock title={'Settings'}>
            <FlashMessageRender byKey={'settings'} css={tw`mb-4`} />
            <div css={tw`md:flex`}>
                <div css={tw`w-full md:flex-1 md:mr-10`}>
                    <Can action={'file.sftp'}>
                        <TitledGreyBox title={'SFTP Details'} css={tw`mb-6 md:mb-10`}>
                            <div>
                                <Label>Server Address</Label>
                                <CopyOnClick text={`sftp://${ip(sftp.ip)}:${sftp.port}`}>
                                    <Input type={'text'} value={`sftp://${ip(sftp.ip)}:${sftp.port}`} readOnly />
                                </CopyOnClick>
                            </div>
                            <div css={tw`mt-6`}>
                                <Label>Username</Label>
                                <CopyOnClick text={`${username}.${id}`}>
                                    <Input type={'text'} value={`${username}.${id}`} readOnly />
                                </CopyOnClick>
                            </div>
                            <div css={tw`mt-6 flex items-center`}>
                                <div css={tw`flex-1`}>
                                    <div css={tw`border-l-4 border-cyan-500 p-3`}>
                                        <p css={tw`text-xs text-neutral-200`}>
                                            Your SFTP password is the same as the password you use to access this panel.
                                        </p>
                                    </div>
                                </div>
                                <div css={tw`ml-4`}>
                                    <a href={`sftp://${username}.${id}@${ip(sftp.ip)}:${sftp.port}`}>
                                        <Button.Text variant={Button.Variants.Secondary}>Launch SFTP</Button.Text>
                                    </a>
                                </div>
                            </div>
                        </TitledGreyBox>
                    </Can>
                    <TitledGreyBox title={'Debug Information'} css={tw`mb-6 md:mb-10`}>
                        <div css={tw`flex items-center justify-between text-sm`}>
                            <p>Node</p>
                            <code css={tw`font-mono bg-neutral-900 rounded py-1 px-2`}>{node}</code>
                        </div>
                        <CopyOnClick text={uuid}>
                            <div css={tw`flex items-center justify-between mt-2 text-sm`}>
                                <p>Server ID</p>
                                <code css={tw`font-mono bg-neutral-900 rounded py-1 px-2`}>{uuid}</code>
                            </div>
                        </CopyOnClick>
                    </TitledGreyBox>
                </div>
                <div css={tw`w-full mt-6 md:flex-1 md:mt-0`}>
                    <Can action={'settings.rename'}>
                        <div css={tw`mb-6 md:mb-10`}>
                            <RenameServerBox />
                        </div>
                    </Can>
                    <Can action={'settings.reinstall'}>
                        <ReinstallServerBox />
                    </Can>
                    <TitledGreyBox title={'Appearance'} css={tw`mt-6 md:mt-10`}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                {(['red', 'blue'] as const).map((color) => (
                                    <button
                                        key={color}
                                        type={'button'}
                                        onClick={() => updatePrefs({ theme: color })}
                                        style={{
                                            padding: '5px 12px',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 500,
                                            textTransform: 'capitalize',
                                            border: prefs.theme === color ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border-strong)',
                                            background: prefs.theme === color ? 'var(--tc-accent-soft)' : 'var(--tc-bg-elevated)',
                                            color: prefs.theme === color ? 'var(--tc-text)' : 'var(--tc-text-secondary)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {color}
                                    </button>
                                ))}
                                <button
                                    type={'button'}
                                    onClick={() => updatePrefs({ privacyMode: !prefs.privacyMode })}
                                    style={{
                                        padding: '5px 12px',
                                        borderRadius: '6px',
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        border: prefs.privacyMode ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border-strong)',
                                        background: prefs.privacyMode ? 'var(--tc-accent-soft)' : 'var(--tc-bg-elevated)',
                                        color: prefs.privacyMode ? 'var(--tc-text)' : 'var(--tc-text-secondary)',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Privacy {prefs.privacyMode ? 'On' : 'Off'}
                                </button>
                            </div>
                            <Link
                                to={'/account/appearance'}
                                style={{ fontSize: '12px', color: 'var(--tc-accent-400)', textDecoration: 'none' }}
                            >
                                All settings &rarr;
                            </Link>
                        </div>
                    </TitledGreyBox>
                </div>
            </div>
        </ServerContentBlock>
    );
};
