import React, { useEffect, useState } from "react";

//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Table, Tag, Button, Modal, Skeleton, message, Image, Input, Spin } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, SearchOutlined } from "@ant-design/icons";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, doc, deleteDoc, query, orderBy } from "firebase/firestore";

//router
import { useNavigate } from "react-router-dom";

//AlgoliaSearch
import algoliasearch from "algoliasearch";
const client = algoliasearch("8YK780EVWC", "4a879c6e92e69b70b3024428853a3a53");
const index = client.initIndex("inventory");

const { confirm } = Modal;

export default function InventoryList() {
  const [dataSource, setDataSource] = useState([]);
  const [category, setCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const getData = async () => {
    const inventoryCollectionRef = collection(db, "inventory"); // reference to the collection
    const q = query(inventoryCollectionRef, orderBy("itemName"));
    try {
      const data = await getDocs(q);
      const filteredData = data.docs.map((doc) => {
        let inventories = doc.data();
        inventories.objectID = doc.id;
        return inventories;
      });
      return filteredData;
    } catch (error) {
      console.log(error);
    }
  };

  const getCategory = async () => {
    const categoryCollectionRef = collection(db, "category"); // reference to the collection
    const q = query(categoryCollectionRef);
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
    // Promise.all([getData().then((data) => setDataSource(data)), getCategory().then((data) => setCategory(data))]).then(() => setLoading(false));
    getCategory()
      .then((data) => setCategory(data))
      .then(() => setLoading(false));
  }, []);
  console.log(category);
  const columns = [
    {
      title: "Image",
      dataIndex: "imageURL",
      key: "imageURL",
      render: (imageURL) => {
        imageURL = imageURL
          ? imageURL
          : "https://firebasestorage.googleapis.com/v0/b/inventory-management-sys-f1f56.appspot.com/o/images%2Finventory%2FerrorImage.png?alt=media&token=9ec10b68-18d5-4bb8-8a11-e41d771abf81";
        return <Image width={100} height={100} src={imageURL} />;
      },
    },
    {
      title: "Item Name",
      dataIndex: "itemName",
      key: "itemName",
      align: "left",
      sorter: (a, b) => a.itemName.localeCompare(b.itemName),
      render: (itemName, item) => {
        return (
          <div style={{ float: "left" }}>
            <Button type="link" block onClick={() => navigate(`/app/inventory-manage/preview/${item.objectID}`)}>
              {itemName}
            </Button>
          </div>
        );
      },
    },
    {
      title: "Category",
      dataIndex: "categoryId",
      key: "categoryId",
      filters: [...category.map((item) => ({ text: item.title, value: item.id }))],
      onFilter: (value, item) => {
        return item.categoryId === value;
      },
      render: (categoryId) => {
        if (categoryId) {
          if (category.find((obj) => obj.id === categoryId)) {
            return <Tag color="cyan">{category.find((obj) => obj.id === categoryId)?.title}</Tag>;
          } else {
            return <Tag color="red">Category Removed</Tag>;
          }
        } else {
          return <Tag color="red">No Category</Tag>;
        }
      },
    },
    {
      title: "Stock On Hand",
      dataIndex: "stock",
      key: "stock",
      sorter: (a, b) => a.stock - b.stock,
    },
    {
      title: "Reorder Point",
      dataIndex: "reorderPoint",
      key: "reorderPoint",
      sorter: (a, b) => a.reorderPoint - b.reorderPoint,
    },
    {
      title: "Storage Box No.",
      dataIndex: "storageBoxNo",
      key: "storageBoxNo",
      sorter: (a, b) => a.storageBoxNo - b.storageBoxNo,
    },
    {
      title: "Function",
      render: (item) => {
        return (
          <div>
            <Button danger shape="circle" icon={<DeleteOutlined />} onClick={() => confirmDelete(item)} />
            <Button type="primary" shape="circle" icon={<EditOutlined />} onClick={() => navigate(`/app/inventory-manage/update/${item.objectID}`)} />
          </div>
        );
      },
    },
  ];
  const confirmDelete = (item) => {
    confirm({
      title: (
        <div>
          Do you want to delete this inventory item: <b>{item.itemName}</b>
        </div>
      ),
      icon: <ExclamationCircleFilled />,
      content: "",
      onOk() {
        deleteInventory(item);
      },
      onCancel() {},
    });
  };
  const deleteInventory = async (item) => {
    setLoading(true);
    const inventoryDoc = doc(db, "inventory", item.objectID);

    try {
      await deleteDoc(inventoryDoc).then(
        () => setLoading(false),
        message.success("Inventory successfully deleted", 5),
        setDataSource(dataSource.filter((data) => data.objectID !== item.objectID))
      );
    } catch (error) {
      message.error(error);
    }
  };

  useEffect(() => {
    setLoading(true);
    if (searchQuery.trim() === "") {
      getData()
        .then((data) => setDataSource(data))
        .then(() => setLoading(false));
      // index
      //   .browseObjects({
      //     batch: (batch) => {
      //       console.log(batch);
      //       hits = hits.concat(batch);
      //       console.log(hits);
      //     },
      //   })
      //   .then(() => setDataSource(hits))
      //   .then(() => setLoading(false))
      //   .catch((err) => {
      //     console.error(err);
      //   });
    } else {
      index
        .search(searchQuery.trim())
        .then(({ hits }) => {
          setDataSource(hits);
        })
        .then(() => setLoading(false))
        .catch((err) => {
          console.error(err);
        });
    }
  }, [searchQuery]);

  const handleQueryChange = (event) => {
    setSearchQuery(event.target.value);
  };
  return (
    <Spin spinning={loading}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <PageHeader title="Inventory List"></PageHeader>
        <Input
          value={searchQuery}
          onChange={handleQueryChange}
          placeholder="Search"
          style={{
            width: 200,
            marginBottom: 10,
          }}
          suffix={<SearchOutlined />}
          allowClear
        />
        {/* {results.map((result) => (
          <div key={result.objectID}>
            <h2>{result.objectID}</h2>
            <p>{result.itemName}</p>
          </div>
        ))} */}
      </div>
      <Skeleton active loading={loading}>
        <Table dataSource={dataSource} columns={columns} pagination={{ pageSize: 5 }} rowKey={(item) => item.objectID}></Table>
      </Skeleton>
    </Spin>
  );
}
