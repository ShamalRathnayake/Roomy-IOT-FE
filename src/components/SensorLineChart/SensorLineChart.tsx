import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  TimeScale,
} from "chart.js";

ChartJS.register(
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  TimeScale
);

interface SensorLineChartProps {
  labels: string[];
  values: number[];
  label: string;
  color?: string;
}

const SensorLineChart: React.FC<SensorLineChartProps> = ({
  labels,
  values,
  label,
  color,
}) => {
  const data = {
    labels,
    datasets: [
      {
        label,
        data: values,
        borderColor: color,
        backgroundColor: color,
        tension: 0.5,
        pointRadius: 3,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    color: "#ffffff",
    scales: {
      x: {
        title: { display: true, text: "Timestamp", color: "#ffffff" },
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
      },
      y: {
        title: { display: true, text: label, color: "#ffffff" },
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
      },
    },
    plugins: {
      legend: { display: true, color: "#ffffff" },
      labels: { color: "#ffffff" },
    },
  };

  return <Line data={data} options={options} />;
};

export default SensorLineChart;
