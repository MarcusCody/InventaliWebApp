import React, { forwardRef } from "react";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Form, InputNumber, Select, Upload, Input, Space, Divider } from "antd";
const { Option } = Select;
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
  console.log("Received values of form: ", values);
};
const InventoryDetailsForm = forwardRef((props, ref) => {
  console.log(props.inventoryDetails);
  const [addInventoryDetailsForm] = Form.useForm();
  if (props.inventoryDetails) {
    const { tireType, tireWidth, aspectRatio, construction, rimDiameter, speedRating, loadIndex, stock, reorderPoint } = props.inventoryDetails;

    addInventoryDetailsForm.setFieldsValue({
      tireType,
      tireWidth,
      aspectRatio,
      construction,
      rimDiameter,
      speedRating,
      loadIndex,
      stock,
      reorderPoint,
    });
  }
  return (
    <div>
      <Form
        form={addInventoryDetailsForm}
        ref={ref}
        name="validate_other"
        {...formItemLayout}
        onFinish={onFinish}
        initialValues={{}}
        // style={{
        //   maxWidth: 600,
        // }}
      >
        <Form.Item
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
        </Form.Item>

        <Form.Item label="Opening Stock" name="stock">
          <InputNumber min={0} addonAfter="Qty" />
        </Form.Item>

        <Form.Item label="Reorder Point" name="reorderPoint">
          <InputNumber min={0} addonAfter="Qty" />
        </Form.Item>

        <Form.Item name="upload" label="Inventory Image" valuePropName="fileList" getValueFromEvent={normFile} extra="Maximum 1 Image">
          <Upload listType="picture" maxCount={1}>
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
        </Form.Item>
      </Form>
    </div>
  );
});

export default InventoryDetailsForm;
