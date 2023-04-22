import React, { useEffect, useState } from "react";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Table, Tag, Button, Modal, Popover, Switch, message, Skeleton, Spin } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, orderBy, where, updateDoc, doc, deleteDoc } from "firebase/firestore";

const { confirm } = Modal;
function hasChildren(data) {
  data.forEach((item) => {
    if (item.children?.length <= 0) {
      item.children = undefined;
    }
  });
  return data;
}
// const saveChildren = async () => {
//   users.forEach(async (obj, index) => {
//     if (index <= 100) {
//       // manually change this condition to bypass limitations
//       const childrenCollectionRef = await addDoc(collection(db, "users"), {
//         ...obj,
//       })
//         .then(function (docRef) {
//           console.log("Document written with ID: ", childrenCollectionRef.id);
//         })
//         .catch(function (error) {
//           console.error("Error adding document: ", error);
//         });
//     }
//   });
// };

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

export default function AccessList() {
  const [dataSource, setDataSource] = useState([]);
  const [skeletonLoading, setSkeletonLoading] = useState(true);
  useEffect(() => {
    const rightsChildren = getRightsEmbedChildren();
    rightsChildren.then((data) => setDataSource(data)).then(() => setSkeletonLoading(false));
    // saveChildren();
    // axios.get("/rights?_embed=children").then((res) => {
    //   // res.data = hasChildren(res.data);
    //   console.log(res.data);
    //   // setDataSource(res.data);
    // });
  }, []);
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
      title: "Access Name",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Access Path",
      dataIndex: "key",
      key: "key",
      render: (key) => {
        return <Tag color="cyan">{key}</Tag>;
      },
    },
    {
      title: "Function",
      render: (item) => {
        return (
          <div>
            {/* <Button danger shape="circle" icon={<DeleteOutlined />} onClick={() => confirmDelete(item)} /> */}
            <Popover
              content={
                <div style={{ textAlign: "center" }}>
                  <Switch checked={item.pagePermission} onChange={() => switchAccess(item)}></Switch>
                </div>
              }
              title="Configure Page Permission"
              trigger={item.pagePermission === undefined ? "" : "click"}
            >
              <Button type="primary" shape="circle" icon={<EditOutlined />} disabled={item.pagePermission === undefined} />
            </Popover>
          </div>
        );
      },
    },
  ];
  const switchAccess = async (item) => {
    item.pagePermission = item.pagePermission === 1 ? 0 : 1;
    // console.log(item.pagePermission);
    if (item.grade === 1) {
      const rightsCollectionRef = collection(db, "rights");
      const q = query(rightsCollectionRef, where("id", "==", item.id));
      getDocs(q)
        .then((querySnapshot) => {
          querySnapshot.forEach((docSnapshot) => {
            // console.log(docSnapshot.id, " => ", docSnapshot.data());
            const docRef = doc(db, "rights", docSnapshot.id);
            updateDoc(docRef, { pagePermission: item.pagePermission })
              .then(() => {
                setDataSource([...dataSource]);
                message.success("Access permission updated successfully", 5);
              })
              .catch((error) => {
                message.error("Error upading access permission", 5);
                console.error("Error updating document: ", error);
              });
          });
        })
        .catch((error) => {
          message.error("Error upading access permission", 5);
          console.error("Error fetching documents: ", error);
        });
      // axios.patch(`/rights/${item.id}`, { pagePermission: item.pagePermission });
    } else {
      const childrenCollectionRef = collection(db, "children");
      const q = query(childrenCollectionRef, where("id", "==", item.id));
      getDocs(q)
        .then((querySnapshot) => {
          querySnapshot.forEach((docSnapshot) => {
            // console.log(docSnapshot.id, " => ", docSnapshot.data());
            const docRef = doc(db, "children", docSnapshot.id);
            updateDoc(docRef, { pagePermission: item.pagePermission })
              .then(() => {
                setDataSource([...dataSource]);
                message.success("Access permission updated successfully", 5);
              })
              .catch((error) => {
                message.error("Error upading access permission", 5);
                console.error("Error updating document: ", error);
              });
          });
        })
        .catch((error) => {
          message.error("Error upading access permission", 5);
          console.error("Error fetching documents: ", error);
        });
      // axios.patch(`/children/${item.id}`, { pagePermission: item.pagePermission });
    }
  };
  const confirmDelete = (item) => {
    confirm({
      title: `Do you want to delete this ${item.title} access?`,
      icon: <ExclamationCircleFilled />,
      content: "",
      onOk() {
        console.log("OK");
        deleteAccess(item);
      },
      onCancel() {
        console.log("Cancel");
      },
    });
  };
  const deleteAccess = (item) => {
    console.log(item.id);
    if (item.grade === 1) {
      //Check every data.id is equal it item.id, if not equal then can filter out(keep), if equal cannot be filter out(delete)
      const rightsCollectionRef = collection(db, "rights");
      const q = query(rightsCollectionRef, where("id", "==", item.id));
      getDocs(q)
        .then((querySnapshot) => {
          querySnapshot.forEach((docSnapshot) => {
            // console.log(docSnapshot.id, " => ", docSnapshot.data());
            const docRef = doc(db, "rights", docSnapshot.id);
            deleteDoc(docRef)
              .then(() => {
                setDataSource(dataSource.filter((data) => data.id !== item.id));
                message.success(`Access ${item.title} is deleted successfully`, 5);
              })
              .catch((error) => {
                message.error(`Error deleting the following access ${item.title}`, 5);
                console.error("Error updating document: ", error);
              });
          });
        })
        .catch((error) => {
          message.error(`Error deleting the following access ${item.title}`, 5);
          console.error("Error fetching documents: ", error);
        });
      // axios.delete(`/rights/${item.id}`);
    } else {
      console.log(item.rightId);

      let list = dataSource.filter((data) => data.id === item.rightId);
      list[0].children = list[0].children.filter((data) => data.id !== item.id);
      const childrenCollectionRef = collection(db, "children");
      const q = query(childrenCollectionRef, where("id", "==", item.id));
      getDocs(q)
        .then((querySnapshot) => {
          querySnapshot.forEach((docSnapshot) => {
            console.log(docSnapshot.id, " => ", docSnapshot.data());
            const docRef = doc(db, "children", docSnapshot.id);
            deleteDoc(docRef)
              .then(() => {
                setDataSource([...dataSource]);
                message.success(`Access ${item.title} is deleted successfully`, 5);
              })
              .catch((error) => {
                message.error(`Error deleting the following access ${item.title}`, 5);
                console.error("Error updating document: ", error);
              });
          });
        })
        .catch((error) => {
          message.error(`Error deleting the following access ${item.title}`, 5);
          console.error("Error fetching documents: ", error);
        });
      // setDataSource([...dataSource]);
      // axios.delete(`/children/${item.id}`);
    }
  };
  return (
    <Spin size="large" spinning={skeletonLoading}>
      <Skeleton active loading={skeletonLoading}>
        <PageHeader title="Page Access Management List" />
        <Table dataSource={dataSource} columns={columns} pagination={{ pageSize: 5 }} rowKey={(item) => item.id}></Table>
      </Skeleton>
    </Spin>
  );
}
