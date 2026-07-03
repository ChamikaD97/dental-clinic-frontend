import React, { useEffect, useMemo, useState } from "react";
import { Card, Col, Empty, Row, Space, Spin, Tag, Typography } from "antd";
import { getAppointmentsByDate } from "../api/endPoints";
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  UserOutlined,
} from "@ant-design/icons";
import "./QueueDisplay.css";

const { Title, Text } = Typography;

const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

const QueueDisplay = () => {
  const [selectedDate] = useState(getTodayDate());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await getAppointmentsByDate(selectedDate);

      if (res.data?.success) {
        setAppointments(res.data.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  const currentInside = useMemo(
    () => appointments.find((a) => a.status === "In Treatment"),
    [appointments]
  );

  const completed = useMemo(
    () =>
      appointments.filter((a) =>
        ["Treatment Done", "Paid", "Completed"].includes(a.status)
      ),
    [appointments]
  );

  const nextPatients = useMemo(
    () =>
      appointments
        .filter((a) => ["Confirmed", "Checked In"].includes(a.status))
        .sort((a, b) => Number(a.queue_no) - Number(b.queue_no)),
    [appointments]
  );

  const nextOne = nextPatients[0];

  return (
    <div className="queue-page">
      <Space direction="vertical" size="large" className="queue-wrapper">
        <div className="queue-header">
          <Title level={1} className="queue-title">
            Dental Clinic Queue
          </Title>
          <Text className="queue-subtitle">Today Queue Status</Text>
        </div>

        {loading && appointments.length === 0 ? (
          <Card className="loading-card">
            <Spin /> <Text style={{ marginLeft: 12 }}>Loading queue...</Text>
          </Card>
        ) : (
          <>
            <Row gutter={[24, 24]}>
              <Col xs={24} md={12}>
                <Card className="main-card inside-card">
                  <Text className="card-label">
                    <UserOutlined /> Currently Inside
                  </Text>

                  {currentInside ? (
                    <div className="fade-up">
                      <Title className="queue-number blue">
                        #{currentInside.queue_no}
                      </Title>
                      <Title level={3} className="patient-name">
                        {currentInside.patient_name}
                      </Title>
                      <Tag color="blue" className="status-tag pulse-tag">
                        In Treatment
                      </Tag>
                    </div>
                  ) : (
                    <Empty description="No patient inside now" />
                  )}
                </Card>
              </Col>

              <Col xs={24} md={12}>
                <Card className="main-card next-card">
                  <Text className="card-label">
                    <ClockCircleOutlined /> Next Patient
                  </Text>

                  {nextOne ? (
                    <div className="fade-up">
                      <Title className="queue-number orange">
                        #{nextOne.queue_no}
                      </Title>
                      <Title level={3} className="patient-name">
                        {nextOne.patient_name}
                      </Title>
                      <Tag color="orange" className="status-tag">
                        {nextOne.status}
                      </Tag>
                    </div>
                  ) : (
                    <Empty description="No waiting patients" />
                  )}
                </Card>
              </Col>
            </Row>

            <Row gutter={[24, 24]}>
              <Col xs={24} md={12}>
                <Card title="Waiting Queue" className="list-card">
                  {nextPatients.length === 0 ? (
                    <Empty description="No waiting patients" />
                  ) : (
                    <Space direction="vertical" className="queue-list">
                      {nextPatients.map((item, index) => (
                        <Card
                          key={item.appointment_id}
                          size="small"
                          className="queue-item"
                          style={{ animationDelay: `${index * 0.08}s` }}
                        >
                          <Row justify="space-between" align="middle">
                            <Col>
                              <Title level={3} className="small-queue-no">
                                #{item.queue_no}
                              </Title>
                              <Text>{item.patient_name}</Text>
                            </Col>
                            <Col>
                              <Tag color="cyan">{item.status}</Tag>
                            </Col>
                          </Row>
                        </Card>
                      ))}
                    </Space>
                  )}
                </Card>
              </Col>

              <Col xs={24} md={12}>
                <Card title="Done Patients" className="list-card">
                  {completed.length === 0 ? (
                    <Empty description="No completed patients yet" />
                  ) : (
                    <Space direction="vertical" className="queue-list">
                      {completed.map((item, index) => (
                        <Card
                          key={item.appointment_id}
                          size="small"
                          className="queue-item done-item"
                          style={{ animationDelay: `${index * 0.08}s` }}
                        >
                          <Row justify="space-between" align="middle">
                            <Col>
                              <Title level={3} className="small-queue-no">
                                #{item.queue_no}
                              </Title>
                              <Text>{item.patient_name}</Text>
                            </Col>
                            <Col>
                              <Tag color="green">
                                <CheckCircleOutlined /> {item.status}
                              </Tag>
                            </Col>
                          </Row>
                        </Card>
                      ))}
                    </Space>
                  )}
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Space>
    </div>
  );
};

export default QueueDisplay;