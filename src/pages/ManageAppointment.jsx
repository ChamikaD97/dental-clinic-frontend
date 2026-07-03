import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Steps,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

import {
  getAppointmentById,
  updateAppointmentStatus,
  createTreatment,
  createPayment,
} from "../api/endPoints";

const { Title, Text } = Typography;
const { TextArea } = Input;

const statusSteps = [
  "Confirmed",
  "Checked In",
  "In Treatment",
  "Treatment Done",
  "Payment Pending",
  "Paid",
  "Completed",
];

const ManageAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [treatmentLoading, setTreatmentLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [treatmentForm] = Form.useForm();
  const [paymentForm] = Form.useForm();

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const res = await getAppointmentById(id);

      if (res.data?.success) {
        setAppointment(res.data.data);
      }
    } catch (error) {
      console.error(error);
      message.error("Failed to load appointment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();

    const interval = setInterval(fetchAppointment, 20000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    if (!appointment) return;

    treatmentForm.setFieldsValue({
      diagnosis: appointment.diagnosis || "",
      treatment_performed: appointment.treatment_performed || "",
      prescription: appointment.prescription || "",
      doctor_notes: appointment.doctor_notes || "",
      next_appointment_date: appointment.next_appointment_date || "",
      treatment_date:
        appointment.treatment_date || new Date().toISOString().split("T")[0],
    });

    paymentForm.setFieldsValue({
      treatment_id: appointment.treatment_id || "",
      payment_method: "Cash",
    });
  }, [appointment, treatmentForm, paymentForm]);

  const currentStepIndex = useMemo(() => {
    if (!appointment?.status) return -1;
    return statusSteps.indexOf(appointment.status);
  }, [appointment]);

  const canEnterTreatment = appointment?.status === "In Treatment";
  const treatmentSaved = !!appointment?.treatment_id;

  const canEnterPayment = ["Treatment Done", "Payment Pending"].includes(
    appointment?.status
  );

  const paymentFinished = ["Paid", "Completed"].includes(appointment?.status);

  const paymentRequired = ["Treatment Done", "Payment Pending"].includes(
    appointment?.status
  );

  const nextStatus = useMemo(() => {
    if (!appointment) return null;

    if (appointment.status === "Pending") return "Confirmed";
    if (["Cancelled", "Completed"].includes(appointment.status)) return null;

    if (appointment.status === "In Treatment" && !appointment.treatment_id) {
      return null;
    }

    if (["Treatment Done", "Payment Pending"].includes(appointment.status)) {
      return null;
    }

    const currentIndex = statusSteps.indexOf(appointment.status);
    if (currentIndex === -1) return "Confirmed";

    return statusSteps[currentIndex + 1] || null;
  }, [appointment]);

  const getStatusColor = (status) => {
    if (status === "Completed") return "green";
    if (status === "Cancelled") return "red";
    if (status === "In Treatment") return "blue";
    if (status === "Paid") return "green";
    if (status === "Payment Pending") return "orange";
    if (status === "Treatment Done") return "purple";
    return "cyan";
  };

  const handleStatusUpdate = async (status) => {
    try {
      setUpdatingStatus(status);
      await updateAppointmentStatus(id, status);
      await fetchAppointment();
      message.success(`Appointment moved to ${status}`);
    } catch (error) {
      console.error(error);
      message.error("Failed to update appointment status");
    } finally {
      setUpdatingStatus("");
    }
  };

  const handleTreatmentSubmit = async (values) => {
    if (!appointment) return;

    try {
      setTreatmentLoading(true);

      const payload = {
        appointment_id: appointment.appointment_id,
        patient_id: appointment.patient_id,
        dentist_id: appointment.dentist_id,
        diagnosis: values.diagnosis,
        treatment_performed: values.treatment_performed,
        prescription: values.prescription || "",
        doctor_notes: values.doctor_notes || "",
        next_appointment_date: values.next_appointment_date || "",
        treatment_date: values.treatment_date,
      };

      await createTreatment(payload);
      await updateAppointmentStatus(id, "Treatment Done");
      await fetchAppointment();

      message.success("Treatment details saved successfully");
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || "Failed to save treatment");
    } finally {
      setTreatmentLoading(false);
    }
  };

  const handlePaymentSubmit = async (values) => {
    const treatmentCharge = Number(values.treatment_charge);
    const paymentAmount = Number(values.payment_amount);

    if (!values.treatment_id) {
      message.warning("Please save treatment details first");
      return;
    }

    try {
      setPaymentLoading(true);

      const payload = {
        patient_id: appointment.patient_id,
        treatment_id: values.treatment_id,
        treatment_charge: treatmentCharge,
        payment_amount: paymentAmount,
        payment_method: values.payment_method,
        payment_date: new Date().toISOString().split("T")[0],
        receipt_number: values.receipt_number || "",
      };

      const paymentRes = await createPayment(payload);
      const paymentStatus = paymentRes.data?.data?.status;

      if (paymentStatus === "Paid") {
        await updateAppointmentStatus(id, "Paid");
      } else {
        await updateAppointmentStatus(id, "Payment Pending");
      }

      paymentForm.resetFields();
      await fetchAppointment();

      message.success("Payment saved successfully");
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || "Failed to save payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading && !appointment) {
    return (
      <Card>
        <Spin /> <Text style={{ marginLeft: 12 }}>Loading appointment...</Text>
      </Card>
    );
  }

  if (!appointment) {
    return (
      <Card>
        <Alert type="error" message="Appointment not found" showIcon />
      </Card>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
              Back
            </Button>

            <Title level={2} style={{ marginTop: 16, marginBottom: 4 }}>
              Manage Appointment
            </Title>

            <Text type="secondary">
              Control the appointment flow from arrival to completion.
            </Text>
          </Col>

          <Col>
            <Card>
              <Text type="secondary">Queue No</Text>
              <Title level={2} style={{ margin: 0 }}>
                #{appointment.queue_no || "-"}
              </Title>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={16}>
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              <Card
                title="Patient Details"
                extra={
                  <Tag color={getStatusColor(appointment.status)}>
                    {appointment.status || "Pending"}
                  </Tag>
                }
              >
                <Title level={3} style={{ marginBottom: 0 }}>
                  {appointment.patient_name || "Unknown Patient"}
                </Title>

                <Text type="secondary">{appointment.phone || "No phone"}</Text>

                <Descriptions
                  bordered
                  column={{ xs: 1, md: 2 }}
                  style={{ marginTop: 20 }}
                >
                  <Descriptions.Item label="Patient ID">
                    {appointment.patient_id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Age">
                    {appointment.age || "-"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Gender">
                    {appointment.gender || "-"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {appointment.address || "-"}
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              <Card
                title="Treatment Details"
                extra={
                  treatmentSaved ? (
                    <Tag color="blue">Treatment Saved</Tag>
                  ) : canEnterTreatment ? (
                    <Tag color="blue">In Treatment</Tag>
                  ) : (
                    <Tag color="orange">Not Ready</Tag>
                  )
                }
              >
                {!canEnterTreatment && !treatmentSaved && (
                  <Alert
                    type="info"
                    showIcon
                    message="Treatment details can be entered when appointment status is In Treatment."
                  />
                )}

                {treatmentSaved && (
                  <Descriptions bordered column={1}>
                    <Descriptions.Item label="Treatment ID">
                      {appointment.treatment_id}
                    </Descriptions.Item>
                    <Descriptions.Item label="Diagnosis">
                      {appointment.diagnosis || "-"}
                    </Descriptions.Item>
                    <Descriptions.Item label="Treatment Performed">
                      {appointment.treatment_performed || "-"}
                    </Descriptions.Item>
                    <Descriptions.Item label="Prescription">
                      {appointment.prescription || "-"}
                    </Descriptions.Item>
                    <Descriptions.Item label="Doctor Notes">
                      {appointment.doctor_notes || "-"}
                    </Descriptions.Item>
                    <Descriptions.Item label="Next Appointment">
                      {appointment.next_appointment_date || "-"}
                    </Descriptions.Item>
                  </Descriptions>
                )}

                {canEnterTreatment && !treatmentSaved && (
                  <Form
                    layout="vertical"
                    form={treatmentForm}
                    onFinish={handleTreatmentSubmit}
                  >
                    <Form.Item
                      label="Diagnosis"
                      name="diagnosis"
                      rules={[
                        { required: true, message: "Please enter diagnosis" },
                      ]}
                    >
                      <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item
                      label="Treatment Performed"
                      name="treatment_performed"
                      rules={[
                        {
                          required: true,
                          message: "Please enter treatment performed",
                        },
                      ]}
                    >
                      <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item label="Prescription" name="prescription">
                      <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item label="Doctor Notes" name="doctor_notes">
                      <TextArea rows={3} />
                    </Form.Item>

                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item
                          label="Next Appointment Date"
                          name="next_appointment_date"
                        >
                          <Input type="date" />
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={12}>
                        <Form.Item
                          label="Treatment Date"
                          name="treatment_date"
                          rules={[
                            {
                              required: true,
                              message: "Please select treatment date",
                            },
                          ]}
                        >
                          <Input type="date" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={treatmentLoading}
                    >
                      Save Treatment Details
                    </Button>
                  </Form>
                )}
              </Card>

              <Card title="Appointment Details">
                <Descriptions bordered column={{ xs: 1, md: 2 }}>
                  <Descriptions.Item label="Appointment ID">
                    {appointment.appointment_id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Date">
                    {appointment.appointment_date}
                  </Descriptions.Item>
                  <Descriptions.Item label="Time">
                    {appointment.appointment_time}
                  </Descriptions.Item>
                  <Descriptions.Item label="Dentist">
                    {appointment.dentist_name || "-"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Reason for Visit" span={2}>
                    {appointment.reason_for_visit || "-"}
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              <Card
                title="Treatment Payment"
                extra={
                  paymentFinished ? (
                    <Tag color="green">Payment Completed</Tag>
                  ) : canEnterPayment ? (
                    <Tag color="orange">Payment Required</Tag>
                  ) : (
                    <Tag color="orange">Not Ready</Tag>
                  )
                }
              >
                {!paymentFinished && !canEnterPayment && (
                  <Alert
                    type="info"
                    showIcon
                    message="Payment can be entered after treatment is done."
                  />
                )}

                {paymentFinished && (
                  <Alert
                    type="success"
                    showIcon
                    message="Payment has been completed for this appointment."
                  />
                )}

                {canEnterPayment && (
                  <Form
                    layout="vertical"
                    form={paymentForm}
                    onFinish={handlePaymentSubmit}
                  >
                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item label="Treatment ID" name="treatment_id">
                          <Input readOnly />
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={12}>
                        <Form.Item
                          label="Treatment Charge"
                          name="treatment_charge"
                          rules={[
                            {
                              required: true,
                              message: "Please enter treatment charge",
                            },
                          ]}
                        >
                          <InputNumber style={{ width: "100%" }} min={1} />
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={12}>
                        <Form.Item
                          label="Payment Amount"
                          name="payment_amount"
                          rules={[
                            {
                              required: true,
                              message: "Please enter payment amount",
                            },
                          ]}
                        >
                          <InputNumber style={{ width: "100%" }} min={1} />
                        </Form.Item>
                      </Col>

                      <Col xs={24} md={12}>
                        <Form.Item
                          label="Payment Method"
                          name="payment_method"
                          rules={[
                            {
                              required: true,
                              message: "Please select payment method",
                            },
                          ]}
                        >
                          <Select
                            options={[
                              { value: "Cash", label: "Cash" },
                              { value: "Card", label: "Card" },
                              {
                                value: "Bank Transfer",
                                label: "Bank Transfer",
                              },
                              {
                                value: "Online Payment",
                                label: "Online Payment",
                              },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item label="Receipt Number" name="receipt_number">
                      <Input placeholder="Optional receipt number" />
                    </Form.Item>

                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={paymentLoading}
                    >
                      Save Payment
                    </Button>
                  </Form>
                )}
              </Card>
            </Space>
          </Col>

          <Col xs={24} lg={8}>
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              <Card title="Appointment Progress">
                <Steps
                  direction="vertical"
                  current={currentStepIndex}
                  items={statusSteps.map((step) => ({
                    title: step,
                    description:
                      step === "Confirmed"
                        ? "Appointment confirmed and ready"
                        : step === "Checked In"
                          ? "Patient arrived at the clinic"
                          : step === "In Treatment"
                            ? "Patient is inside treatment room"
                            : step === "Treatment Done"
                              ? "Dental treatment is finished"
                              : step === "Payment Pending"
                                ? "Waiting for payment process"
                                : step === "Paid"
                                  ? "Payment completed"
                                  : "Patient left the dental clinic",
                  }))}
                />
              </Card>

              <Card title="Quick Actions">
                <Space direction="vertical" style={{ width: "100%" }}>
                  {appointment.status === "In Treatment" &&
                  !appointment.treatment_id ? (
                    <Alert
                      type="warning"
                      showIcon
                      message="Save treatment details first to move to Treatment Done."
                    />
                  ) : paymentRequired ? (
                    <Alert
                      type="warning"
                      showIcon
                      message="Fill and save payment details first. Status will update automatically after payment."
                    />
                  ) : nextStatus ? (
                    <Button
                      type="primary"
                      block
                      loading={updatingStatus === nextStatus}
                      onClick={() => handleStatusUpdate(nextStatus)}
                    >
                      Move to {nextStatus}
                    </Button>
                  ) : (
                    <Alert
                      type="success"
                      showIcon
                      message="This appointment flow is finished."
                    />
                  )}

                  {appointment.status !== "Cancelled" &&
                    appointment.status !== "Completed" && (
                      <Button
                        danger
                        block
                        icon={<CloseCircleOutlined />}
                        loading={updatingStatus === "Cancelled"}
                        onClick={() => handleStatusUpdate("Cancelled")}
                      >
                        Cancel Appointment
                      </Button>
                    )}

                  {appointment.status === "Paid" && (
                    <Button
                      type="primary"
                      block
                      icon={<CheckCircleOutlined />}
                      loading={updatingStatus === "Completed"}
                      onClick={() => handleStatusUpdate("Completed")}
                    >
                      Patient Left / Complete
                    </Button>
                  )}
                </Space>
              </Card>
            </Space>
          </Col>
        </Row>
      </Space>
    </div>
  );
};

export default ManageAppointment;