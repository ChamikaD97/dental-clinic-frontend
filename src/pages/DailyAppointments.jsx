import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getDailyAppointments } from "../api/endPoints";

const { Title, Text } = Typography;

const DailyAppointments = () => {
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [appointments, setAppointments] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadAppointments(dayjs());
  }, []);

  const loadAppointments = async (dateValue = selectedDate) => {
    if (!dateValue) {
      message.warning("Please select a date");
      return;
    }

    const date = dateValue.format("YYYY-MM-DD");
    setLoading(true);

    try {
      const res = await getDailyAppointments(date);

      const data = res?.data?.data || [];

      setAppointments(data);
      setTotal(res?.data?.total_appointments ?? data.length);
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load daily appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === "Completed") return "green";
    if (status === "Cancelled") return "red";
    if (status === "Pending") return "blue";
    if (status === "Confirmed") return "purple";

    return "default";
  };

  const columns = [
    {
      title: "Queue No",
      key: "queue_number",
      width: 120,
      align: "center",
      render: (_, record, index) => {
        return record.queue_number || record.queue_no || index + 1;
      },
    },
    {
      title: "Appointment ID",
      dataIndex: "appointment_id",
      key: "appointment_id",
      width: 160,
      render: (value) => value || "-",
    },
    {
      title: "Time",
      key: "time",
      width: 120,
      render: (_, record) => {
        return record.time || record.appointment_time || "-";
      },
    },
    {
      title: "Patient",
      dataIndex: "patient_name",
      key: "patient_name",
      render: (value) => value || "-",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (value) => value || "-",
    },
    {
      title: "Dentist",
      dataIndex: "dentist_name",
      key: "dentist_name",
      render: (value) => value || "-",
    },
    {
      title: "Reason",
      dataIndex: "reason_for_visit",
      key: "reason_for_visit",
      render: (value) => value || "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (value) => {
        const status = value || "Pending";

        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <Title level={2}>Daily Appointments</Title>
        <Text type="secondary">Select a date and view appointment queue.</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Appointments" value={total} />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Selected Date"
              value={selectedDate ? selectedDate.format("YYYY-MM-DD") : "-"}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div className="table-toolbar">
            <Space wrap>
              <DatePicker
                value={selectedDate}
                format="YYYY-MM-DD"
                allowClear={false}
                onChange={(date) => {
                  setSelectedDate(date);
                  loadAppointments(date);
                }}
              />

              <Button
                icon={<ReloadOutlined />}
                onClick={() => loadAppointments(selectedDate)}
                loading={loading}
              >
                Refresh
              </Button>
            </Space>
          </div>

          <Table
            rowKey={(record, index) => record.appointment_id || record.id || index}
            loading={loading}
            columns={columns}
            dataSource={appointments}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 900 }}
          />
        </Space>
      </Card>
    </div>
  );
};

export default DailyAppointments;