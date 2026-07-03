import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  getAppointmentsByDate,
  updateAppointmentStatus,
} from "../api/endPoints";

const { Title, Text } = Typography;

const getTodayDate = () => dayjs().format("YYYY-MM-DD");

const DailyQueue = () => {
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchQueue = async () => {
    try {
      setLoading(true);

      const res = await getAppointmentsByDate(selectedDate);

      let data = [];

      if (Array.isArray(res.data?.data)) {
        data = res.data.data;
      } else if (Array.isArray(res.data?.data?.data)) {
        data = res.data.data.data;
      }

      const sortedData = data.sort((a, b) => {
        const timeA = a.appointment_time || a.time || "";
        const timeB = b.appointment_time || b.time || "";
        return timeB.localeCompare(timeA);
      });

      setAppointments(sortedData);
    } catch (error) {
      console.error(error);
      message.error("Failed to fetch queue");
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();

    const interval = setInterval(fetchQueue, 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  const ongoingAppointments = useMemo(() => {
    return appointments.filter(
      (item) => item.status !== "Completed" && item.status !== "Cancelled"
    );
  }, [appointments]);

  const completedAppointments = useMemo(() => {
    return appointments.filter((item) => item.status === "Completed");
  }, [appointments]);

  const cancelledAppointments = useMemo(() => {
    return appointments.filter((item) => item.status === "Cancelled");
  }, [appointments]);

  const nowServing = useMemo(() => {
    const confirmed = ongoingAppointments.find(
      (item) => item.status === "Confirmed"
    );

    return confirmed || ongoingAppointments[0] || null;
  }, [ongoingAppointments]);

  const getStatusColor = (status) => {
    if (status === "Confirmed") return "blue";
    if (status === "Checked In") return "cyan";
    if (status === "In Treatment") return "purple";
    if (status === "Treatment Done") return "geekblue";
    if (status === "Payment Pending") return "orange";
    if (status === "Paid") return "green";
    if (status === "Completed") return "green";
    if (status === "Cancelled") return "red";
    return "default";
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      setUpdatingId(appointmentId);

      await updateAppointmentStatus(appointmentId, status);
      await fetchQueue();

      message.success(`Appointment moved to ${status}`);
    } catch (error) {
      console.error(error);
      message.error("Failed to update appointment status");
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    {
      title: "Queue No",
      key: "queue_no",
      width: 110,
      render: (_, item, index) => (
        <Text strong>#{item.queue_no || index + 1}</Text>
      ),
    },
    {
      title: "Time",
      key: "time",
      render: (_, item) => item.appointment_time || item.time || "-",
    },
    {
      title: "Patient",
      dataIndex: "patient_name",
      render: (value) => value || "-",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      render: (value) => value || "-",
    },
    {
      title: "Dentist",
      dataIndex: "dentist_name",
      render: (value) => value || "-",
    },
    {
      title: "Reason",
      dataIndex: "reason_for_visit",
      ellipsis: true,
      render: (value) => value || "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => (
        <Tag color={getStatusColor(status)}>{status || "Pending"}</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 290,
      render: (_, item) => {
        const appointmentId = item.appointment_id || item.id;
        const disabled = updatingId === appointmentId;

        return (
          <Space wrap>
            {item.status !== "Confirmed" &&
              item.status !== "Completed" &&
              item.status !== "Cancelled" && (
                <Button
                  size="small"
                  type="primary"
                  loading={disabled}
                  onClick={() =>
                    handleStatusUpdate(appointmentId, "Confirmed")
                  }
                >
                  Confirm
                </Button>
              )}

            {item.status !== "Completed" && item.status !== "Cancelled" && (
              <Button
                size="small"
                icon={<CheckCircleOutlined />}
                loading={disabled}
                onClick={() =>
                  handleStatusUpdate(appointmentId, "Completed")
                }
              >
                Complete
              </Button>
            )}

            <Button
              size="small"
              icon={<ToolOutlined />}
              onClick={() =>
                navigate(`/appointments/${appointmentId}/manage`)
              }
            >
              Manage
            </Button>

            {item.status !== "Cancelled" && item.status !== "Completed" && (
              <Button
                size="small"
                danger
                icon={<CloseCircleOutlined />}
                loading={disabled}
                onClick={() =>
                  handleStatusUpdate(appointmentId, "Cancelled")
                }
              >
                Cancel
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Card
          style={{
            background: "linear-gradient(135deg, #1677ff 0%, #4096ff 100%)",
            border: "none",
            borderRadius: 18,
            boxShadow: "0 10px 28px rgba(22, 119, 255, 0.25)",
          }}
        >
          <Title level={2} style={{ color: "#fff", marginBottom: 4 }}>
            Daily Ongoing Queue
          </Title>

          <Text style={{ color: "rgba(255,255,255,0.88)" }}>
            Manage today&apos;s appointment queue and patient flow.
          </Text>
        </Card>

        <Card>
          <Row justify="space-between" gutter={[16, 16]} align="middle">
            <Col>
              <Space>
                <DatePicker
                  value={dayjs(selectedDate)}
                  onChange={(date) =>
                    setSelectedDate(date ? date.format("YYYY-MM-DD") : getTodayDate())
                  }
                />

                <Button
                  icon={<ReloadOutlined />}
                  onClick={fetchQueue}
                  loading={loading}
                >
                  Refresh
                </Button>
              </Space>
            </Col>

            <Col>
              <Text type="secondary">Selected Date: </Text>
              <Text strong>{selectedDate}</Text>
            </Col>
          </Row>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic title="Total Appointments" value={appointments.length} />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic title="Ongoing Queue" value={ongoingAppointments.length} />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic title="Completed" value={completedAppointments.length} />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic title="Cancelled" value={cancelledAppointments.length} />
            </Card>
          </Col>
        </Row>

        {nowServing && (
          <Card
            title="Now Serving / Next Patient"
            extra={
              <Tag color={getStatusColor(nowServing.status)}>
                {nowServing.status || "Pending"}
              </Tag>
            }
          >
            <Row justify="space-between" gutter={[16, 16]} align="middle">
              <Col>
                <Title level={3} style={{ marginBottom: 4 }}>
                  Queue #{nowServing.queue_no || "-"} -{" "}
                  {nowServing.patient_name || "Unknown Patient"}
                </Title>

                <Text type="secondary">
                  {nowServing.appointment_time || nowServing.time || "-"} |{" "}
                  {nowServing.dentist_name || "No dentist assigned"}
                </Text>
              </Col>

              <Col>
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  loading={
                    updatingId === (nowServing.appointment_id || nowServing.id)
                  }
                  onClick={() =>
                    handleStatusUpdate(
                      nowServing.appointment_id || nowServing.id,
                      "Completed"
                    )
                  }
                >
                  Complete
                </Button>
              </Col>
            </Row>
          </Card>
        )}

        <Card
          title="Queue List"
          extra={<Text type="secondary">{selectedDate}</Text>}
        >
          <Table
            rowKey={(record) => record.appointment_id || record.id}
            columns={columns}
            dataSource={appointments}
            loading={loading}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 1100 }}
            locale={{
              emptyText: (
                <Empty description="No appointments found for this date" />
              ),
            }}
          />
        </Card>
      </Space>
    </div>
  );
};

export default DailyQueue;