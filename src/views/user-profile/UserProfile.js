import React, { useState, useRef, useEffect } from "react";
import UserForm from "../../components/user-manage/UserForm";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Button, message, Card } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, UserAddOutlined, SearchOutlined } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, orderBy, doc, getDoc, updateDoc } from "firebase/firestore";

export default function UserProfile() {
  const [regionList, setRegionList] = useState([]);
  const [roleList, setRoleList] = useState([]);
  const [isRegionDisabled, setIsRegionDisabled] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const updateUserForm = useRef(null);

  const getRegions = async () => {
    const regionsCollectionRef = query(collection(db, "regions"), orderBy("id"));
    const querySnapshot = await getDocs(regionsCollectionRef);
    const dataArray = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      dataArray.push(data);
    });
    setRegionList(dataArray);
  };

  const getRoles = async () => {
    const rolesCollectionRef = query(collection(db, "roles"), orderBy("id"));
    const querySnapshot = await getDocs(rolesCollectionRef);
    const dataArray = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      dataArray.push(data);
    });
    setRoleList(dataArray);
  };

  const getUserData = async () => {
    const { id } = JSON.parse(localStorage.getItem("token"));
    const userRef = doc(db, "users", id);
    getDoc(userRef)
      .then((userDoc) => {
        setCurrentItem(userDoc);
        if (userDoc.exists) {
          setTimeout(() => {
            const userData = userDoc.data();
            updateUserForm.current.setFieldsValue(userData);
            if (userData.roleId === 1) {
              setIsRegionDisabled(true);
            } else {
              setIsRegionDisabled(false);
            }
          }, 0);
        } else {
          console.log("No such document!");
        }
      })
      .catch((error) => {
        console.log("Error getting document:", error);
      });
  };
  useEffect(() => {
    getRegions();
    getRoles();
    getUserData();
  }, []);
  const updateUser = () => {
    updateUserForm.current.validateFields().then((value) => {
      // setIsUpdateModalOpen(false);
      // setDataSource(
      //   dataSource.map((item) => {
      //     if (item.id === currentItem.id) {
      //       return { ...item, ...value, role: roleList.filter((data) => data.id === value.roleId)[0] };
      //     }
      //     return item;
      //   })
      // );
      // setIsRegionDisabled(!isRegionDisabled);
      const userRef = doc(db, "users", currentItem.id);
      updateDoc(userRef, value)
        .then(() => {
          message.success(`User details for ${currentItem.data().username} updated successfully`, 5);
        })
        .catch((error) => {
          message.error(`Error updaing the user details for ${currentItem.username}`, 5);
          console.error("Error updating document: ", error);
        });
    });
  };
  return (
    <div>
      <PageHeader title="User Profile Details"></PageHeader>
      <Card style={{ width: "50%" }}>
        <UserForm
          ref={updateUserForm}
          regionList={regionList}
          roleList={roleList}
          isRegionDisabled={isRegionDisabled}
          isUpdate={true}
          item={currentItem}
        ></UserForm>
        <Button type="primary" style={{ float: "right" }} onClick={() => updateUser()}>
          Save User Details
        </Button>
      </Card>
    </div>
  );
}
