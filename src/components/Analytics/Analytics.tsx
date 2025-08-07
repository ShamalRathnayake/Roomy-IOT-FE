import {
  faBriefcase,
  faFilePdf,
  faHardDrive,
  faHourglass,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  Tooltip,
  Legend,
  Title,
  LineElement,
  PointElement,
  TimeScale,
} from "chart.js";
import { useEffect, useRef, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  useLazyAnalyticsQuery,
  useLazyPredictionsQuery,
  type AnalyticsData,
} from "../../services/predictionApi/predictionApi";
import toast from "react-hot-toast";
import { useAppDispatch } from "../../state/useAppDispatch";
import { setLoadingState } from "../../state/settings/settingsSlice";
import { Button, ConfigProvider, Table, type TableProps } from "antd";
import { FilePdfOutlined } from "@ant-design/icons";
import {
  setJdFiles,
  setSelectedCvFile,
} from "../../state/predictions/predictionsSlice";
import { useNavigate } from "react-router-dom";

import { io, Socket } from "socket.io-client";
import SensorLineChart from "../SensorLineChart/SensorLineChart";

const Analytics = ({ selectedDevice }: { selectedDevice: string }) => {
  const socketRef = useRef<Socket | null>(null);

  const navigate = useNavigate();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sensorData, setSensorData] = useState<any>([]);

  const dispatch = useAppDispatch();

  const loadData = async () => {
    dispatch(setLoadingState({ isLoading: true }));
    try {
      dispatch(setLoadingState({ isLoading: false }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.log("🚀 ~ loadData ~ error:", error);
      toast.error(error?.message as string);
      dispatch(setLoadingState({ isLoading: false }));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleReportBtnClick = async (record: any) => {
    dispatch(
      setSelectedCvFile({
        cvFile: record?.pred?.result[0],
      })
    );
    dispatch(setJdFiles({ jdFile: record?.pred?.extractedJD }));
    navigate("/result");
  };

  const pastelColors = [
    "rgba(255, 179, 186, 0.7)",
    "rgba(255, 223, 186, 0.7)",
    "rgba(255, 255, 186, 0.7)",
    "rgba(186, 255, 201, 0.7)",
    "rgba(186, 225, 255, 0.7)",
    "rgba(201, 186, 255, 0.7)",
  ];

  useEffect(() => {
    const socket = io(import.meta.env.VITE_WS_URL, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      console.log("✅ Connected:", socket.id);

      socket.emit("registerDevice", selectedDevice);
    });

    socket.on("connectionInfo", (info) => {
      console.log("ℹ️ Connection Info:", info);
    });

    socket.on("deviceRegistered", (data) => {
      console.log("✅ Device Registered:", data);
    });

    socket.on("sensorData", (message) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setSensorData((prevSensorData: any) => {
        const updatedData = [...prevSensorData, message.data];
        if (updatedData.length > 10) {
          updatedData.shift();
        }
        return updatedData;
      });
    });

    socket.on("error", (err) => {
      console.error("❌ Socket Error:", err);
    });

    socket.on("disconnect", (reason) => {
      console.warn("🔌 Disconnected:", reason);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <>
      <div className={"w-full h-full overflow-y-auto"}>
        <div
          className={
            "  min-w-5xl min-h-fit max-w-3xl absolute top-10 left-1/2 -translate-x-1/2 "
          }
        >
          <div className="w-full h-full">
            {/* {analytics?.vacanciesByType &&
              analytics?.vacanciesByType?.length > 0 && ( */}
            <div className="flex flex-wrap w-full justify-between align-center mt-15 glass p-2  mb-10 min-h-[50vh]">
              <div className="glass-border p-6 shadow-lg rounded-xl   w-1/2">
                <SensorLineChart
                  label="Acetone"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.acetone)}
                  color={"rgba(186, 255, 201, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl   w-1/2">
                <SensorLineChart
                  label="Alcohol"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.alcohol)}
                  color={"rgba(255, 223, 186, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Air Quality Index"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.aqi)}
                  color={"rgba(204, 204, 255, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Methane"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.ch4Ppm)}
                  color={"rgba(255, 229, 204, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Carbon Dioxide"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.co2)}
                  color={"rgba(204, 255, 153, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Carbon Monoxide"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.coPpm)}
                  color={"rgba(204, 204, 255, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="eCo2"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.eco2)}
                  color={"rgba(255, 255, 186, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Humidity"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.humidity)}
                  color={"rgba(204, 255, 229, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Liquid Petroleum Gas"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.lpgPpm)}
                  color={"rgba(255, 245, 204, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Ammonia"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.nh3)}
                  color={"rgba(255, 204, 153, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Temperature"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.temperature)}
                  color={"rgba(255, 223, 186, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Toluene"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.toluene)}
                  color={"rgba(255, 229, 204, 1)"}
                />
              </div>
              <div className="glass-border p-6 shadow-lg rounded-xl  w-1/2">
                <SensorLineChart
                  label="Total Volatile Organic Compounds"
                  labels={sensorData.map((s) =>
                    new Date(s.timestamp).toLocaleTimeString()
                  )}
                  values={sensorData.map((s) => s.tvoc)}
                  color={"rgba(255, 204, 204, 1)"}
                />
              </div>
            </div>
            {/* )} */}
            {/* <div className="flex w-full justify-between align-center mt-5 mb-10 glass p-6">
              <div className="w-full">
                <div className="flex h-full">
                  <div className="flex-grow">
                    <div className="w-full h-full  inline-block">
                      {tableData && (
                        <ConfigProvider
                          theme={{
                            token: {
                              colorBgContainer: "rgba(0, 0, 0, 0.2)",
                              colorText: "#fff",
                              fontSize: 12,
                              colorPrimaryBorder: "#000)",
                            },
                            components: {
                              Table: {
                                borderColor: "#000",
                              },
                            },
                          }}
                        >
                          <Table
                            columns={columns}
                            dataSource={tableData}
                            size="large"
                            className="w-full"
                          />
                        </ConfigProvider>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;
