import { Server } from '@/api/server/getServer';
import { getHyperPrefs } from '@/lib/thundercloud';

export const MC_BANNER_URL = '/themes/thundercloud/images/mc-banner.jpg';
export const MC_ICON_URL = '/themes/thundercloud/images/mc-icon.jpg';

const MC_PATTERNS = [
    /minecraft/i,
    /\bmc\b/i,
    /\bsmp\b/i,
    /paper/i,
    /spigot/i,
    /purpur/i,
    /bungee/i,
    /velocity/i,
    /waterfall/i,
    /forge/i,
    /fabric/i,
    /neoforge/i,
    /bukkit/i,
    /folia/i,
    /pufferfish/i,
    /quilt/i,
    /bedrock/i,
    /pocketmine/i,
    /nukkit/i,
    /vanilla/i,
    /survival/i,
    /skyblock/i,
    /lobby/i,
    /proxy/i,
    /eula/i,
    /\.jar\b/i,
    /yolks:java/i,
];

export function isMinecraftServer(server: Server): boolean {
    const haystack = [
        server.name || '',
        server.description || '',
        server.invocation || '',
        server.dockerImage || '',
        (server.eggFeatures || []).join(' '),
        (server.variables || []).map((v) => `${v.name} ${v.envVariable} ${v.serverValue}`).join(' '),
    ].join(' ');

    return MC_PATTERNS.some((re) => re.test(haystack));
}

export function getServerBadgeLabel(server: Server): string {
    const text = `${server.name || ''} ${server.description || ''} ${server.invocation || ''} ${server.dockerImage || ''}`.toLowerCase();
    if (text.includes('bungee')) return 'BUNGEECORD';
    if (text.includes('velocity')) return 'VELOCITY';
    if (text.includes('waterfall')) return 'WATERFALL';
    if (text.includes('purpur')) return 'PURPUR';
    if (text.includes('paper')) return 'PAPER';
    if (text.includes('pufferfish')) return 'PUFFERFISH';
    if (text.includes('folia')) return 'FOLIA';
    if (text.includes('spigot')) return 'SPIGOT';
    if (text.includes('neoforge')) return 'NEOFORGE';
    if (text.includes('forge')) return 'FORGE';
    if (text.includes('fabric')) return 'FABRIC';
    if (text.includes('quilt')) return 'QUILT';
    if (text.includes('bedrock') || text.includes('pocketmine') || text.includes('nukkit')) return 'BEDROCK';
    if (isMinecraftServer(server)) return 'MINECRAFT';
    return (server.node || 'SERVER').toUpperCase();
}

export function getServerBannerUrl(server: Server): string | null {
    const prefs = getHyperPrefs();
    const custom = prefs.serverBanners?.[server.uuid] || prefs.serverBanners?.[server.id];
    if (custom && custom.trim()) return custom.trim();
    if (isMinecraftServer(server)) return MC_BANNER_URL;
    return null;
}

export function getServerIconUrl(server: Server): string | null {
    const prefs = getHyperPrefs();
    const custom = prefs.serverBanners?.[server.uuid] || prefs.serverBanners?.[server.id];
    if (custom && custom.trim()) return custom.trim();
    if (isMinecraftServer(server)) return MC_ICON_URL;
    return null;
}
