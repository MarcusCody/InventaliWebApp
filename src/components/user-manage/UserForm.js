import React, { forwardRef, useState, useEffect } from "react";

//antd
import { Form, Input, Select } from "antd";
//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, collection, query, where } from "firebase/firestore";
const { Option } = Select;
const UserForm = forwardRef((props, ref) => {
  const [isDisabled, setIsDisabled] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setIsDisabled(props.isRegionDisabled);
  }, [props.isRegionDisabled]);
  const { roleId, region } = JSON.parse(localStorage.getItem("token"));
  const roleObj = {
    1: "superAdmin",
    2: "regionAdmin",
    3: "branchAdmin",
  };
  const checkRegionDisabled = (item) => {
    if (props.isUpdate) {
      if (roleObj[roleId] === "superAdmin") {
        console.log("superadmin");
        return false;
      } else {
        console.log("not superadmin");
        return true;
      }
    } else {
      if (roleObj[roleId] === "superAdmin") {
        console.log("superadmin");
        return false;
      } else {
        console.log("not superadmin");
        console.log(region);
        return item.value !== region;
      }
    }
  };
  const checkRoleIsDisabled = (item) => {
    if (props.isUpdate) {
      if (roleObj[roleId] === "superAdmin") {
        //superAdmin
        console.log("superadmin");
        return false;
      } else {
        //not superAdmin
        console.log("not superadmin");
        return true;
      }
    } else {
      if (roleObj[roleId] === "superAdmin") {
        //superAdmin
        return false;
      } else {
        //not superAdmin
        console.log(region);
        //item.id is roleId
        //3 is branch adminstrator role
        return roleObj[item.id] !== "branchAdminstrator";
      }
    }
  };
  const checkUsernameExists = async (username) => {
    if (username === undefined) {
      return;
    }
    const usersCollectionRef = collection(db, "users");
    const querySnapshot = await getDocs(query(usersCollectionRef, where("username", "==", username)));
    if (props.isUpdate) {
      const currentUserID = props.item.id;
      const userDocs = querySnapshot.docs.filter((doc) => doc.id !== currentUserID);
      if (userDocs.length > 0) {
        throw new Error(`The username is taken, please enter a different username`);
      }
    } else {
      if (querySnapshot.docs.length > 0) {
        throw new Error(`The username is taken, please enter a different username`);
      }
    }
  };
  return (
    <Form layout="vertical" ref={ref} form={form}>
      <Form.Item
        name="username"
        label="Username"
        rules={[
          {
            required: true,
            message: "Please input the username",
          },
          {
            validator: async (_, value) => {
              try {
                await checkUsernameExists(value);
              } catch (error) {
                throw error;
              }
            },
          },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="password"
        label="Password"
        rules={[
          {
            required: true,
            message: "Please input the password",
          },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="region"
        label="Region"
        rules={
          isDisabled
            ? []
            : [
                {
                  required: true,
                  message: "Please input the region",
                },
              ]
        }
      >
        <Select disabled={isDisabled}>
          {props.regionList.map((item) => (
            <Option value={item.value} key={item.id} disabled={checkRegionDisabled(item)}>
              {item.title}
            </Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item
        name="roleId"
        label="Role"
        rules={[
          {
            required: true,
            message: "Please input the region",
          },
        ]}
      >
        <Select
          onChange={(value) => {
            // setIsDisabled(value === 1 ? true : false);
            if (value === 1) {
              setIsDisabled(true);
              form.setFieldsValue({ region: "" });
              //ref.current.setFieldsValue({region:""})
            } else {
              setIsDisabled(false);
            }
          }}
        >
          {props.roleList.map((item) => (
            <Option value={item.id} key={item.id} disabled={checkRoleIsDisabled(item)}>
              {item.roleName}
            </Option>
          ))}
        </Select>
      </Form.Item>
    </Form>
  );
});

export default UserForm;
