import React, { useEffect, useState, useRef } from "react";
import UserForm from "../../components/user-manage/UserForm";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Table, Button, Modal, Switch, message, Skeleton, Spin, Typography, Input } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, UserAddOutlined, SearchOutlined } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, addDoc, getDoc, doc, updateDoc, deleteDoc, orderBy } from "firebase/firestore";

//AlgoliaSearch
import algoliasearch from "algoliasearch";
const client = algoliasearch("8YK780EVWC", "4a879c6e92e69b70b3024428853a3a53");
const index = client.initIndex("users");

//antd
const { confirm } = Modal;
const { Text } = Typography;

export default function UserList() {
  const [dataSource, setDataSource] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [regionList, setRegionList] = useState([]);
  const [roleList, setRoleList] = useState([]);
  const [isRegionDisabled, setIsRegionDisabled] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [skeletonLoading, setSekeletonLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const addUserForm = useRef(null);
  const updateUserForm = useRef(null);
  const { roleId, region, username } = JSON.parse(localStorage.getItem("token"));
  const getUsersExpandRole = async () => {
    const usersCollection = query(collection(db, "users"), orderBy("username"));
    const rolesCollection = query(collection(db, "roles"));
    const usersSnapshot = await getDocs(usersCollection);
    const rolesSnapshot = await getDocs(rolesCollection);
    const usersData = usersSnapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    const rolesData = rolesSnapshot.docs.map((doc) => ({ ...doc.data() }));

    const joinedData = usersData.map((user) => ({
      id: user.id,
      username: user.username,
      password: user.password,
      roleState: user.roleState,
      default: user.default,
      region: user.region,
      roleId: user.roleId,
      role: rolesData.filter((role) => user.roleId === role.id)[0],
    }));

    return joinedData;
  };

  useEffect(() => {
    const roleObj = {
      1: "superAdmin",
      2: "regionAdmin",
      3: "branchAdmin",
    };
    if (searchQuery.trim() === "") {
      getUsersExpandRole()
        .then((usersExpandRole) => {
          const list = usersExpandRole;
          setDataSource(
            roleObj[roleId] === "superAdmin"
              ? list
              : [
                  ...list.filter((item) => item.username === username),
                  ...list.filter((item) => item.region === region && roleObj[item.roleId] === "branchAdmin"),
                ]
          );
        })
        .then(() => setSekeletonLoading(false))
        .catch((error) => {
          message.error("Error fetching users details from database", 5);
          console.error("Error fetching users: ", error);
        });
    } else {
      index
        .search(searchQuery.trim())
        .then(async ({ hits }) => {
          const rolesCollection = query(collection(db, "roles"));
          const rolesSnapshot = await getDocs(rolesCollection);
          const rolesData = rolesSnapshot.docs.map((doc) => ({ ...doc.data() }));
          const list = hits.map((hit) => {
            let result = hit;
            result.role = rolesData.filter((role) => hit.roleId === role.id)[0];
            result.id = hit.objectID;
            return result;
          });
          setDataSource(
            roleObj[roleId] === "superAdmin"
              ? list
              : [
                  ...list.filter((item) => item.username === username),
                  ...list.filter((item) => item.region === region && roleObj[item.roleId] === "branchAdmin"),
                ]
          );
        })
        .then(() => setSekeletonLoading(false))
        .catch((err) => {
          message.error("Failed to search the user, please try again", 5);
          console.error(err);
        });
    }
  }, [roleId, region, username, searchQuery]);
  const getRegions = async () => {
    const regionsCollectionRef = query(collection(db, "regions"), orderBy("title"));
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
  useEffect(() => {
    getRegions();
  }, []);

  useEffect(() => {
    getRoles();
  }, [dataSource]);
  const { id } = JSON.parse(localStorage.getItem("token"));
  const isRegionAdminstrator = (item) => {
    if (item.id === id) {
      return true;
    }
  };
  const columns = [
    {
      title: "Region",
      dataIndex: "region",
      filters: [...regionList.map((item) => ({ text: item.title, value: item.value })), { text: "Global", value: "Global" }],
      onFilter: (value, item) => {
        if (value === "Global") {
          return item.region === "";
        }
        return item.region === value;
      },
      sorter: (a, b) => a.region.localeCompare(b.region),
      key: "region",
      render: (region) => {
        return <b>{region === "" ? "Global" : region}</b>;
      },
    },
    {
      title: "Role Name",
      dataIndex: "role",
      filters: [...roleList.map((item) => ({ text: item.roleName, value: item.roleType }))],
      sorter: (a, b) => a.roleId - b.roleId,
      onFilter: (value, item) => {
        return item.roleId === value;
      },
      key: "role",
      render: (role) => {
        return role?.roleName;
      },
    },
    {
      title: "Username",
      dataIndex: "username",
      key: "username",
      sorter: (a, b) => a.username.localeCompare(b.username),
    },
    {
      title: "User Status",
      dataIndex: "roleState",
      key: "userStatus",
      filters: [
        { text: "True", value: true },
        { text: "False", value: false },
      ],
      onFilter: (value, item) => {
        return item.roleState === value;
      },
      render: (roleState, item) => {
        return (
          <Switch
            checked={roleState}
            disabled={item.default}
            checkedChildren="On"
            unCheckedChildren="Off"
            loading={loadingStatus}
            onChange={() => switchRoleState(item)}
          ></Switch>
        );
      },
    },
    {
      title: "Function",
      render: (item) => {
        return (
          <div>
            <Button
              danger
              shape="circle"
              icon={<DeleteOutlined />}
              disabled={item.default || isRegionAdminstrator(item)}
              onClick={() => confirmDelete(item)}
            />
            <Button type="primary" shape="circle" icon={<EditOutlined />} disabled={item.default} onClick={() => updateUser(item)} />
          </div>
        );
      },
    },
  ];
  const switchRoleState = (item) => {
    setLoadingStatus(true);
    const usersCollectionRef = collection(db, "users");
    const userDocRef = doc(usersCollectionRef, item.id);
    getDoc(userDocRef)
      .then((doc) => {
        if (doc.exists()) {
          console.log("doc exists");
          updateDoc(userDocRef, { roleState: !item.roleState }).then(() => {
            item.roleState = !item.roleState;
            setDataSource([...dataSource]);
            setLoadingStatus(false);
            message.success("Access permission updated successfully", 5);
          });
        } else {
          setLoadingStatus(false);
          message.error("Error upading user status", 5);
          console.log("Error: Document does not exists");
        }
      })
      .catch((error) => {
        setLoadingStatus(false);
        message.error("Error upading user status", 5);
        console.error("Error fetching documents: ", error);
      });
  };
  const confirmDelete = (item) => {
    confirm({
      title: (
        <div>
          Are you do you want to delete user: <b>{item.username}</b>
        </div>
      ),
      icon: <ExclamationCircleFilled />,
      content: "",
      onOk() {
        console.log("OK delete");
        deleteUser(item);
      },
      onCancel() {
        console.log("Cancel delete");
      },
    });
  };
  const deleteUser = (item) => {
    const userDocRef = doc(db, "users", item.id);
    deleteDoc(userDocRef)
      .then(() => {
        message.success(`User ${item.username} deleted successfully `);
        setDataSource(dataSource.filter((data) => data.id !== item.id));
      })
      .catch((error) => {
        message.error(`Error deleting user ${item.username}`);
        console.error("Error deleting document: ", error);
      });
  };

  const addUser = () => {
    addUserForm.current
      .validateFields()
      .then(async (value) => {
        console.log(value.username);
        const usersCollectionRef = collection(db, "users");
        addDoc(usersCollectionRef, { ...value, roleState: true, default: false, createdTime: Date.now() })
          .then((docRef) => {
            console.log("Document written with ID: ", docRef.id);
            return getDoc(docRef);
          })
          .then((doc) => {
            console.log("Added document data: ", doc.data(), doc.id);
            message.success(
              <>
                User: <Text strong>{doc.data().username}</Text> successfully added{" "}
              </>,
              5
            );
            setDataSource([...dataSource, { ...doc.data(), role: roleList.filter((item) => item.id === doc.data().roleId)[0], id: doc.id }]);
            setIsAddModalOpen(false);
            addUserForm.current.resetFields();
          })
          .catch((error) => {
            message.error("Error in adding the user, please try again");
            console.error("Error adding document: ", error);
            setIsAddModalOpen(false);
          });
      })
      .catch((err) => {
        message.error("Please fill in the required fields to add a user");
        console.error("Error adding document: ", err);
      });
  };
  const updateUser = (item) => {
    setTimeout(() => {
      updateUserForm.current.setFieldsValue(item);
      if (item.roleId === 1) {
        setIsRegionDisabled(true);
      } else {
        setIsRegionDisabled(false);
      }
    }, 0);

    setIsUpdateModalOpen(true);
    setCurrentItem(item);
  };

  const updateUserOk = () => {
    updateUserForm.current.validateFields().then((value) => {
      setIsRegionDisabled(!isRegionDisabled);
      const userRef = doc(db, "users", currentItem.id);
      updateDoc(userRef, value)
        .then(() => {
          setIsUpdateModalOpen(false);
          setDataSource(
            dataSource.map((item) => {
              if (item.id === currentItem.id) {
                return { ...item, ...value, role: roleList.filter((data) => data.id === value.roleId)[0] };
              }
              return item;
            })
          );
          message.success(`User details for ${currentItem.username} updated successfully`, 5);
        })
        .catch((error) => {
          message.error(`Error updaing the user details for ${currentItem.username}`, 5);
          console.error("Error updating document: ", error);
        });
    });
  };
  const handleQueryChange = (event) => {
    setSearchQuery(event.target.value);
  };
  console.log(dataSource);
  return (
    <Spin spinning={skeletonLoading}>
      <Input
        value={searchQuery}
        onChange={handleQueryChange}
        placeholder="Search by Username"
        style={{
          width: 200,
          marginBottom: 10,
        }}
        suffix={<SearchOutlined />}
        allowClear
      />
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <PageHeader title="User List"></PageHeader>
          <div style={{ float: "right" }}>
            <Button
              type="primary"
              onClick={() => {
                setIsAddModalOpen(true);
              }}
            >
              <b>
                <UserAddOutlined style={{ fontSize: "16px" }} /> Add User
              </b>
            </Button>
          </div>
        </div>
        <Skeleton active loading={skeletonLoading}>
          <Table dataSource={dataSource} columns={columns} pagination={{ pageSize: 5 }} rowKey={(item) => item.id}></Table>
        </Skeleton>

        <Modal
          open={isAddModalOpen}
          title="Add User"
          okText="Add"
          cancelText="Cancel"
          onCancel={() => {
            addUserForm.current.resetFields();
            setIsAddModalOpen(false);
          }}
          onOk={() => addUser()}
        >
          <UserForm ref={addUserForm} regionList={regionList} roleList={roleList}></UserForm>
        </Modal>

        <Modal
          open={isUpdateModalOpen}
          title="Update User"
          okText="Update"
          cancelText="Cancel"
          onCancel={() => {
            setIsUpdateModalOpen(false);
            setIsRegionDisabled(!isRegionDisabled);
          }}
          onOk={() => updateUserOk()}
        >
          <UserForm
            ref={updateUserForm}
            regionList={regionList}
            roleList={roleList}
            isRegionDisabled={isRegionDisabled}
            isUpdate={true}
            item={currentItem}
          ></UserForm>
        </Modal>
      </div>
    </Spin>
  );
}
