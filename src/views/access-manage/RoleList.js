import React, { useState, useEffect } from "react";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Table, Button, Modal, Tree, message, Skeleton, Spin } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";

// //axios
// import axios from "axios";

const { confirm } = Modal;
export default function RoleList() {
  const [dataSource, setDataSource] = useState([]);
  const [accessList, setAccessList] = useState([]);
  const [skeletonLoading, setSekeletonLoading] = useState(true);
  // const [currentId, setCurrentId] = useState(0);
  // const [currentDocId, setCurrentDocId] = useState(0);
  const [currentItem, setCurrentItem] = useState({});
  const [currentSelectedAccess, setCurrentSelectedAccess] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      render: (id) => {
        return <b>{id}</b>;
      },
    },
    {
      title: "Role",
      dataIndex: "roleName",
      key: "role",
    },
    {
      title: "Function",
      render: (item) => {
        return (
          <div>
            {/* <Button danger shape="circle" icon={<DeleteOutlined />} onClick={() => confirmDelete(item)} /> */}
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              onClick={() => {
                setIsModalOpen(true);
                setCurrentSelectedAccess(item.rights);
                // setCurrentId(item.id);
                // setCurrentDocId(item.docId);
                setCurrentItem(item);
              }}
            />
          </div>
        );
      },
    },
  ];
  const confirmDelete = (item) => {
    confirm({
      title: `Do you want to delete ${item.roleName} role?`,
      icon: <ExclamationCircleFilled />,
      content: "",
      onOk() {
        console.log("OK");
        deleteRole(item);
      },
      onCancel() {
        console.log("Cancel");
      },
    });
  };
  const deleteRole = (item) => {
    const roleRef = doc(db, "roles", item.docId);
    deleteDoc(roleRef)
      .then(() => {
        message.success(`Role: ${item.roleName} has been successfully deleted`, 5);
        setDataSource(dataSource.filter((data) => data.id !== item.id));
      })
      .catch((error) => {
        message.error(`Error deleting the role ${item.roleName}`, 5);
        console.error("Error deleting document: ", error);
      });

    //Check every data.id is equal it item.id, if not equal then can filter out(keep), if equal cannot be filter out(delete)

    // axios.delete(`/roles/${item.id}`);
  };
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
    //const dataSource = hasChildren(joinedData);
    setAccessList(joinedData);
  };
  const getRoles = async () => {
    const rolesCollectionRef = query(collection(db, "roles"), orderBy("id"));
    const rolesSnapshot = await getDocs(rolesCollectionRef);
    const rolesData = rolesSnapshot.docs.map((doc) => ({ ...doc.data(), docId: doc.id }));
    setDataSource(rolesData);
  };
  useEffect(() => {
    getRightsEmbedChildren();
    getRoles().then(() => setSekeletonLoading(false));
  }, []);
  const handleOk = () => {
    const roleRef = doc(db, "roles", currentItem.docId);
    updateDoc(roleRef, {
      rights: currentSelectedAccess,
    })
      .then(() => {
        setIsModalOpen(false);
        setDataSource(
          dataSource.map((item) => {
            if (item.id === currentItem.id) {
              return {
                ...item,
                rights: currentSelectedAccess,
              };
            }
            return item;
          })
        );
        message.success(`Access assignment for role: ${currentItem.roleName} has been successfully updated`, 5);
      })
      .catch((error) => {
        setIsModalOpen(false);
        message.error(`Error updating the access assignment for role: ${currentItem.roleName}`, 5);
        console.error("Error updating document: ", error);
      });

    // axios.patch(`/roles/${currentId}`, {
    //   rights: currentSelectedAccess,
    // });
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const onCheck = (checkKeys) => {
    console.log(checkKeys);
    setCurrentSelectedAccess(checkKeys.checked);
  };
  return (
    <div>
      <Spin size="large" spinning={skeletonLoading}>
        <Skeleton active loading={skeletonLoading}>
          <PageHeader title="Role Management List" />
          <Table dataSource={dataSource} columns={columns} rowKey={(item) => item.id}></Table>
        </Skeleton>
        <Modal title="Access Assignment" open={isModalOpen} onOk={handleOk} onCancel={handleCancel} okText="Confirm Update">
          <Tree checkable treeData={accessList} checkedKeys={currentSelectedAccess} onCheck={onCheck} checkStrictly={true} />
        </Modal>
      </Spin>
    </div>
  );
}
