import NavBar from "../../components/Navbar/NavBar";
import { ConfigProvider, Empty, Modal, Select, Tabs } from "antd";
import Analytics from "../../components/Analytics/Analytics";
import Analyzer from "../../components/Analyzer/Analyzer";
import { useEffect, useState } from "react";
import cx from "classnames";
import { useAppSelector } from "../../state/useAppSelector";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import TextInput from "../../components/TextInput/TextInput";
import { useAppDispatch } from "../../state/useAppDispatch";
import { useUpdateUserMutation } from "../../services/userApi/userApi";
import { setLoadingState } from "../../state/settings/settingsSlice";
import toast from "react-hot-toast";

type FormData = {
  deviceId: string;
};

const schema = z.object({
  deviceId: z.string("Device id is required").min(1, "Device id is required"),
});

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("1");
  const [open, setOpen] = useState(false);
  const [ownedDevices, setOwnedDevices] = useState<Array<string>>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>("0");

  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [update, { isLoading }] = useUpdateUserMutation();

  const showModal = () => {
    setOpen(true);
  };

  const hideModal = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!user?.ownedDevices) showModal();
    else {
      setOwnedDevices(user.ownedDevices);
      setSelectedDevice(user.ownedDevices[0]);
    }
  }, [user]);

  useEffect(() => {
    dispatch(setLoadingState({ isLoading }));
  }, [dispatch, isLoading]);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "all",
  });

  const onSubmit = async (data: FormData) => {
    try {
      const userDevices = [];
      user?.ownedDevices?.forEach((device) => userDevices.push(device));
      userDevices.push(data.deviceId.toString());

      const newUser = {
        ownedDevices: userDevices,
      };
      await update(newUser).unwrap();

      setSelectedDevice(data.deviceId.toString());

      reset();
      toast.success("Device added successfully");
      hideModal();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.data?.message as string);
    }
  };

  const handleSelectChange = (value: string) => {
    if (value === "0") showModal();
    else setSelectedDevice(value);
  };

  return (
    <div>
      <div className={"w-screen h-screen bg-(--color-theme-bg) dot-bg"}>
        <div className={"flex flex-col w-screen h-screen"}>
          <div className={"w-full h-auto"}>
            <NavBar
              isHomeActive={true}
              isSignInActive={false}
              isSignOutActive={true}
            />
          </div>
          <div className={"w-full h-full relative overflow-y-auto"}>
            <div
              className={
                "min-w-5xl min-h-fit max-w-3xl absolute top-5 left-1/2 -translate-x-1/2 "
              }
            >
              <div className="flex flex-col w-full h-full">
                <div className="p-3 w-full h-full flex flex-wrap justify-center">
                  <div className="flex w-100 glass p-2 m-3 text-center">
                    <div
                      className={cx(
                        "w-50 px-3 py-1 text-white text-sm rounded-3xl mx-1 cursor-pointer",
                        activeTab === "1" ? "info-glass" : "glass glass-hover "
                      )}
                      onClick={() => setActiveTab("1")}
                    >
                      RealTime Data
                    </div>
                    <div
                      className={cx(
                        "w-50 glass px-3 py-1 text-white text-sm rounded-3xl mx-1 cursor-pointer",
                        activeTab === "2" ? "info-glass" : "glass glass-hover "
                      )}
                      onClick={() => setActiveTab("2")}
                    >
                      Past Data
                    </div>
                  </div>
                  <div className=" w-full h-full p-3 text-white">
                    {ownedDevices.length > 0 && selectedDevice !== "0" && (
                      <>
                        <Select
                          value={selectedDevice}
                          onChange={handleSelectChange}
                          options={[
                            ...ownedDevices.map((name) => ({
                              value: name,
                              label: name,
                            })),
                            { value: "0", label: "+ Add Device" },
                          ]}
                        />
                        <Tabs
                          activeKey={activeTab}
                          type="card"
                          centered={true}
                          style={{}}
                          renderTabBar={() => <span> </span>}
                          items={Array.from({ length: 2 }).map((_, i) => {
                            const id = String(i + 1);
                            return {
                              label: id === "1" ? `RealTime Data` : "Past Data",
                              key: id,
                              children:
                                id === "1" ? (
                                  <Analytics selectedDevice={selectedDevice} />
                                ) : (
                                  <Analyzer selectedDevice={selectedDevice} />
                                ),
                            };
                          })}
                        />
                      </>
                    )}
                    {ownedDevices.length === 0 && (
                      <Empty
                        className="relative top-50"
                        description={
                          <>
                            <p className="text-white">
                              No devices found. Please add a device to view data
                            </p>
                            <button
                              type="submit"
                              className={`mt-8 p-3 px-6  rounded-2xl text-white text-sm text-center ${"cursor-pointer bg-gradient-to-r from-g-start to-g-end"}`}
                              onClick={showModal}
                            >
                              Add Device
                            </button>
                          </>
                        }
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfigProvider
        theme={{
          components: {
            Modal: {
              contentBg: "#111125",
              headerBg: "#111125",
              titleColor: "#ffffff",
            },
          },
        }}
      >
        <Modal
          title="Add Device"
          open={open}
          onOk={handleSubmit(onSubmit)}
          onCancel={hideModal}
          okText="Confirm"
          cancelText="Cancel"
          centered
          closable={false}
          maskClosable={false}
          cancelButtonProps={{
            style: {
              background: "#858587",
            },
          }}
          okButtonProps={{
            style: {
              background: "#3682bc",
            },
          }}
        >
          <form className="max-w-md mx-auto">
            <TextInput
              label="Device ID"
              type="text"
              {...register("deviceId")}
              error={errors.deviceId?.message}
              touched={touchedFields.deviceId}
              placeholder="Enter Device ID"
              className="input"
            />
          </form>
        </Modal>
      </ConfigProvider>
    </div>
  );
};

export default Dashboard;
