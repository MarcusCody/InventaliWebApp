import React, { useEffect, useState, useRef } from "react";
//router
import { useNavigate } from "react-router-dom";
//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Steps, Button, Input, Form, Select, message } from "antd";
import style from "./Inventory.module.css";
//firebase
import { db, storage } from "../../firebase/firebase-config";
import { collection, addDoc, query, getDocs, orderBy } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import InventoryDetailsForm from "../../components/inventory-manage/InventoryDetailsForm";

const { Option } = Select;
export default function CreateInventory() {
  const [current, setCurrent] = useState(0);
  const [categoryList, setCategoryList] = useState([]);
  const navigate = useNavigate();
  const addInventoryDetailsForm = useRef(null);
  const User = JSON.parse(localStorage.getItem("token"));
  const next = () => {
    if (current === 0) {
      inventoryForm
        .validateFields()
        .then((res) => {
          console.log(res);
          setCurrent(current + 1);
        })
        .catch((error) => {
          console.log(error);
        });
    } else if (current === 1) {
      addInventoryDetailsForm.current
        .validateFields()
        .then((value) => {
          console.log(value);
          setCurrent(current + 1);
        })
        .catch((error) => console.log(error));
    } else {
      setCurrent(current + 1);
    }
  };
  const prev = () => {
    setCurrent(current - 1);
  };
  const layout = {
    labelCol: {
      span: 4,
    },
    wrapperCol: {
      span: 8,
    },
  };
  //Same

  const [inventoryForm] = Form.useForm();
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
      setCategoryList(filteredData);
      //   return filteredData;
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getCategory();
    // axios.get("http://localhost:5000/categories").then((res) => setCategoryList(res.data));
  }, []);

  const saveInventory = () => {
    const inventoryCollectionRef = collection(db, "inventory"); // reference to the collection
    try {
      const inventoryFormData = inventoryForm.getFieldValue();
      const addInventoryDetailsFormData = addInventoryDetailsForm.current.getFieldValue();
      const upload = addInventoryDetailsFormData.upload;
      console.log(upload);
      if (upload === undefined) {
        delete addInventoryDetailsFormData.upload;
        addDoc(inventoryCollectionRef, {
          ...inventoryFormData,
          ...addInventoryDetailsFormData,
          createdTime: Date.now(),
          region: User.region ? User.region : "Global",
          createdBy: User.id,
          roleId: User.roleId,
          imageURL: null,
        })
          .then(() => navigate("/app/inventory-manage/list"))
          .then(() => message.success("Inventory successfully added", 5));
      } else {
        const imageRef = ref(storage, `images/inventory/${upload[0].uid}`);
        uploadBytes(imageRef, upload[0].originFileObj)
          .then((snapshot) => {
            return getDownloadURL(snapshot.ref);
          })
          .then((downloadURL) => {
            delete addInventoryDetailsFormData.upload;
            addDoc(inventoryCollectionRef, {
              ...inventoryFormData,
              ...addInventoryDetailsFormData,
              createdTime: Date.now(),
              region: User.region ? User.region : "Global",
              createdBy: User.id,
              roleId: User.roleId,
              imageURL: downloadURL,
            })
              .then(() => navigate("/app/inventory-manage/list"))
              .then(() => message.success("Inventory successfully added", 5));
          });
      }
    } catch (error) {
      message.error("Error adding the inventory item");
      console.log(error);
    }
  };
  return (
    <div>
      <PageHeader title="Create Inventory Item" className="site-page-header" />
      <Steps
        current={current}
        items={[
          {
            title: "Basic inventory information",
            description: "Title and Category",
          },
          {
            title: "Inventory Item Details",
          },
          {
            title: "Save Inventory Item",
          },
        ]}
      />

      <div style={{ marginTop: "50px" }}>
        <div className={current === 0 ? "" : style.hidden}>
          <Form labelAlign="left" form={inventoryForm} {...layout} name="basic" initialValues={{}} autoComplete="off">
            <Form.Item
              label="Item Name"
              name="itemName"
              rules={[
                {
                  required: true,
                  message: "Please input Item Name",
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Item Category"
              name="categoryId"
              rules={[
                {
                  required: true,
                  message: "Please select the Item Category",
                },
              ]}
            >
              <Select>
                {categoryList.map((item) => (
                  <Option value={item.id} key={item.id}>
                    {item.title}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Form>
        </div>
        <div className={current === 1 ? "" : style.hidden}>
          <InventoryDetailsForm ref={addInventoryDetailsForm}></InventoryDetailsForm>
        </div>
        <div className={current === 2 ? "" : style.hidden}></div>
      </div>

      <div style={{ marginTop: "50px" }}>
        {current === 2 && (
          <span>
            <Button style={{ margin: "0 8px" }} type="primary" onClick={() => saveInventory()}>
              Save Item
            </Button>
          </span>
        )}
        {current < 2 && (
          <Button type="primary" onClick={() => next()}>
            Next
          </Button>
        )}

        {current > 0 && (
          <Button style={{ margin: "0 8px" }} onClick={() => prev()}>
            Previous
          </Button>
        )}
      </div>
    </div>
  );
}
