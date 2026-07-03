import React from "react";
import { Layout, Menu, Typography } from "antd";
import {
  DashboardOutlined,
  TeamOutlined,
  UserOutlined,
  CalendarOutlined,
  DollarOutlined,
  HistoryOutlined,
  MedicineBoxOutlined,
} from "@ant-design/icons";
import { Link, useLocation } from "react-router-dom";
import { QuestionCircleFilled } from "@ant-design/icons/lib";

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const menuItems = [
  {
    key: "/",
    icon: <DashboardOutlined />,
    label: <Link to="/">Dashboard</Link>,
  },
  {
    key: "/patients",
    icon: <TeamOutlined />,
    label: <Link to="/patients">Patients</Link>,
  },
  {
    key: "/dentists",
    icon: <MedicineBoxOutlined />,
    label: <Link to="/dentists">Dentists</Link>,
  },
  {
    key: "/appointments",
    icon: <CalendarOutlined />,
    label: <Link to="/appointments">Appointments</Link>,
  },
  {
    key: "/daily-appointments",
    icon: <CalendarOutlined />,
    label: <Link to="/daily-appointments">Daily Appointments</Link>,
  },
  {
    key: "/daily-income",
    icon: <DollarOutlined />,
    label: <Link to="/daily-income">Daily Income</Link>,
  },
  {
    key: "/patient-history",
    icon: <HistoryOutlined />,
    label: <Link to="/patient-history">Patient History</Link>,
  },
   {
    key: "/daily-queue",
    label: <Link to="/daily-queue">Daily Queue</Link>,
  },
];

const AppLayout = ({ children }) => {
  const location = useLocation();

  return (
    <Layout className="app-shell">
      <Sider width={250} className="app-sider">
        <div className="brand-box">
          <UserOutlined className="brand-icon" />

          <div>
            <Title level={4} className="brand-title">
              Dental Clinic
            </Title>
            <Text className="brand-subtitle">Management System</Text>
          </div>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          className="side-menu"
        />
      </Sider>

      <Layout>
        <Header className="app-header">
          <Title level={3} className="page-title">
            Dental Clinic Dashboard
          </Title>
          <Text type="secondary">React + Ant Design Frontend</Text>
        </Header>

        <Content className="app-content">{children}</Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
