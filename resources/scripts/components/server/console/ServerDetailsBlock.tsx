import React, { useEffect, useMemo, useState } from 'react';
import {
    ClockOutlineIcon,
    CpuOutlineIcon,
    HardDriveOutlineIcon,
    MemoryOutlineIcon,
    NetworkOutlineIcon,
    WifiOutlineIcon,
} from '@/components/elements/HyperIcons';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import { ServerContext } from '@/state/server';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import UptimeDuration from '@/components/server/UptimeDuration';
import StatBlock from '@/components/server/console/StatBlock';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import { capitalize } from '@/lib/strings';

type Stats = Record<'memory' | 'cpu' | 'disk' | 'uptime' | 'rx' | 'tx', number>;

const Limit = ({ limit, children }: { limit: string | null; children: React.ReactNode }) => (
    <>
        {children}
        <span style={{ marginLeft: '5px', color: '#a1a1aa', fontSize: '72%', fontWeight: 500 }}>
            / {limit || <>&infin;</>}
        </span>
    </>
);

const ServerDetailsBlock = ({ className }: { className?: string }) => {
    const [stats, setStats] = useState<Stats>({ memory: 0, cpu: 0, disk: 0, uptime: 0, tx: 0, rx: 0 });

    const status = ServerContext.useStoreState((state) => state.status.value);
    const connected = ServerContext.useStoreState((state) => state.socket.connected);
    const instance = ServerContext.useStoreState((state) => state.socket.instance);
    const limits = ServerContext.useStoreState((state) => state.server.data!.limits);

    const textLimits = useMemo(
        () => ({
            cpu: limits?.cpu ? `${limits.cpu}%` : null,
            memory: limits?.memory ? bytesToString(mbToBytes(limits.memory)) : null,
            disk: limits?.disk ? bytesToString(mbToBytes(limits.disk)) : null,
        }),
        [limits]
    );

    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((a) => a.isDefault);
        return !match ? 'n/a' : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    useEffect(() => {
        if (!connected || !instance) return;
        instance.send(SocketRequest.SEND_STATS);
    }, [instance, connected]);

    useWebsocketEvent(SocketEvent.STATS, (data) => {
        try {
            const parsed = JSON.parse(data);
            setStats({
                memory: parsed.memory_bytes,
                cpu: parsed.cpu_absolute,
                disk: parsed.disk_bytes,
                tx: parsed.network.tx_bytes,
                rx: parsed.network.rx_bytes,
                uptime: parsed.uptime || 0,
            });
        } catch {
            // ignore
        }
    });

    return (
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${className || ''}`}>
            <StatBlock icon={<WifiOutlineIcon size={16} />} title={'Address'} copyOnClick={allocation}>
                {allocation}
            </StatBlock>
            <StatBlock icon={<ClockOutlineIcon size={16} />} title={'Uptime'}>
                {status === null ? (
                    'Offline'
                ) : stats.uptime > 0 ? (
                    <UptimeDuration uptime={stats.uptime / 1000} />
                ) : (
                    capitalize(status)
                )}
            </StatBlock>
            <StatBlock icon={<CpuOutlineIcon size={16} />} title={'CPU Load'}>
                {status === 'offline' ? (
                    <span style={{ color: '#a1a1aa' }}>Offline</span>
                ) : (
                    <Limit limit={textLimits.cpu}>{stats.cpu.toFixed(2)}%</Limit>
                )}
            </StatBlock>
            <StatBlock icon={<MemoryOutlineIcon size={16} />} title={'Memory'}>
                {status === 'offline' ? (
                    <span style={{ color: '#a1a1aa' }}>Offline</span>
                ) : (
                    <Limit limit={textLimits.memory}>{bytesToString(stats.memory)}</Limit>
                )}
            </StatBlock>
            <StatBlock icon={<HardDriveOutlineIcon size={16} />} title={'DISK'}>
                <Limit limit={textLimits.disk}>{bytesToString(stats.disk)}</Limit>
            </StatBlock>
            <StatBlock icon={<NetworkOutlineIcon size={16} />} title={'Network In / Out'}>
                {status === 'offline' ? (
                    <span style={{ color: '#a1a1aa' }}>Offline</span>
                ) : (
                    <>
                        {bytesToString(stats.rx)}
                        <span style={{ margin: '0 4px', color: '#737373' }}>/</span>
                        {bytesToString(stats.tx)}
                    </>
                )}
            </StatBlock>
        </div>
    );
};

export default ServerDetailsBlock;
