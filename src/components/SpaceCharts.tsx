import React, { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
);

interface LineChartProps {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    color: string;
    fill?: boolean;
  }>;
  yUnit?: string;
  heightClass?: string;
}

export const SpaceLineChart: React.FC<LineChartProps> = ({
  labels,
  datasets,
  yUnit = '',
  heightClass = 'h-64',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color,
          backgroundColor: ds.fill ? `${ds.color}24` : 'transparent',
          borderWidth: 2,
          pointRadius: 3.5,
          pointBackgroundColor: ds.color,
          tension: 0.3,
          fill: Boolean(ds.fill),
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: { color: '#cbd5e1', font: { family: 'Plus Jakarta Sans', size: 12 } },
          },
          tooltip: {
            backgroundColor: '#0a1122',
            borderColor: 'rgba(56,189,248,0.35)',
            borderWidth: 1,
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()} ${yUnit}`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 11 } },
            grid: { color: 'rgba(148,163,184,0.1)' },
          },
          y: {
            ticks: {
              color: '#94a3b8',
              font: { family: 'JetBrains Mono', size: 11 },
              callback: (v) => `${v}${yUnit ? ` ${yUnit}` : ''}`,
            },
            grid: { color: 'rgba(148,163,184,0.1)' },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [labels, datasets, yUnit]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};

interface BarChartProps {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    color: string;
  }>;
  heightClass?: string;
}

export const SpaceBarChart: React.FC<BarChartProps> = ({
  labels,
  datasets,
  heightClass = 'h-64',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: `${ds.color}cc`,
          borderColor: ds.color,
          borderWidth: 1,
          borderRadius: 5,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#cbd5e1', font: { family: 'Plus Jakarta Sans', size: 12 } },
          },
          tooltip: {
            backgroundColor: '#0a1122',
            borderColor: 'rgba(56,189,248,0.35)',
            borderWidth: 1,
          },
        },
        scales: {
          x: {
            ticks: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } },
            grid: { display: false },
          },
          y: {
            ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 11 } },
            grid: { color: 'rgba(148,163,184,0.1)' },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [labels, datasets]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};
