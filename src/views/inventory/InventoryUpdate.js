import React, { useEffect, useState } from "react";
//router
import { useNavigate, useParams } from "react-router-dom";
//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Steps, Button, Input, Form, Select, message, Skeleton, InputNumber, Upload, Row, Col, Spin } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import style from "./Inventory.module.css";

//firebase
import { db, storage } from "../../firebase/firebase-config";
import { collection, updateDoc, query, getDocs, doc, getDoc, orderBy } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
const { TextArea } = Input;
const { Option } = Select;
export default function InventoryUpdate() {
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categoryList, setCategoryList] = useState([]);
  const [defaultUploadFile, setDefaultUploadFile] = useState([]);
  const [isFileRemoved, setIsFileRemoved] = useState(false);
  const inventoryId = useParams();
  const navigate = useNavigate();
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
      inventoryDetailsForm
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
      span: 5,
    },
    wrapperCol: {
      span: 8,
    },
  };
  //Same
  const [inventoryDetailsForm] = Form.useForm();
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
  const getData = async () => {
    const inventoryCollectionRef = doc(db, "inventory", inventoryId.id); // reference to the collection
    try {
      const docSnap = await getDoc(inventoryCollectionRef);
      let {
        itemName,
        categoryId,
        stock,
        reorderPoint,
        storageBoxNo,
        subCompartment,
        weight,
        length,
        width,
        thickness,
        brand,
        model,
        vendor,
        description,
        note,
        imageURL,
      } = docSnap.data();
      inventoryForm.setFieldsValue({ itemName, categoryId });
      const imageObj = {
        uid: "1",
        name: `${itemName}.jpg`,
        status: "done",
        url: imageURL,
      };
      if (imageURL != null) {
        setDefaultUploadFile([imageObj]);
      }
      inventoryDetailsForm.setFieldsValue({
        stock,
        reorderPoint,
        storageBoxNo,
        subCompartment,
        weight,
        length,
        width,
        thickness,
        brand,
        model,
        vendor,
        description,
        note,
        // upload: [imageObj],
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getCategory().then(() => getData().then(() => setLoading(false)));
  }, []);
  const normFile = (e) => {
    console.log("Upload event:", e);
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const inventoryDoc = doc(db, "inventory", inventoryId.id);
  const updateInventory = async () => {
    try {
      setLoading(true);
      const inventoryFormData = inventoryForm.getFieldValue();
      const inventoryDetailsFormData = inventoryDetailsForm.getFieldValue();
      const upload = inventoryDetailsFormData.upload;
      console.log(upload);
      if (upload === undefined || upload.length === 0) {
        delete inventoryDetailsFormData.upload;
        updateDoc(inventoryDoc, {
          ...inventoryFormData,
          ...inventoryDetailsFormData,
          subCompartment: inventoryDetailsFormData.subCompartment ? inventoryDetailsFormData.subCompartment : null,
          brand: inventoryDetailsFormData.brand ? inventoryDetailsFormData.brand : null,
          model: inventoryDetailsFormData.model ? inventoryDetailsFormData.model : null,
          vendor: inventoryDetailsFormData.vendor ? inventoryDetailsFormData.vendor : null,
          description: inventoryDetailsFormData.description ? inventoryDetailsFormData.description : null,
          note: inventoryDetailsFormData.note ? inventoryDetailsFormData.note : null,
          updatedTime: Date.now(),
          region: User.region ? User.region : "Global",
          updatedBy: User.id,
          roleId: User.roleId,
          ...(isFileRemoved ? { imageURL: null } : {}),
        })
          .then(() => navigate("/app/inventory-manage/list"))
          .then(() => message.success("Inventory successfully updated", 5))
          .then(() => setLoading(false));
      } else {
        const imageRef = ref(storage, `images/inventory/${upload[0].uid}`);
        uploadBytes(imageRef, upload[0].originFileObj)
          .then((snapshot) => {
            return getDownloadURL(snapshot.ref);
          })
          .then((downloadURL) => {
            delete inventoryDetailsFormData.upload;
            updateDoc(inventoryDoc, {
              ...inventoryFormData,
              ...inventoryDetailsFormData,
              subCompartment: inventoryDetailsFormData.subCompartment ? inventoryDetailsFormData.subCompartment : null,
              brand: inventoryDetailsFormData.brand ? inventoryDetailsFormData.brand : null,
              model: inventoryDetailsFormData.model ? inventoryDetailsFormData.model : null,
              vendor: inventoryDetailsFormData.vendor ? inventoryDetailsFormData.vendor : null,
              description: inventoryDetailsFormData.description ? inventoryDetailsFormData.description : null,
              note: inventoryDetailsFormData.note ? inventoryDetailsFormData.note : null,
              updatedTime: Date.now(),
              region: User.region ? User.region : "Global",
              createdBy: User.id,
              roleId: User.roleId,
              imageURL: downloadURL,
            })
              .then(() => navigate("/app/inventory-manage/list"))
              .then(() => message.success("Inventory successfully updated", 5))
              .then(() => setLoading(false));
          });
      }
      // console.log(inventoryFormData);
      // console.log(inventoryDetailsFormData);
      // const inventoryDoc = doc(db, "inventory", inventoryId.id);
      // await updateDoc(inventoryDoc, { ...inventoryFormData, ...inventoryDetailsFormData }).then(
      //   () => setLoading(false),
      //   message.success("Inventory successfully updated", 5)
      // );
    } catch (error) {
      console.log(error);
    }
  };
  const removeFile = (file, fileList) => {
    setIsFileRemoved(true);
    console.log("Removed file:", file);
    console.log("Remaining files:", fileList);
  };
  return (
    <div>
      <Spin spinning={loading}>
        <Skeleton active loading={loading}>
          <PageHeader onBack={() => navigate("/app/inventory-manage/list")} title="Update Inventory Item" className="site-page-header" />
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
              <Form labelAlign="left" form={inventoryDetailsForm} name="inventoryDetailsForm" {...layout}>
                <Form.Item label="Current Stock" name="stock" rules={[{ required: true, message: "Please input the opening stock" }]}>
                  <InputNumber min={0} addonAfter="Qty" />
                </Form.Item>

                <Form.Item label="Reorder Point" name="reorderPoint" rules={[{ required: true, message: "Please input the reorder point" }]}>
                  <InputNumber min={0} addonAfter="Qty" />
                </Form.Item>
                <Form.Item label="Storage Box No." name="storageBoxNo" rules={[{ required: true, message: "Please input the storage box number" }]}>
                  <InputNumber min={0} style={{ width: 242 }} />
                </Form.Item>
                <Form.Item label="Sub-Compartment" name="subCompartment">
                  <Input style={{ width: 242 }} />
                </Form.Item>
                <Form.Item label="Weight" name="weight" rules={[{ required: true, message: "Please input the weight" }]}>
                  <InputNumber min={0} addonAfter="kg" />
                </Form.Item>
                <Form.Item label="Dimensions (LWT)" style={{ marginBottom: 0 }}>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Form.Item name="length" rules={[{ required: true, message: "Please input a minimum length of 1" }]}>
                        <InputNumber style={{ width: 100 }} min={0.1} step="0.1" placeholder="Length" />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="width" rules={[{ required: true, message: "Please enter a minimum width of 1" }]}>
                        <InputNumber style={{ width: 100 }} min={0.1} step="0.1" placeholder="Width" />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="thickness" rules={[{ required: true, message: "Please enter a minimum thickness of 1" }]}>
                        <InputNumber style={{ width: 140 }} min={0.1} step="0.1" placeholder="Thinkness" addonAfter="mm" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Form.Item>

                <Form.Item label="Brand" name="brand">
                  <Input />
                </Form.Item>
                <Form.Item label="Model" name="model">
                  <Input />
                </Form.Item>
                <Form.Item label="Vendor" name="vendor">
                  <Input />
                </Form.Item>
                <Form.Item label="Description" name="description">
                  <TextArea
                    showCount
                    maxLength={100}
                    style={{
                      height: 120,
                    }}
                  />
                </Form.Item>
                <Form.Item label="Note" name="note">
                  <TextArea
                    showCount
                    maxLength={100}
                    style={{
                      height: 120,
                    }}
                  />
                </Form.Item>
                <Form.Item name="upload" label="Inventory Image" valuePropName="fileList" getValueFromEvent={normFile} extra="Maximum 1 Image">
                  <Upload
                    listType="picture"
                    maxCount={1}
                    accept=".png,.jpg,.jpeg"
                    beforeUpload={(file) => {
                      console.log(test, { file });
                      return false;
                    }}
                    onPreview={() => {
                      return false;
                    }}
                    defaultFileList={defaultUploadFile}
                    onRemove={removeFile}
                  >
                    <Button icon={<UploadOutlined />}>Upload</Button>
                  </Upload>
                </Form.Item>
                {/* <Form.Item
                name="tireType"
                label="Tire Type"
                hasFeedback
                rules={[
                  {
                    required: true,
                    message: "Please select a tire type",
                  },
                ]}
              >
                <Select placeholder="Please select a tire type">
                  <Option value="P">P</Option>
                  <Option value="LT">LT</Option>
                </Select>
              </Form.Item>

              <Form.Item label="Tire Width" name="tireWidth" rules={[{ required: true, message: "Please input the tire width" }]}>
                <InputNumber min={0} addonAfter="mm" />
              </Form.Item>

              <Form.Item label="Aspect Ratio" name="aspectRatio" rules={[{ required: true, message: "Please input the aspect ratio" }]}>
                <InputNumber min={0} addonAfter="%" />
              </Form.Item>

              <Form.Item label="Construction" name="construction" rules={[{ required: true, message: "Please input the construction" }]}>
                <Input />
              </Form.Item>

              <Form.Item label="Rim/Wheel Diameter" name="rimDiameter" rules={[{ required: true, message: "Please input the Rim Diameter" }]}>
                <InputNumber min={0} addonAfter="Inch" />
              </Form.Item>

              <Form.Item
                name="speedRating"
                label="Speed Rating/Symbol"
                hasFeedback
                rules={[
                  {
                    required: true,
                    message: "Please select a Speed Rating",
                  },
                ]}
              >
                <Select placeholder="Please select a Speed Rating">
                  <Option value="P">P</Option>
                  <Option value="LT">LT</Option>
                </Select>
              </Form.Item>

              <Form.Item label="Load Index">
                <Form.Item name="loadIndex" noStyle>
                  <InputNumber min={75} max={150} />
                </Form.Item>
              </Form.Item> */}
              </Form>
            </div>
            <div className={current === 2 ? "" : style.hidden}></div>
          </div>

          <div style={{ marginTop: "50px" }}>
            {current === 2 && (
              <span>
                <Button style={{ margin: "0 8px" }} type="primary" onClick={() => updateInventory()}>
                  Save Item
                </Button>
                <Button>Save as draft</Button>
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
        </Skeleton>
      </Spin>
    </div>
  );
}
