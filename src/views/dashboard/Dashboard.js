import React, { useEffect, useState } from "react";
//antd and antd pro
import { PageHeader } from "@ant-design/pro-layout";
import { Card, Col, Row, Tag, Button, Spin, Statistic, message } from "antd";

//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, where } from "firebase/firestore";

//router
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [inventoryCount, setInventoryCount] = useState(null);
  const [totalStock, setTotalStock] = useState(null);
  const [itemsBelowReorderLevelCount, setItemsBelowReorderLevelCount] = useState(null);
  const [itemsBelowReorderLevel, setItemsBelowReorderLevel] = useState([]);
  const [itemsOutOfStockCount, setItemsOutOfStockCount] = useState(null);
  const [itemsOutOfStock, setItemsOutOfStock] = useState([]);

  const navigate = useNavigate();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [inventorySnapshot, outOfStockSnapshot] = await Promise.all([
          getDocs(collection(db, "inventory")),
          getDocs(query(collection(db, "inventory"), where("stock", "<=", 0))),
        ]);

        const inventoryCount = inventorySnapshot.size;
        setInventoryCount(inventoryCount);

        let totalStock = 0;
        let count = 0;
        const belowReorderLevelItems = [];
        const outOfStockItems = [];

        inventorySnapshot.forEach((doc) => {
          const data = doc.data();
          totalStock += data.stock;
          if (data.stock < data.reorderPoint) {
            count++;
            belowReorderLevelItems.push({ id: doc.id, ...data });
          }
        });

        outOfStockSnapshot.forEach((doc) => {
          const data = doc.data();
          outOfStockItems.push({ id: doc.id, ...data });
        });

        setTotalStock(totalStock);
        setItemsBelowReorderLevelCount(count);
        setItemsBelowReorderLevel(belowReorderLevelItems);
        setItemsOutOfStockCount(outOfStockItems.length);
        setItemsOutOfStock(outOfStockItems);
      } catch (error) {
        console.error(error);
        message.error("Error fetching data from database: ", error, 5);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 20 }}>
        <PageHeader title="Inventory Summary" />
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card
              title="Number of Items"
              bordered={false}
              headStyle={{ backgroundColor: "#EEEEEE" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable
            >
              <Statistic value={inventoryCount} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card
              title="Number of Total Stock"
              bordered={false}
              headStyle={{ backgroundColor: "#EEEEEE" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable
            >
              <Statistic value={totalStock} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card
              title="Low Stock Items"
              bordered={false}
              headStyle={{ backgroundColor: "#FADB14" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable
            >
              <Statistic value={itemsBelowReorderLevelCount} />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card
              title="Out of Stock Items"
              bordered={false}
              headStyle={{ backgroundColor: "#FF4D4F" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable
            >
              <Statistic value={itemsOutOfStockCount} />
            </Card>
          </Col>
        </Row>
      </div>
      <div>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card
              title="List of items below reorder point"
              bordered={false}
              headStyle={{ backgroundColor: "#EEEEEE" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable={true}
            >
              <div>
                <ul style={{ listStyleType: "none", padding: 0 }}>
                  {itemsBelowReorderLevel.map((item) => (
                    <li key={item.id} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <Button
                            type="link"
                            onClick={() => navigate(`/app/inventory-manage/preview/${item.id}`)}
                            style={{ whiteSpace: "normal", wordWrap: "break-word", textAlign: "left" }}
                          >
                            {item.itemName}
                          </Button>
                        </div>

                        <div style={{ display: "flex", alignItems: "center" }}>
                          <Tag color="red" style={{ marginRight: 8 }}>
                            Stock: {item.stock}
                          </Tag>
                          <Tag color="cyan">Reorder Point: {item.reorderPoint}</Tag>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              title="List of Out of Stock items"
              bordered={false}
              headStyle={{ backgroundColor: "#EEEEEE" }}
              bodyStyle={{ backgroundColor: "#f7f7f7" }}
              hoverable={true}
            >
              <div>
                <ul style={{ listStyleType: "none", padding: 0 }}>
                  {itemsOutOfStock.map((item) => (
                    <li key={item.id} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <Button
                            type="link"
                            onClick={() => navigate(`/app/inventory-manage/preview/${item.id}`)}
                            style={{ whiteSpace: "normal", wordWrap: "break-word", textAlign: "left" }}
                          >
                            {item.itemName}
                          </Button>
                        </div>
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <Tag color="cyan">Reorder Point: {item.reorderPoint}</Tag>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  );
}
