import React, { useEffect, useState } from "react";
import { Card, Col, Row, Statistic, Typography, message } from "antd";
import {
  TeamOutlined,
  MedicineBoxOutlined,
  CalendarOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { getPatients, getDentists } from "../api/endPoints";

const { Title, Text } = Typography;

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [patientCount, setPatientCount] = useState(0);
  const [dentistCount, setDentistCount] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const extractArray = (res) => res?.data?.data || res?.data || [];

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [patientsRes, dentistsRes] = await Promise.all([
        getPatients(),
        getDentists(),
      ]);

      setPatientCount(extractArray(patientsRes).length);
      setDentistCount(extractArray(dentistsRes).length);
    } catch (error) {
      message.error(error.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <Title level={2}>Dashboard</Title>
        <Text type="secondary">Quick overview of your clinic system.</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="Total Patients"
              value={patientCount}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="Total Dentists"
              value={dentistCount}
              prefix={<MedicineBoxOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Daily Appointments"
              value="View"
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Daily Income"
              value="Report"
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
