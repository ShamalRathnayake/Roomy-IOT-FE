import NavBar from "../../components/Navbar/NavBar";
import { ConfigProvider, Modal, Tabs } from "antd";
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

type FormData = {
  deviceId: string;
};

const schema = z.object({
  deviceId: z.string("Device id is required").min(1, "Device id is required"),
});

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("1");
  const [open, setOpen] = useState(false);

  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch()

  const showModal = () => {
    setOpen(true);
  };

  const hideModal = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!user?.ownedDevices) showModal();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields, isValid },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "all",
  });

  const onSubmit = () => {
    dispatch(useUpdateUserMutation.;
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
                "min-w-5xl min-h-fit max-w-2xl absolute top-5 left-1/2 -translate-x-1/2 "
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
                          children: id === "1" ? <Analytics /> : <Analyzer />,
                        };
                      })}
                    />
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
          onOk={() => {}}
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
          <form onSubmit={handleSubmit(onSubmit)} className="max-w-md mx-auto">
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
