import React, { useEffect } from "react";

//antd
import { Outlet } from "react-router-dom";
import SideMenu from "../../components/sandbox/SideMenu";
import TopHeader from "../../components/sandbox/TopHeader";

//css
import "./Sandbox.css";

//NProgress
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { Layout, theme } from "antd";
const { Content } = Layout;
export default function Sandbox() {
  NProgress.start();
  useEffect(() => {
    NProgress.done();
  });

  const {
    token: { colorBgContainer },
  } = theme.useToken();
  return (
    <Layout>
      <SideMenu></SideMenu>
      <Layout className="site-layout">
        <TopHeader></TopHeader>
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            overflow: "auto",
          }}
        >
          <Outlet></Outlet>
        </Content>
      </Layout>
    </Layout>
  );
}
