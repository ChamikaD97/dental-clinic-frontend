import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Row,
  Space,
  Statistic,
  Table,
  Typography,
  message,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getDailyIncome } from "../api/endPoints";

const { Title, Text } = Typography;

const DailyIncome = () => {
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [report, setReport] = useState(null);

  useEffect(() => {
    loadIncome(dayjs());
  }, []);

  const loadIncome = async (dateValue = selectedDate) => {
    if (!dateValue) {
      message.warning("Please select a date");
      return;
    }

    const date = dateValue.format("YYYY-MM-DD");
    setLoading(true);

    try {
      const res = await getDailyIncome(date);
      setReport(res?.data || null);
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load daily income"
      );
    } finally {
      setLoading(false);
    }
  };

  const rows = report?.data || report?.payments || [];

  const totalIncome =
    report?.total_income ??
    rows.reduce((total, item) => total + Number(item.amount || 0), 0);

  const totalPayments = report?.total_payments ?? rows.length;

  const columns = [
    {
      title: "Payment ID",
      key: "payment_id",
      render: (_, record) => record.payment_id || record.id || "-",
    },
    {
      title: "Patient",
      dataIndex: "patient_name",
      key: "patient_name",
      render: (value) => value || "-",
    },
    {
      title: "Treatment",
      key: "treatment_name",
      render: (_, record) => record.treatment_name || record.treatment || "-",
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      align: "right",
      render: (value) => `Rs. ${Number(value || 0).toLocaleString()}`,
    },
    {
      title: "Method",
      dataIndex: "payment_method",
      key: "payment_method",
      render: (value) => value || "-",
    },
    {
      title: "Date",
      key: "payment_date",
      render: (_, record) => record.payment_date || report?.date || "-",
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <Title level={2}>Daily Income</Title>
        <Text type="secondary">View income report by date.</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Income"
              value={totalIncome}
              prefix="Rs."
            />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Payments" value={totalPayments} />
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
                  loadIncome(date);
                }}
              />

              <Button
                icon={<ReloadOutlined />}
                loading={loading}
                onClick={() => loadIncome(selectedDate)}
              >
                Refresh
              </Button>
            </Space>
          </div>

          <Descriptions bordered size="middle" column={{ xs: 1, md: 3 }}>
            <Descriptions.Item label="Date">
              {report?.date || selectedDate.format("YYYY-MM-DD")}
            </Descriptions.Item>

            <Descriptions.Item label="Total Payments">
              {totalPayments}
            </Descriptions.Item>

            <Descriptions.Item label="Total Income">
              Rs. {Number(totalIncome || 0).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>

          <Table
            rowKey={(record, index) => record.payment_id || record.id || index}
            loading={loading}
            columns={columns}
            dataSource={rows}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 800 }}
          />
        </Space>
      </Card>
    </div>
  );
};

export default DailyIncome;