import React, { useEffect, useRef, useState } from "react";
//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Descriptions, Button, QRCode, Space, Image, Skeleton, Tag } from "antd";
import { WarningOutlined, EditOutlined, PrinterOutlined, DownloadOutlined } from "@ant-design/icons";
//React router
import { useParams, useNavigate } from "react-router-dom";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDoc, getDocs, collection, doc, query } from "firebase/firestore";

//moment
import moment from "moment";

//react-to-print
import ReactToPrint from "react-to-print";

import "./InventoryDetails.css";

export default function InventoryDetails() {
  const inventoryId = useParams();
  const navigate = useNavigate();
  const [inventoryDetails, setInventoryDetails] = useState({});
  const [category, setCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [createdByUser, setCreatedByUser] = useState("");
  const printSingleQRRef = useRef();
  const printMultipleQRRef = useRef();
  const getData = async () => {
    const inventoryCollectionRef = doc(db, "inventory", inventoryId.id); // reference to the collection
    try {
      const docSnap = await getDoc(inventoryCollectionRef);
      setInventoryDetails(docSnap.data());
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
      setCategory(filteredData);
    } catch (error) {
      console.log(error);
    }
  };
  const SingleQRCode = ({ data }) => {
    return (
      <div style={{ marginBottom: 10 }}>
        <QRCode value={data} />
        <div>{inventoryId.id}</div>
      </div>
    );
  };

  const MultipleQRCode = ({ data }) => {
    const qrCodes = Array.from({ length: 12 }, (_, index) => <SingleQRCode key={index} data={data} />);

    return <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>{qrCodes}</div>;
  };
  useEffect(() => {
    Promise.all([getCategory(), getData()]).then(() => setLoading(false));
  }, [inventoryId.id]);
  const {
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
    description,
    note,
    createdTime,
    createdBy,
  } = inventoryDetails ?? {};
  const getUsernameById = async (userId) => {
    const userDocRef = doc(db, "users", userId);
    try {
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        return userDoc.data().username;
      } else {
        return null;
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (createdBy) {
      getUsernameById(createdBy).then((username) => setCreatedByUser(username));
    }
  }, [createdBy]);
  const downloadQRCode = (e) => {
    e.preventDefault();
    let canvas = printSingleQRRef.current.querySelector("canvas");
    let image = canvas.toDataURL("image/jpg");
    let anchor = document.createElement("a");
    anchor.href = image;
    anchor.download = `${inventoryId.id}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };
  const pageStyle = "@page { size: A4 } @media print {html, body {height: 99%}}";
  return (
    <div>
      <Skeleton active loading={loading}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <PageHeader
            onBack={() => navigate("/app/inventory-manage/list")}
            title={
              inventoryDetails?.itemName ? (
                inventoryDetails?.itemName
              ) : (
                <Tag color="red" icon={<WarningOutlined />}>
                  <b>Inventory item does not exist: {inventoryId.id}</b>
                </Tag>
              )
            }
            subTitle={
              inventoryDetails ? (
                <Tag color="green">
                  <div dangerouslySetInnerHTML={{ __html: `<b>Inventory ID:</b> ${inventoryId.id}` }} />
                </Tag>
              ) : null
            }
          ></PageHeader>
          {inventoryDetails && (
            <Button
              type="primary"
              onClick={() => {
                navigate(`/app/inventory-manage/update/${inventoryId.id}`);
              }}
            >
              <b>
                <EditOutlined style={{ fontSize: "16px" }} /> Edit Inventory Details
              </b>
            </Button>
          )}
        </div>

        {inventoryDetails && category && (
          <Descriptions span={3} title="Inventory Details" bordered>
            <Descriptions.Item label="Item Name">{itemName ? itemName : "-"}</Descriptions.Item>
            <Descriptions.Item label="Item Category">
              {(() => {
                if (categoryId) {
                  if (category.find((obj) => obj.id === categoryId)) {
                    return <Tag color="cyan">{category.find((obj) => obj.id === categoryId)?.title}</Tag>;
                  } else {
                    return <Tag color="red">Category Removed</Tag>;
                  }
                } else {
                  return <Tag color="red">No Category</Tag>;
                }
              })()}
            </Descriptions.Item>
            <Descriptions.Item
              label="Stock on Hand"
              contentStyle={{
                color: stock === 0 ? "red" : stock < reorderPoint ? "#FADB14" : "green",
                fontWeight: "bold",
              }}
            >
              {stock ? stock : stock === 0 ? 0 : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Reorder Point">{reorderPoint ? reorderPoint : "-"}</Descriptions.Item>
            <Descriptions.Item label="Stored in Box No.">{storageBoxNo ? storageBoxNo : "-"}</Descriptions.Item>
            <Descriptions.Item label="Sub-compartment">{subCompartment ? subCompartment : "-"}</Descriptions.Item>
            <Descriptions.Item label="Weight">
              {weight ? weight : "-"} <b>kg</b>
            </Descriptions.Item>
            <Descriptions.Item label="Dimension (LWT)">
              {length + " x " + width + " x " + thickness} <b>mm</b>
            </Descriptions.Item>
            <Descriptions.Item label="Brand">{brand ? brand : "-"}</Descriptions.Item>
            <Descriptions.Item label="Model">{model ? model : "-"}</Descriptions.Item>
            <Descriptions.Item label="Description">{description ? description : "-"}</Descriptions.Item>
            <Descriptions.Item label="Note">{note ? note : "-"}</Descriptions.Item>
            <Descriptions.Item label="Created On" span={1.5}>
              {inventoryDetails?.createdTime ? moment(createdTime).format("DD-MM-YYYY || hh:mm:ss A") : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Created By" span={1.5}>
              {createdByUser ? createdByUser : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Inventory Image" span={1.5}>
              <Image
                width={200}
                height={200}
                src={
                  inventoryDetails?.imageURL
                    ? inventoryDetails?.imageURL
                    : "https://firebasestorage.googleapis.com/v0/b/inventory-management-sys-f1f56.appspot.com/o/images%2Finventory%2FerrorImage.png?alt=media&token=9ec10b68-18d5-4bb8-8a11-e41d771abf81"
                }
              />
            </Descriptions.Item>
            <Descriptions.Item label="QR Code" span={1.5}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                <div ref={printSingleQRRef}>
                  <SingleQRCode data={inventoryId.id} />
                </div>
                <div ref={printMultipleQRRef} className="printMultipleQR">
                  <MultipleQRCode data={inventoryId.id}></MultipleQRCode>
                </div>
                <Space>
                  <Button type="primary" onClick={(e) => downloadQRCode(e)}>
                    <DownloadOutlined />
                    Download
                  </Button>
                  <ReactToPrint
                    pageStyle={pageStyle}
                    trigger={() => (
                      <Button>
                        <PrinterOutlined />
                        Print Single
                      </Button>
                    )}
                    content={() => printSingleQRRef.current}
                    documentTitle={`qr_${inventoryId.id}`}
                  />
                  <ReactToPrint
                    pageStyle={pageStyle}
                    trigger={() => (
                      <Button>
                        <PrinterOutlined />
                        Print Multiple
                      </Button>
                    )}
                    content={() => printMultipleQRRef.current}
                    documentTitle={`qr_${inventoryId.id}`}
                  />
                </Space>
              </div>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Skeleton>
    </div>
  );
}
