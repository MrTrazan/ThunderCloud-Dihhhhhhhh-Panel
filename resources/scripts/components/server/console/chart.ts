import {
    Chart as ChartJS,
    ChartData,
    ChartDataset,
    ChartOptions,
    Filler,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip as ChartTooltip,
} from 'chart.js';
import { DeepPartial } from 'ts-essentials';
import { useEffect, useState } from 'react';
import { deepmerge, deepmergeCustom } from 'deepmerge-ts';
import { hexToRgba } from '@/lib/helpers';
import { getHyperPrefs, lightenHex } from '@/lib/thundercloud';

function getAccentHex(variant: 'primary' | 'secondary' = 'primary'): string {
    const primary = getHyperPrefs().colors.primary;
    return variant === 'primary' ? primary : lightenHex(primary, 0.34);
}

function getAccentFill(variant: 'primary' | 'secondary' = 'primary'): string {
    const primary = getHyperPrefs().colors.primary;
    return hexToRgba(variant === 'primary' ? primary : lightenHex(primary, 0.25), variant === 'primary' ? 0.24 : 0.14);
}

ChartJS.register(LineElement, PointElement, Filler, LinearScale, ChartTooltip);

const options: ChartOptions<'line'> = {
    responsive: true,
    animation: false,
    interaction: {
        mode: 'index',
        intersect: false,
    },
    plugins: {
        legend: { display: false },
        title: { display: false },
        tooltip: {
            enabled: true,
            backgroundColor: 'rgba(14, 13, 12, 0.94)',
            borderColor: 'rgba(255, 255, 255, 0.14)',
            borderWidth: 1,
            titleColor: '#a1a1aa',
            bodyColor: '#ffffff',
            padding: 9,
            titleFont: { size: 12 },
            bodyFont: { size: 12.5 },
            displayColors: true,
            callbacks: {
                title: () => '',
            },
        },
    },
    layout: {
        padding: 0,
    },
    scales: {
        x: {
            min: 0,
            max: 19,
            type: 'linear',
            grid: {
                display: false,
                drawBorder: false,
            },
            ticks: {
                display: false,
            },
        },
        y: {
            min: 0,
            type: 'linear',
            grid: {
                display: true,
                color: 'rgba(255, 255, 255, 0.06)',
                drawBorder: false,
            },
            ticks: {
                display: true,
                count: 3,
                color: '#a1a1aa',
                font: {
                    family: 'Poppins, system-ui, sans-serif',
                    size: 12,
                    weight: '400',
                },
            },
        },
    },
    elements: {
        point: {
            radius: 0,
        },
        line: {
            tension: 0.22,
            borderWidth: 2,
        },
    },
};

function getOptions(opts?: DeepPartial<ChartOptions<'line'>> | undefined): ChartOptions<'line'> {
    return deepmerge(options, opts || {});
}

type ChartDatasetCallback = (value: ChartDataset<'line'>, index: number) => ChartDataset<'line'>;

function getEmptyData(label: string, sets = 1, callback?: ChartDatasetCallback | undefined): ChartData<'line'> {
    const next = callback || ((value) => value);

    return {
        labels: Array(20)
            .fill(0)
            .map((_, index) => index),
        datasets: Array(sets)
            .fill(0)
            .map((_, index) =>
                next(
                    {
                        fill: true,
                        label,
                        data: Array(20).fill(-5),
                        borderColor: getAccentHex('primary'),
                        backgroundColor: getAccentFill('primary'),
                    },
                    index
                )
            ),
    };
}

const merge = deepmergeCustom({ mergeArrays: false });

interface UseChartOptions {
    sets: number;
    options?: DeepPartial<ChartOptions<'line'>> | number | undefined;
    callback?: ChartDatasetCallback | undefined;
}

function useChart(label: string, opts?: UseChartOptions) {
    const chartOptions = getOptions(
        typeof opts?.options === 'number' ? { scales: { y: { min: 0, suggestedMax: opts.options } } } : opts?.options
    );
    const [data, setData] = useState(getEmptyData(label, opts?.sets || 1, opts?.callback));

    useEffect(() => {
        if (opts?.callback) return;
        const onPrefs = () => {
            setData((state) => ({
                ...state,
                datasets: state.datasets.map((ds, index) => ({
                    ...ds,
                    borderColor: getAccentHex(index === 0 ? 'primary' : 'secondary'),
                    backgroundColor: getAccentFill(index === 0 ? 'primary' : 'secondary'),
                })),
            }));
        };
        window.addEventListener('hyper:prefs', onPrefs);
        window.addEventListener('tc:prefs', onPrefs);
        return () => {
            window.removeEventListener('hyper:prefs', onPrefs);
            window.removeEventListener('tc:prefs', onPrefs);
        };
    }, []);

    const push = (items: number | null | (number | null)[]) =>
        setData((state) =>
            merge(state, {
                datasets: (Array.isArray(items) ? items : [items]).map((item, index) => ({
                    ...state.datasets[index],
                    data: state.datasets[index].data
                        .slice(1)
                        .concat(typeof item === 'number' ? Number(item.toFixed(2)) : item),
                })),
            })
        );

    const clear = () =>
        setData((state) =>
            merge(state, {
                datasets: state.datasets.map((value) => ({
                    ...value,
                    data: Array(20).fill(-5),
                })),
            })
        );

    return { props: { data, options: chartOptions }, push, clear };
}

function useChartTickLabel(label: string, max: number, tickLabel: string, roundTo?: number) {
    return useChart(label, {
        sets: 1,
        options: {
            scales: {
                y: {
                    suggestedMax: max,
                    ticks: {
                        callback(value) {
                            return `${roundTo ? Number(value).toFixed(roundTo) : value}${tickLabel}`;
                        },
                    },
                },
            },
        },
    });
}

export { useChart, useChartTickLabel, getOptions, getEmptyData, getAccentHex, getAccentFill };
