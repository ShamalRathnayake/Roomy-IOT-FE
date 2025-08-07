import { Tabs, type TabsProps } from "antd";
import React, { useEffect, useState } from "react";
import FileUploader from "../FileUploader/FileUploader";
import PredictionReport from "../PredictionReport/PredictionReport";
import { useAppSelector } from "../../state/useAppSelector";
import { Select, DatePicker, Timeline } from "antd";
import dayjs from "dayjs";
import { useAppDispatch } from "../../state/useAppDispatch";
import { setLoadingState } from "../../state/settings/settingsSlice";
import toast from "react-hot-toast";
import { useLazySensorDataQuery } from "../../services/predictionApi/predictionApi";
const { RangePicker } = DatePicker;

const sampleData = [
  {
    deviceId: "Abtr75Fhom",
    temperature: 32.16,
    humidity: 73.72,
    aqi: 1,
    eco2: 400,
    tvoc: 21,
    coPpm: 20.42,
    ch4Ppm: 14.71,
    lpgPpm: 19.42,
    nh3: 20.44,
    co2: 17.15,
    alcohol: 9.75,
    toluene: 21.19,
    acetone: 16.19,
    flameDetected: false,
    flameIntensity: 0,
    timestamp: "2025-08-07T10:19:10.886Z",
    _id: "68947d9e8a457407ad464e6b",
  },
  {
    deviceId: "Abtr75Fhom",
    temperature: 32.16,
    humidity: 73.72,
    aqi: 1,
    eco2: 400,
    tvoc: 21,
    coPpm: 20.42,
    ch4Ppm: 14.71,
    lpgPpm: 19.42,
    nh3: 20.44,
    co2: 17.15,
    alcohol: 9.75,
    toluene: 21.19,
    acetone: 16.19,
    flameDetected: false,
    flameIntensity: 0,
    timestamp: "2025-08-07T10:19:10.886Z",
    _id: "68947d9e8a457407ad464e6b",
  },
  // ... more items
];

const Analyzer = ({ selectedDevice }: { selectedDevice: string }) => {
  const cvFiles = useAppSelector((state) => state.predictions.cvFiles);
  const [activeTab, setActiveTab] = useState("2");

  const [sensorType, setSensorType] = useState("all");
  const [sensorData, setSensorData] = useState([]);

  const [getSensordata] = useLazySensorDataQuery();

  useEffect(() => {
    if (cvFiles?.length > 0) {
      setActiveTab("2");
    }
  }, []);

  const dispatch = useAppDispatch();

  const loadData = async () => {
    dispatch(setLoadingState({ isLoading: true }));
    try {
      console.log("🚀 ~ Analyzer ~ selectedDevice:", selectedDevice);

      const sensorResponse = await getSensordata({
        deviceId: selectedDevice,
        sensorType,
      }).unwrap();

      setSensorData(sensorResponse?.data?.data || []);

      dispatch(setLoadingState({ isLoading: false }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.log("🚀 ~ loadData ~ error:", error);
      toast.error(error?.message as string);
      dispatch(setLoadingState({ isLoading: false }));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSensorChange = (value: any) => {
    console.log("🚀 ~ handleSensorChange ~ value:", value);
    setSensorType(value);
  };

  useEffect(() => {
    loadData();
  }, [sensorType]);

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "",
      children: (
        <div className={"w-full h-full overflow-y-auto"}>
          <div
            className={
              "  min-w-xl min-h-fit max-w-2xl absolute top-10 left-1/2 -translate-x-1/2 "
            }
          >
            <FileUploader
              allowMultiple={true}
              onAnalyzeComplete={() => {
                setActiveTab("2");
              }}
            />
          </div>
        </div>
      ),
    },
    {
      key: "2",
      label: "",
      children: (
        <div className={"w-full h-full overflow-y-auto"}>
          <div
            className={
              "  min-w-5xl min-h-fit max-w-4xl absolute top-10 left-1/2 -translate-x-1/2 text-white  glass"
            }
          >
            <div className="p-6 max-w-5xl mx-auto">
              {/* Filters */}
              <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                <Select
                  className="min-w-[200px]"
                  placeholder="Select Sensor"
                  onChange={handleSensorChange}
                  value={sensorType}
                  options={[
                    { label: "All", value: "all" },
                    { label: "Temperature", value: "temperature" },
                    { label: "Humidity", value: "humidity" },
                    { label: "aqi", value: "aqi" },
                    { label: "eco2", value: "eco2" },
                    { label: "tvoc", value: "tvoc" },
                    { label: "coPpm", value: "coPpm" },
                    { label: "ch4Ppm", value: "ch4Ppm" },
                    { label: "lpgPpm", value: "lpgPpm" },
                    { label: "nh3", value: "nh3" },
                    { label: "co2", value: "co2" },
                    { label: "alcohol", value: "alcohol" },
                    { label: "toluene", value: "toluene" },
                    { label: "acetone", value: "acetone" },
                    { label: "flameDetected", value: "flameDetected" },
                    { label: "flameIntensity", value: "flameIntensity" },
                  ]}
                />
                <RangePicker
                  className="min-w-[250px]"
                  showTime
                  defaultValue={[dayjs().subtract(1, "day"), dayjs()]}
                  format="YYYY-MM-DD HH:mm"
                />
              </div>

              {/* Timeline */}
              <Timeline
                mode="alternate"
                items={sensorData.map((item) => ({
                  label: (
                    <span className="text-white">
                      {new Date(item?.timestamp).toLocaleString()}
                    </span>
                  ),
                  children: (
                    <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 shadow-lg text-white space-y-1">
                      <p className="text-base font-semibold">
                        Device ID: {item?.deviceId}
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 text-sm">
                        {item?.temperature !== undefined &&
                          item?.temperature !== null && (
                            <p>
                              Temperature: {item?.temperature.toFixed(1)} °C
                            </p>
                          )}
                        {item?.humidity !== undefined &&
                          item?.humidity !== null && (
                            <p>Humidity: {item?.humidity.toFixed(1)} %</p>
                          )}
                        {item?.aqi !== undefined && item?.aqi !== null && (
                          <p>AQI: {item?.aqi}</p>
                        )}
                        {item?.eco2 !== undefined && item?.eco2 !== null && (
                          <p>eCO2: {item.eco2} ppm</p>
                        )}
                        {item?.tvoc !== undefined && item?.tvoc !== null && (
                          <p>TVOC: {item?.tvoc} ppb</p>
                        )}
                        {item?.coPpm !== undefined && item?.coPpm !== null && (
                          <p>CO: {item?.coPpm.toFixed(2)} ppm</p>
                        )}
                        {item?.ch4Ppm !== undefined &&
                          item?.ch4Ppm !== null && (
                            <p>CH₄: {item?.ch4Ppm.toFixed(2)} ppm</p>
                          )}
                        {item?.lpgPpm !== undefined &&
                          item?.lpgPpm !== null && (
                            <p>LPG: {item?.lpgPpm.toFixed(2)} ppm</p>
                          )}
                        {item?.nh3 !== undefined && item?.nh3 !== null && (
                          <p>NH₃: {item?.nh3.toFixed(2)} ppm</p>
                        )}
                        {item?.co2 !== undefined && item?.co2 !== null && (
                          <p>CO₂: {item?.co2.toFixed(2)} ppm</p>
                        )}
                        {item?.alcohol !== undefined &&
                          item?.alcohol !== null && (
                            <p>Alcohol: {item?.alcohol.toFixed(2)} ppm</p>
                          )}
                        {item?.toluene !== undefined &&
                          item?.toluene !== null && (
                            <p>Toluene: {item?.toluene.toFixed(2)} ppm</p>
                          )}
                        {item?.acetone !== undefined &&
                          item?.acetone !== null && (
                            <p>Acetone: {item?.acetone.toFixed(2)} ppm</p>
                          )}
                        {item?.flameDetected !== undefined &&
                          item?.flameDetected !== null && (
                            <p>
                              Flame Detected:{" "}
                              <span
                                className={`${
                                  item?.flameDetected
                                    ? "text-red-500"
                                    : "text-green-400"
                                } font-medium`}
                              >
                                {item?.flameDetected ? "Yes" : "No"}
                              </span>
                            </p>
                          )}
                        {item?.flameDetected &&
                          item?.flameIntensity !== undefined && (
                            <p>Flame Intensity: {item?.flameIntensity}</p>
                          )}
                      </div>
                    </div>
                  ),
                }))}
              />
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <Tabs
        activeKey={activeTab}
        renderTabBar={() => <span> </span>}
        defaultActiveKey="1"
        items={items}
      />
    </div>
  );
};

export default Analyzer;
