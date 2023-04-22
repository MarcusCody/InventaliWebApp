import React from "react";
//redux
import { connect } from "react-redux";
//antd
import { MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined, LogoutOutlined } from "@ant-design/icons";
import { Layout, theme, Dropdown, Avatar, message } from "antd";
import { useNavigate } from "react-router-dom";
const { Header } = Layout;
function TopHeader(props) {
  const navigate = useNavigate();
  const changeCollapsed = () => {
    props.changeCollapsed();
  };
  const {
    role: { roleName },
    username,
  } = JSON.parse(localStorage.getItem("token"));
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const handleMenuClick = (e) => {
    if (e.key === "1") {
      navigate("/app/user-profile");
    }
    if (e.key === "2") {
      localStorage.removeItem("token");
      navigate("/login");
      message.success("You have successfully logout", 5);
    }
  };
  const items = [
    {
      key: "1",
      // label: (
      //   <a target="_blank" rel="noopener noreferrer" href="/app/user-manage/list">
      //     {roleName}
      //   </a>
      // ),
      label: <>Profile: {roleName}</>,
      icon: <UserOutlined />,
      // disabled: true,
    },
    {
      key: "2",
      danger: true,
      label: "Logout",
      icon: <LogoutOutlined />,
    },
  ];
  const menuProps = {
    items,
    onClick: handleMenuClick,
  };

  return (
    <Header
      style={{
        padding: "0 16px",
        background: colorBgContainer,
      }}
    >
      {props.isCollapsed ? (
        <MenuUnfoldOutlined style={{ fontSize: "150%" }} onClick={changeCollapsed} />
      ) : (
        <MenuFoldOutlined style={{ fontSize: "150%" }} onClick={changeCollapsed} />
      )}
      <div style={{ float: "right", display: "flex", alignItems: "center" }}>
        <span style={{ marginRight: "1rem" }}>
          Welcome back, <span style={{ color: "#1890ff" }}>{username}</span>
        </span>
        <Dropdown menu={menuProps}>
          <Avatar size="large" icon={<UserOutlined />} />
        </Dropdown>
      </div>
    </Header>
  );
}
const mapStateToProps = ({ CollapsedReducer: { isCollapsed } }) => {
  return {
    isCollapsed,
  };
};

const mapDispatchToProps = {
  changeCollapsed() {
    return { type: "change_collapsed" };
  },
};
export default connect(mapStateToProps, mapDispatchToProps)(TopHeader);
