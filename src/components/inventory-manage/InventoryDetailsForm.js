import React, { forwardRef } from "react";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Form, InputNumber, Upload, Input, Row, Col } from "antd";
const { TextArea } = Input;
const formItemLayout = {
  labelAlign: "left",
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 8,
  },
};
const normFile = (e) => {
  console.log("Upload event:", e);
  if (Array.isArray(e)) {
    return e;
  }
  return e?.fileList;
};
const onFinish = (values) => {
  console.log("Received values of inventory details form: ", values);
};
const InventoryDetailsForm = forwardRef((props, ref) => {
  return (
    <div>
      <Form ref={ref} name="validate_other" {...formItemLayout} onFinish={onFinish}>
        <Form.Item label="Opening Stock" name="stock" rules={[{ required: true, message: "Please input the opening stock" }]}>
          <InputNumber min={0} addonAfter="Qty" />
        </Form.Item>

        <Form.Item label="Reorder Point" name="reorderPoint" rules={[{ required: true, message: "Please input the reorder point" }]}>
          <InputNumber min={0} addonAfter="Qty" />
        </Form.Item>
        <Form.Item label="Storage Box No." name="storageBoxNo" rules={[{ required: true, message: "Please input the storage box number" }]}>
          <InputNumber min={0} style={{ width: 242 }} />
        </Form.Item>
        <Form.Item label="Sub-Compartment" name="subCompartment">
          {/* <Select placeholder="Select a Sub-Compartment" style={{ width: 242 }}>
            <Option value="Long and Thin Compartment">Long and Thin Compartment</Option>
            <Option value="Small and Heavy Compartment">Small and Heavy Compartment</Option>
            <Option value="Small and Light Compartment">Small and Light Compartment</Option>
          </Select> */}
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

        <Form.Item name="upload" label="Inventory Image" valuePropName="fileList" getValueFromEvent={normFile} extra="Maximum 1 Image">
          <Upload
            listType="picture"
            maxCount={1}
            accept=".png,.jpg,.jpeg"
            beforeUpload={(file) => {
              console.log({ file });
              return false;
            }}
            onPreview={() => {
              return false;
            }}
          >
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
        </Form.Item>
      </Form>
    </div>
  );
});

export default InventoryDetailsForm;
