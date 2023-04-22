import React, { useState, useEffect } from "react";
//css
import "./index.css";
//antd
import { Layout, Menu } from "antd";
import { AppstoreOutlined, BarChartOutlined, UserOutlined, ApartmentOutlined } from "@ant-design/icons";
//react icon
import { MdSettingsAccessibility, MdOutlineCategory } from "react-icons/md";
import { RiAdminLine } from "react-icons/ri";
import { GiHandTruck } from "react-icons/gi";
import { BsBoxes, BsBoxSeam } from "react-icons/bs";
//react-router
import { useLocation, useNavigate } from "react-router-dom";
//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, orderBy } from "firebase/firestore";
import { connect } from "react-redux";
const { Sider } = Layout;
function getItem(label, key, icon, children, type, pagePermission) {
  const {
    role: { rights },
  } = JSON.parse(localStorage.getItem("token"));
  children = hasChildren(children);

  if (pagePermission === 1 && rights.includes(key)) {
    return {
      key,
      icon,
      children,
      label,
      type,
    };
  }
  return null;
}

function hasChildren(children) {
  if (children?.length <= 0) {
    return undefined;
  }

  return children;
}

const iconList = {
  "/home": <BarChartOutlined style={{ fontSize: "20px" }} />,
  "/user-manage": <UserOutlined style={{ fontSize: "20px" }} />,
  "/user-manage/list": <UserOutlined style={{ fontSize: "20px" }} />,
  "/right-manage/role/list": <AppstoreOutlined style={{ fontSize: "20px" }} />,
  "/access-manage": <ApartmentOutlined style={{ fontSize: "20px" }} />,
  "/access-manage/role/list": <RiAdminLine style={{ fontSize: "20px" }} />,
  "/access-manage/access/list": <MdSettingsAccessibility style={{ fontSize: "20px" }} />,
  "/inventory-manage": <GiHandTruck style={{ fontSize: "20px" }} />,
  "/inventory-manage/category": <MdOutlineCategory style={{ fontSize: "20px" }} />,
  "/inventory-manage/add": <BsBoxSeam style={{ fontSize: "20px" }} />,
  "/inventory-manage/list": <BsBoxes style={{ fontSize: "20px" }} />,
};
// const itemss = [
//   getItem("Dashboard", "/dashboard", <PieChartOutlined />),
//   getItem("Manage User", "/user-manage", <MailOutlined />, [getItem("User List", "/user-manage/list")]),
//   getItem("Manage Access", "/access-manage", <AppstoreOutlined />, [
//     getItem("Role List", "/access-manage/role/list"),
//     getItem("Access List", "/access-manage/access/list"),
//     getItem("Submenu", "sub3", null, [getItem("Option 11", "11"), getItem("Option 12", "12")]),
//   ]),
// ];

const getRightsEmbedChildren = async () => {
  const rightsCollection = collection(db, "rights");
  const sortedRightsCollection = query(rightsCollection, orderBy("id"));
  const childrenCollection = collection(db, "children");
  const sortedChildrenCollection = query(childrenCollection, orderBy("id"));

  const rightsSnapshot = await getDocs(sortedRightsCollection);
  // const rightsData = rightsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const rightsData = rightsSnapshot.docs.map((doc) => ({ ...doc.data() }));

  const childSnapshot = await getDocs(sortedChildrenCollection);
  // const childData = childSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const childData = childSnapshot.docs.map((doc) => ({ ...doc.data() }));
  // Now you can combine the data from both collections based on the common "childId" field
  const joinedData = rightsData.map((right) => ({
    id: right.id,
    title: right.title,
    key: right.key,
    pagePermission: right.pagePermission,
    grade: right.grade,
    children: childData.filter((child) => right.id === child.rightId),
  }));
  const dataSource = hasChildren(joinedData);
  return dataSource;
};
function SideMenu(props) {
  const [menu, setMenu] = useState([]);
  useEffect(() => {
    const rightsChildren = getRightsEmbedChildren();
    rightsChildren.then((data) => setMenu(data.filter((menu) => menu.title !== "User Profile"))); //The filter is used to remove the user profile menu from the list
    // axios.get("/rights?_embed=children").then((res) => {
    //   setMenu(res.data);
    // });
  }, []);
  // console.log("ITEMSS", itemss);

  // console.log(
  //   menu.map((item) =>
  //     getItem(
  //       item.title,
  //       item.key,
  //       <PieChartOutlined />,
  //       item.children.map((item) => getItem(item.title, item.key, <PieChartOutlined />, null, null, item.pagePermission)),
  //       null,
  //       item.pagePermission
  //     )
  //   )
  // );

  const items = menu.map((item) =>
    getItem(
      item.title,
      item.key,
      iconList[item.key],
      item.children.map((item) => getItem(item.title, item.key, iconList[item.key], null, null, item.pagePermission)),
      null,
      item.pagePermission
    )
  );
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = [location.pathname.substring(4)];
  const openKey = ["/" + location.pathname.split("/")[2]];
  return (
    <Sider trigger={null} collapsible collapsed={props.isCollapsed} collapsedWidth={0} width="35vh">
      <div style={{ display: "flex", height: "100%", flexDirection: "column" }}>
        <div className="logo">Inventali</div>
        <div style={{ flex: 1, overflow: "auto" }}>
          <Menu
            theme="dark"
            mode="inline"
            defaultOpenKeys={openKey}
            selectedKeys={selectedKey}
            onClick={(item) => {
              navigate(`/app${item.key}`);
            }}
            items={items}
          />
        </div>
      </div>
    </Sider>
  );
}
const mapStateToProps = ({ CollapsedReducer: { isCollapsed } }) => ({
  isCollapsed,
});
export default connect(mapStateToProps)(SideMenu);
