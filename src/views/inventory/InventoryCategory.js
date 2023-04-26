import React, { useEffect, useState, useRef, useContext } from "react";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Table, Button, Modal, message, Skeleton, Form, Input, Typography, Spin } from "antd";
import { DeleteOutlined, ExclamationCircleFilled, FolderAddOutlined, SearchOutlined } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, orderBy, doc, deleteDoc, updateDoc, addDoc } from "firebase/firestore";

//AlgoliaSearch
import algoliasearch from "algoliasearch";
const client = algoliasearch("8YK780EVWC", "4a879c6e92e69b70b3024428853a3a53");
const index = client.initIndex("category");

//antd
const { confirm } = Modal;
const { Text } = Typography;

export default function InventoryCategory() {
  const [category, setCategory] = useState([]);
  const [skeletonLoading, setSkeletonLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const addCategoryForm = useRef(null);
  const EditableContext = React.createContext(null);
  const getCategory = async () => {
    const categoryCollectionRef = collection(db, "category"); // reference to the collection
    const q = query(categoryCollectionRef, orderBy("title"));
    try {
      const data = await getDocs(q);
      const filteredData = data.docs.map((doc) => {
        let categories = doc.data();
        categories.id = doc.id;
        return categories;
      });
      return filteredData;
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getCategory();
        setCategory(data);
      } catch (error) {
        message.error("Error fetching category data: ", error, 5);
        console.error("Error fetching category data: ", error);
      } finally {
        setSkeletonLoading(false);
      }
    };
    if (searchQuery.trim() === "") {
      fetchData();
    } else {
      index
        .search(searchQuery.trim())
        .then(({ hits }) => {
          const list = hits.map((hit) => {
            let result = hit;
            result.id = hit.objectID;
            return result;
          });
          setCategory(list);
        })
        .then(() => setSkeletonLoading(false))
        .catch((err) => {
          console.error(err);
        });
    }
  }, [searchQuery]);

  const handleSave = async (record) => {
    setSkeletonLoading(true);

    const categoryRef = doc(db, "category", record.id);
    await updateDoc(categoryRef, { title: record.title, value: record.title })
      .then(
        () =>
          setCategory(
            category.map((item) => {
              if (item.id === record.id) {
                return { id: item.id, title: record.title, value: record.title };
              }
              return item;
            })
          ),
        setSkeletonLoading(false)
      )
      .then(() =>
        message.success(
          <>
            Category <Text strong>{record.title}</Text> has been successfully updated
          </>,
          5
        )
      );
  };

  const columns = [
    // {
    //   title: "ID",
    //   dataIndex: "id",
    //   key: "id",
    //   render: (id) => {
    //     return <b>{id}</b>;
    //   },
    // },
    {
      title: "Category Name",
      dataIndex: "title",
      key: "title",
      onCell: (record) => ({
        record,
        editable: true,
        dataIndex: "title",
        title: "Category Name",
        handleSave,
      }),
    },
    {
      title: "Function",
      render: (item) => {
        return (
          <div>
            <Button danger shape="circle" icon={<DeleteOutlined />} onClick={() => confirmDelete(item)} />
          </div>
        );
      },
    },
  ];
  const confirmDelete = (item) => {
    confirm({
      title: (
        <div>
          Do you want to delete category:
          <b> {item.title}</b>
        </div>
      ),
      icon: <ExclamationCircleFilled />,
      content: "",
      onOk() {
        deleteCategory(item);
      },
      onCancel() {},
    });
  };
  const deleteCategory = (item) => {
    setSkeletonLoading(true);
    const categoryRef = doc(db, "category", item.id);
    deleteDoc(categoryRef)
      .then(() => {
        message.success(`Category: ${item.title} has been successfully deleted`, 5);
        setCategory(category.filter((data) => data.id !== item.id));
      })
      .then(() => setSkeletonLoading(false))
      .catch((error) => {
        message.error(`Error deleting the category: ${item.title}`, 5);
        console.error("Error deleting document: ", error);
      });
  };
  const EditableRow = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
      <Form form={form} component={false}>
        <EditableContext.Provider value={form}>
          <tr {...props} />
        </EditableContext.Provider>
      </Form>
    );
  };
  const EditableCell = ({ title, editable, children, dataIndex, record, handleSave, ...restProps }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef(null);
    const form = useContext(EditableContext);
    useEffect(() => {
      if (editing) {
        inputRef.current.focus();
      }
    }, [editing]);
    const toggleEdit = () => {
      setEditing(!editing);
      form.setFieldsValue({
        [dataIndex]: record[dataIndex],
      });
    };
    const save = async () => {
      try {
        const values = await form.validateFields();
        toggleEdit();
        handleSave({
          ...record,
          ...values,
        });
      } catch (errInfo) {
        console.log("Save failed:", errInfo);
      }
    };
    let childNode = children;
    if (editable) {
      childNode = editing ? (
        <Form.Item
          style={{
            margin: 0,
          }}
          name={dataIndex}
          rules={[
            {
              required: true,
              message: `${title} is required.`,
            },
          ]}
        >
          <Input ref={inputRef} onPressEnter={save} onBlur={save} />
        </Form.Item>
      ) : (
        <div
          className="editable-cell-value-wrap"
          style={{
            paddingRight: 24,
          }}
          onClick={toggleEdit}
        >
          {children}
        </div>
      );
    }
    return <td {...restProps}>{childNode}</td>;
  };
  const addCategory = async (values) => {
    setSkeletonLoading(true);
    const categoryRef = collection(db, "category");
    await addDoc(categoryRef, { title: values.title, value: values.title })
      .then(() => getCategory().then((data) => setCategory(data)))
      .then(() => setSkeletonLoading(false), addCategoryForm.current.resetFields())
      .then(() => message.success(`Category '${values.title}' has been added.`, 5))
      .catch((error) => {
        console.error("Error adding document: ", error);
        message.error(`Error adding category '${values.title}'.`, 5);
      });
  };
  const handleQueryChange = (event) => {
    setSearchQuery(event.target.value);
  };
  return (
    <div>
      <Spin spinning={skeletonLoading}>
        <Input
          value={searchQuery}
          onChange={handleQueryChange}
          placeholder="Search by Category Name"
          style={{
            width: 230,
            marginBottom: 10,
          }}
          suffix={<SearchOutlined />}
          allowClear
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <PageHeader title="Inventory Category List"></PageHeader>
          <Form onFinish={addCategory} ref={addCategoryForm}>
            <Form.Item
              name="title"
              rules={[
                {
                  required: true,
                  message: "Please input the category name",
                },
              ]}
              style={{ display: "inline-block", marginRight: "16px", marginBottom: "0" }}
            >
              <Input placeholder="New category name" />
            </Form.Item>
            <Form.Item style={{ display: "inline-block", marginBottom: "0" }}>
              <Button htmlType="submit" type="primary" style={{ display: "flex", alignItems: "center" }}>
                <FolderAddOutlined style={{ fontSize: "20px" }} />
                <Text strong style={{ color: "white" }}>
                  Add category
                </Text>
              </Button>
            </Form.Item>
          </Form>
        </div>
        <Skeleton active loading={skeletonLoading}>
          <Table
            dataSource={category}
            columns={columns}
            rowKey={(item) => item.id}
            pagination={{ pageSize: 5 }}
            components={{
              body: {
                row: EditableRow,
                cell: EditableCell,
              },
            }}
          ></Table>
        </Skeleton>
      </Spin>
    </div>
  );
}
