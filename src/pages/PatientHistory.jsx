import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { getPatientHistory, getPatients } from "../api/endPoints";

const { Title, Text } = Typography;

const PatientHistory = () => {
  const [loading, setLoading] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [history, setHistory] = useState(null);
  const [patients, setPatients] = useState([]);
  const loadHistory = async () => {
    if (!patientId.trim()) {
      message.warning("Please enter patient ID. Example: PAT_0001");
      return;
    }

    setLoading(true);

    try {
      const res = await getPatientHistory(patientId.trim());
      setHistory(res?.data || null);
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load patient history",
      );
      setHistory(null);
    } finally {
      setLoading(false);
    }
  };
  const extractArray = (res) => {
    return res?.data?.data || res?.data || [];
  };

  const patientOptions = patients.map((patient) => ({
    label: `${patient.name || "Unnamed"} - ${patient.id}`,
    value: patient.id,
  }));
  const patient = history?.data?.personal_information || null;
  const appointments = history?.data?.appointment_history || [];
  const treatments = history?.data?.treatment_history || [];
  const prescriptions = history?.data?.prescription_history || [];
  const payments = history?.data?.payment_history || [];
  const doctorNotes = history?.data?.doctor_notes || [];

  const totalTreatmentCharge = useMemo(() => {
    return payments.reduce(
      (total, item) => total + Number(item.treatment_charge || 0),
      0,
    );
  }, [payments]);

  const totalPaid = useMemo(() => {
    return payments.reduce(
      (total, item) => total + Number(item.payment_amount || 0),
      0,
    );
  }, [payments]);
  useEffect(() => {
    loadInitialData();
  }, []);
  const loadInitialData = async () => {
    setLoading(true);

    try {
      const [patientsRes] = await Promise.all([getPatients()]);

      setPatients(extractArray(patientsRes));
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load appointment data",
      );
    } finally {
      setLoading(false);
    }
  };
  const balance = totalTreatmentCharge - totalPaid;

  const getStatusColor = (status) => {
    if (status === "Completed") return "green";
    if (status === "Cancelled") return "red";
    if (status === "Paid") return "green";
    if (status === "Partial") return "orange";
    if (status === "Pending") return "blue";
    return "default";
  };

  const appointmentColumns = [
    {
      title: "Appointment ID",
      dataIndex: "id",
      key: "id",
      render: (value) => value || "-",
    },
    {
      title: "Date",
      dataIndex: "appointment_date",
      key: "appointment_date",
      render: (value) => value || "-",
    },
    {
      title: "Time",
      dataIndex: "appointment_time",
      key: "appointment_time",
      render: (value) => value || "-",
    },
    {
      title: "Dentist ID",
      dataIndex: "dentist_id",
      key: "dentist_id",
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
      render: (value) => {
        const status = value || "Pending";
        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
  ];

  const treatmentColumns = [
    {
      title: "Treatment ID",
      dataIndex: "id",
      key: "id",
      render: (value) => value || "-",
    },
    {
      title: "Date",
      dataIndex: "treatment_date",
      key: "treatment_date",
      render: (value) => value || "-",
    },
    {
      title: "Appointment ID",
      dataIndex: "appointment_id",
      key: "appointment_id",
      render: (value) => value || "-",
    },
    {
      title: "Dentist ID",
      dataIndex: "dentist_id",
      key: "dentist_id",
      render: (value) => value || "-",
    },
    {
      title: "Diagnosis",
      dataIndex: "diagnosis",
      key: "diagnosis",
      render: (value) => value || "-",
    },
    {
      title: "Treatment Performed",
      dataIndex: "treatment_performed",
      key: "treatment_performed",
      render: (value) => value || "-",
    },
    {
      title: "Next Appointment",
      dataIndex: "next_appointment_date",
      key: "next_appointment_date",
      render: (value) => value || "-",
    },
  ];

  const prescriptionColumns = [
    {
      title: "Treatment ID",
      dataIndex: "treatment_id",
      key: "treatment_id",
      render: (value) => value || "-",
    },
    {
      title: "Treatment Date",
      dataIndex: "treatment_date",
      key: "treatment_date",
      render: (value) => value || "-",
    },
    {
      title: "Prescription",
      dataIndex: "prescription",
      key: "prescription",
      render: (value) => value || "-",
    },
  ];

  const paymentColumns = [
    {
      title: "Payment ID",
      dataIndex: "id",
      key: "id",
      render: (value) => value || "-",
    },
    {
      title: "Treatment ID",
      dataIndex: "treatment_id",
      key: "treatment_id",
      render: (value) => value || "-",
    },
    {
      title: "Payment Date",
      dataIndex: "payment_date",
      key: "payment_date",
      render: (value) => value || "-",
    },
    {
      title: "Charge",
      dataIndex: "treatment_charge",
      key: "treatment_charge",
      align: "right",
      render: (value) => `Rs. ${Number(value || 0).toLocaleString()}`,
    },
    {
      title: "Paid Amount",
      dataIndex: "payment_amount",
      key: "payment_amount",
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
      title: "Receipt No",
      dataIndex: "receipt_number",
      key: "receipt_number",
      render: (value) => value || "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value) => {
        const status = value || "-";
        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
  ];

  const doctorNoteColumns = [
    {
      title: "Treatment ID",
      dataIndex: "treatment_id",
      key: "treatment_id",
      render: (value) => value || "-",
    },
    {
      title: "Treatment Date",
      dataIndex: "treatment_date",
      key: "treatment_date",
      render: (value) => value || "-",
    },
    {
      title: "Doctor Notes",
      dataIndex: "doctor_notes",
      key: "doctor_notes",
      render: (value) => value || "-",
    },
  ];

  const tableCardStyle = {
    borderRadius: 16,
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  };

  return (
    <div>
      <div
        style={{
          marginBottom: 24,
          padding: "26px 28px",
          borderRadius: 18,
          background: "linear-gradient(135deg, #1677ff 0%, #4096ff 100%)",
          color: "#fff",
          boxShadow: "0 10px 28px rgba(22, 119, 255, 0.25)",
        }}
      >
        <Title level={2} style={{ color: "#fff", marginBottom: 4 }}>
          Patient History
        </Title>

        <Text style={{ color: "rgba(255,255,255,0.88)" }}>
          Search and view patient appointments, treatments, prescriptions,
          payments and doctor notes.
        </Text>

   <div
  style={{
    marginTop: 20,
    padding: 6,
    maxWidth: 700,
    background: "rgba(255,255,255,0.18)",
    borderRadius: 12,
    backdropFilter: "blur(8px)",
  }}
>
  <Space.Compact style={{ width: "100%" }}>
    <Select
      size="large"
      showSearch
      placeholder="Search and select patient..."
      options={patientOptions}
      optionFilterProp="label"
      value={patientId || undefined}
      
      onChange={(value) => setPatientId(value)}
      style={{
        flex: 1,
      }}
    />

    <Button
      size="large"
      type="primary"
      icon={<SearchOutlined />}
      loading={loading}
      onClick={loadHistory}
      style={{
        height: 40,
        background: "#003eb3",
        borderColor: "#003eb3",
        fontWeight: 600,
      }}
    >
      Search
    </Button>
  </Space.Compact>
</div>
      </div>

      {!history ? (
        <Card
          style={{
            marginTop: 16,
            borderRadius: 16,
            minHeight: 260,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Empty description="Search a patient to view history" />
        </Card>
      ) : (
        <Space
          direction="vertical"
          size="middle"
          style={{ width: "100%", marginTop: 16 }}
        >
          {patient && (
            <Card style={tableCardStyle}>
              <Row gutter={[20, 20]} align="middle">
                <Col xs={24} md={8}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 16 }}
                  >
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, #1677ff 0%, #69b1ff 100%)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 28,
                        fontWeight: 800,
                      }}
                    >
                      {patient.name?.charAt(0)?.toUpperCase() || "P"}
                    </div>

                    <div>
                      <Title level={4} style={{ margin: 0 }}>
                        {patient.name || "-"}
                      </Title>
                      <Tag color="blue" style={{ marginTop: 6 }}>
                        {patient.id || "-"}
                      </Tag>
                    </div>
                  </div>
                </Col>

                <Col xs={24} md={16}>
                  <Row gutter={[12, 12]}>
                    <Col xs={24} sm={12}>
                      <Text type="secondary">Phone</Text>
                      <div style={{ fontWeight: 600 }}>
                        {patient.phone || "-"}
                      </div>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Text type="secondary">Gender</Text>
                      <div style={{ fontWeight: 600 }}>
                        {patient.gender || "-"}
                      </div>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Text type="secondary">Age</Text>
                      <div style={{ fontWeight: 600 }}>
                        {patient.age || "-"}
                      </div>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Text type="secondary">Address</Text>
                      <div style={{ fontWeight: 600 }}>
                        {patient.address || "-"}
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card>
          )}

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card
                style={{ ...tableCardStyle, borderLeft: "5px solid #1677ff" }}
              >
                <Statistic title="Appointments" value={appointments.length} />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                style={{ ...tableCardStyle, borderLeft: "5px solid #722ed1" }}
              >
                <Statistic title="Treatments" value={treatments.length} />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                style={{ ...tableCardStyle, borderLeft: "5px solid #52c41a" }}
              >
                <Statistic title="Total Paid" value={totalPaid} prefix="Rs." />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                style={{
                  ...tableCardStyle,
                  borderLeft: `5px solid ${balance > 0 ? "#cf1322" : "#52c41a"}`,
                }}
              >
                <Statistic
                  title="Balance"
                  value={balance}
                  prefix="Rs."
                  valueStyle={{
                    color: balance > 0 ? "#cf1322" : "#3f8600",
                  }}
                />
              </Card>
            </Col>
          </Row>

          <Card style={tableCardStyle}>
            <Tabs
              defaultActiveKey="appointments"
              items={[
                {
                  key: "appointments",
                  label: `Appointments (${appointments.length})`,
                  children: (
                    <Table
                      rowKey={(record, index) => record.id || index}
                      columns={appointmentColumns}
                      dataSource={appointments}
                      pagination={{ pageSize: 5 }}
                      scroll={{ x: 900 }}
                    />
                  ),
                },
                {
                  key: "treatments",
                  label: `Treatments (${treatments.length})`,
                  children: (
                    <Table
                      rowKey={(record, index) => record.id || index}
                      columns={treatmentColumns}
                      dataSource={treatments}
                      pagination={{ pageSize: 5 }}
                      scroll={{ x: 1100 }}
                    />
                  ),
                },
                {
                  key: "payments",
                  label: `Payments (${payments.length})`,
                  children: (
                    <Table
                      rowKey={(record, index) => record.id || index}
                      columns={paymentColumns}
                      dataSource={payments}
                      pagination={{ pageSize: 5 }}
                      scroll={{ x: 1000 }}
                    />
                  ),
                },
                {
                  key: "prescriptions",
                  label: `Prescriptions (${prescriptions.length})`,
                  children: (
                    <Table
                      rowKey={(record, index) => record.treatment_id || index}
                      columns={prescriptionColumns}
                      dataSource={prescriptions}
                      pagination={{ pageSize: 5 }}
                    />
                  ),
                },
                {
                  key: "doctor-notes",
                  label: `Doctor Notes (${doctorNotes.length})`,
                  children: (
                    <Table
                      rowKey={(record, index) => record.treatment_id || index}
                      columns={doctorNoteColumns}
                      dataSource={doctorNotes}
                      pagination={{ pageSize: 5 }}
                    />
                  ),
                },
              ]}
            />
          </Card>
        </Space>
      )}
    </div>
  );
};

export default PatientHistory;
