import React, { useEffect } from "react";
//router
import { useNavigate } from "react-router-dom";
//antd
import { Form, Button, Input, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
//css
import "./Login.css";
//particle
import Particle from "../../components/Particle";
//firebase
import { db } from "../../firebase/firebase-config";
import { getDocs, where, query, collection } from "firebase/firestore";

export default function Login() {
  const navigate = useNavigate();
  message.config({
    maxCount: 1,
  });
  useEffect(() => {
    const isLogin = localStorage.getItem("token");
    if (isLogin) {
      navigate("/app/home");
    }
  });
  const verifyLogin = async (values) => {
    const usersCollection = collection(db, "users");
    const q = query(usersCollection, where("username", "==", values.username));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      message.error("This username doesn't exist. Please contact administrator to create an account for you");
      return;
    }
    const userDoc = querySnapshot.docs[0];
    if (userDoc.data().roleState === false) {
      message.error("This account had been suspended. Please contact administrator");
      return;
    }
    if (userDoc.data().password === values.password) {
      const rolesRef = collection(db, "roles");

      // Specify the field and value to search for
      const roleRef = query(rolesRef, where("id", "==", userDoc.data().roleId));
      // Use getDocs to retrieve the matching documents
      getDocs(roleRef)
        .then((roleSnapshot) => {
          roleSnapshot.forEach((role) => {
            const userExpandRole = { ...userDoc.data(), id: userDoc.id, role: role.data() };
            localStorage.setItem("token", JSON.stringify(userExpandRole));
            window.location.replace("/app/home");
            navigate("/app/home");
          });
        })
        .catch((error) => {
          console.error("Error fetching role document: ", error);
        });
      message.success("You have successfully login", 5);
    } else {
      message.error("Incorrect Password");
      return;
    }
  };
  const onFinish = async (values) => {
    console.log("Received values of form: ", values);
    verifyLogin(values);
    // axios.get(`/users?username=${values.username}&password=${values.password}&roleState=true&_expand=role`).then((res) => {
    //   console.log(res.data[0]);
    //   if (res.data.length === 0) {
    //     message.error("Wrong username or password. Try again or contact adminstrator to reset password.", 5);
    //   } else {
    //     localStorage.setItem("token", JSON.stringify(res.data[0]));
    //     navigate("/app/home");
    //     message.success("You have successfully login", 5);
    //   }
    // });
  };
  return (
    <div style={{ backgroundColor: "rgb(35, 39, 67)", height: "100vh" }}>
      <Particle />
      <div className="formContainer">
        <div className="loginTitle">Inventali Inventory Management System</div>
        <Form
          name="normal_login"
          className="login-form"
          initialValues={{
            remember: true,
          }}
          onFinish={onFinish}
        >
          <Form.Item
            name="username"
            rules={[
              {
                required: true,
                message: "Please input your Username!",
              },
            ]}
          >
            <Input prefix={<UserOutlined className="site-form-item-icon" />} placeholder="Username" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              {
                required: true,
                message: "Please input your Password!",
              },
            ]}
          >
            <Input prefix={<LockOutlined className="site-form-item-icon" />} type="password" placeholder="Password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" className="login-form-button">
              Log in
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
