import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Redirect from "../components/Redirect";

//firebase
import { db } from "../firebase/firebase-config";
import { getDocs, collection, query } from "firebase/firestore";

//antd
import { Spin } from "antd";
const LocalRouterMapping = {
  "/home": "dashboard/Dashboard",
  "/user-manage/list": "user-manage/UserList",
  "/access-manage/access/list": "access-manage/AccessList",
  "/access-manage/role/list": "access-manage/RoleList",
  "/inventory-manage/add": "inventory/CreateInventory",
  "/inventory-manage/list": "inventory/InventoryList",
  "/inventory-manage/preview/:id": "inventory/InventoryDetails",
  "/inventory-manage/update/:id": "inventory/InventoryUpdate",
  "/inventory-manage/category": "inventory/InventoryCategory",
  "/user-profile": "user-profile/UserProfile",
};

export default function IndexRouter() {
  const getRightsAndChildren = async () => {
    const rightsCollectionRef = query(collection(db, "rights"));
    const childrenCollectionRef = query(collection(db, "children"));
    Promise.all([getDocs(rightsCollectionRef), getDocs(childrenCollectionRef)])
      .then((results) => {
        const combinedResults = [];

        // Combine the results of both queries into a single array
        results.forEach((querySnapshot) => {
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            combinedResults.push(data);
          });
        });
        combinedResults.sort((a, b) => a.id - b.id);
        setRouteList(combinedResults); // Output: [ { data from collection1 }, { data from collection2 }, ... ]
      })
      .catch((error) => {
        console.log("Error getting documents: ", error);
      });
  };
  const [routeList, setRouteList] = useState([]);
  useEffect(() => {
    getRightsAndChildren();
    // Promise.all([axios.get("/rights"), axios.get("/children")]).then((res) => {
    //   setRouteList([...res[0].data, ...res[1].data]);
    //   console.log([...res[0].data, ...res[1].data]);
    // });
  }, []);
  const loginToken = JSON.parse(localStorage.getItem("token"));
  const checkPagePermission = (item) => {
    return LocalRouterMapping[item.key] && (item.pagePermission || item.routePermission);
  };
  const checkUserPermission = (item) => {
    return loginToken?.role.rights.includes(item.key);
  };
  return (
    <Routes>
      <Route path="/login" element={LazyLoad("login/Login")} />
      <Route path="/app" element={<AuthComponent>{LazyLoad("sandbox/Sandbox")}</AuthComponent>}>
        <Route path="" element={<Navigate to={"home"} />} />
        <Route path="*" element={<AuthComponent>{LazyLoad("noPermission/NoPermission")}</AuthComponent>} />
        {routeList.map((item) => {
          if (checkPagePermission(item) && checkUserPermission(item)) {
            return (
              <Route
                path={item.key.slice(1)}
                key={item.key.slice(1)}
                element={<AuthComponent>{LazyLoad(LocalRouterMapping[item.key])}</AuthComponent>}
              />
            );
          }
          return null;
        })}
      </Route>
      <Route path="/" element={<Navigate to={"/app"} />} />
      <Route path="*" element={LazyLoad("notFound/NotFound")} />
    </Routes>
  );
}

function AuthComponent({ children }) {
  const isLogin = localStorage.getItem("token");
  return isLogin ? children : <Redirect to="/login" />;
}

const LazyLoad = (path) => {
  const Comp = React.lazy(() => import(`../views/${path}`));
  return (
    <React.Suspense fallback={<Spin spinning={true}></Spin>}>
      <Comp />
    </React.Suspense>
  );
};
