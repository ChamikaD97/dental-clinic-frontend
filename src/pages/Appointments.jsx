import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  TimePicker,
  Typography,
  message,
} from "antd";
import {
  CloseCircleOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

import {
  createAppointment,
  createPatient,
  getAppointments,
  getDentists,
  getPatients,
  updateAppointment,
  updateAppointmentStatus,
} from "../api/endPoints";

dayjs.extend(customParseFormat);

const { Title, Text } = Typography;

const statusOptions = [
  { label: "Pending", value: "Pending" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "Completed", value: "Completed" },
  { label: "Cancelled", value: "Cancelled" },
];
const genderOptions = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];
const Appointments = () => {
  const [form] = Form.useForm();
  const [patientForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [dentists, setDentists] = useState([]);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [patientModalOpen, setPatientModalOpen] = useState(false);

  const [editingAppointment, setEditingAppointment] = useState(null);

  const [dateFilter, setDateFilter] = useState(dayjs());

  const watchedAppointmentDate = Form.useWatch("appointment_date", form);
  const watchedAppointmentTime = Form.useWatch("appointment_time", form);
  useEffect(() => {
    loadInitialData();
  }, []);
  const handleCreatePatient = async () => {
    try {
      const values = await patientForm.validateFields();

      const res = await createPatient(values);

      const newPatient = res?.data?.data || res?.data;

      if (!newPatient?.id) {
        throw new Error("Patient created but ID was not returned");
      }

      message.success("Patient added successfully");

      await loadInitialData();

      form.setFieldsValue({
        patient_id: newPatient.id,
      });

      patientForm.resetFields();
      setPatientModalOpen(false);
    } catch (error) {
      if (error?.errorFields) return;

      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to add patient",
      );
    }
  };
  const extractArray = (res) => {
    return res?.data?.data || res?.data || [];
  };

  const getAppointmentId = (record) => {
    return record.id || record.appointment_id;
  };
const { queueNo: currentModalQueueNo, lastAppointmentTime } = useMemo(() => {
  if (!watchedAppointmentDate) {
    return {
      queueNo: 1,
      lastAppointmentTime: null,
    };
  }

  const selectedDate = watchedAppointmentDate.format("YYYY-MM-DD");
  const selectedTime = watchedAppointmentTime
    ? watchedAppointmentTime.format("HH:mm")
    : "23:59";

  const sameDateAppointments = appointments
    .filter((appointment) => {
      const appointmentDate =
        appointment.appointment_date || appointment.date;

      if (appointmentDate !== selectedDate) return false;

      if (
        editingAppointment &&
        getAppointmentId(appointment) === getAppointmentId(editingAppointment)
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const timeA = a.appointment_time || a.time || "";
      const timeB = b.appointment_time || b.time || "";
      return timeA.localeCompare(timeB);
    });

  const beforeCount = sameDateAppointments.filter((appointment) => {
    const appointmentTime =
      appointment.appointment_time || appointment.time || "";
    return appointmentTime < selectedTime;
  }).length;

  const lastAppointment =
    sameDateAppointments.length > 0
      ? sameDateAppointments[sameDateAppointments.length - 1]
      : null;

  return {
    queueNo: beforeCount + 1,
    lastAppointmentTime:
      lastAppointment?.appointment_time || lastAppointment?.time || null,
  };
}, [
  appointments,
  watchedAppointmentDate,
  watchedAppointmentTime,
  editingAppointment,
]);

  const loadInitialData = async () => {
    setLoading(true);

    try {
      const [appointmentsRes, patientsRes, dentistsRes] = await Promise.all([
        getAppointments(),
        getPatients(),
        getDentists(),
      ]);

      setAppointments(extractArray(appointmentsRes));
      setPatients(extractArray(patientsRes));
      setDentists(extractArray(dentistsRes));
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

  const patientOptions = patients.map((patient) => ({
    label: `${patient.name || "Unnamed"} - ${patient.id}`,
    value: patient.id,
  }));

  const dentistOptions = dentists.map((dentist) => ({
    label: `${dentist.name || "Unnamed"} - ${dentist.id}`,
    value: dentist.id,
  }));

  const appointmentsWithQueue = useMemo(() => {
    const sortedAppointments = [...appointments].sort((a, b) => {
      const dateA = a.appointment_date || a.date || "";
      const dateB = b.appointment_date || b.date || "";

      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }

      const timeA = a.appointment_time || a.time || "";
      const timeB = b.appointment_time || b.time || "";

      return timeA.localeCompare(timeB);
    });

    const queueMap = {};

    return sortedAppointments.map((appointment) => {
      const date = appointment.appointment_date || appointment.date || "";

      if (!queueMap[date]) {
        queueMap[date] = 1;
      }

      const queueNumber = queueMap[date];

      queueMap[date] += 1;

      return {
        ...appointment,
        queue_number: queueNumber,
      };
    });
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    let data = appointmentsWithQueue;

    if (dateFilter) {
      const selectedDate = dateFilter.format("YYYY-MM-DD");

      data = data.filter((appointment) => {
        const appointmentDate =
          appointment.appointment_date || appointment.date;
        return appointmentDate === selectedDate;
      });
    }

    if (!keyword) return data;

    return data.filter((appointment) => {
      const id = String(
        appointment.id || appointment.appointment_id || "",
      ).toLowerCase();

      const queueNumber = String(appointment.queue_number || "").toLowerCase();
      const patientName = String(appointment.patient_name || "").toLowerCase();
      const dentistName = String(appointment.dentist_name || "").toLowerCase();
      const phone = String(appointment.phone || "").toLowerCase();
      const reason = String(appointment.reason_for_visit || "").toLowerCase();
      const status = String(appointment.status || "").toLowerCase();

      return (
        id.includes(keyword) ||
        queueNumber.includes(keyword) ||
        patientName.includes(keyword) ||
        dentistName.includes(keyword) ||
        phone.includes(keyword) ||
        reason.includes(keyword) ||
        status.includes(keyword)
      );
    });
  }, [appointmentsWithQueue, search, dateFilter]);

  const getStatusColor = (status) => {
    if (status === "Completed") return "green";
    if (status === "Cancelled") return "red";
    if (status === "Confirmed") return "purple";
    if (status === "Pending") return "blue";

    return "default";
  };

  const openAddModal = () => {
    setEditingAppointment(null);
    form.resetFields();

    form.setFieldsValue({
      appointment_date: dayjs(),
      appointment_time: dayjs(),
      status: "Pending",
    });

    setModalOpen(true);
  };

  const openEditModal = (appointment) => {
    setEditingAppointment(appointment);

    const dateValue =
      appointment.appointment_date || appointment.date
        ? dayjs(appointment.appointment_date || appointment.date, "YYYY-MM-DD")
        : null;

    const timeValue =
      appointment.appointment_time || appointment.time
        ? dayjs(appointment.appointment_time || appointment.time, "HH:mm")
        : null;

    form.setFieldsValue({
      patient_id: appointment.patient_id || undefined,
      dentist_id: appointment.dentist_id || undefined,
      appointment_date: dateValue,
      appointment_time: timeValue,
      reason_for_visit: appointment.reason_for_visit || "",
      status: appointment.status || "Pending",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingAppointment(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      setSaving(true);

      const payload = {
        patient_id: values.patient_id,
        dentist_id: values.dentist_id,
        appointment_date: values.appointment_date.format("YYYY-MM-DD"),
        appointment_time: values.appointment_time.format("HH:mm"),
        reason_for_visit: values.reason_for_visit || "",
        status: values.status || "Pending",
      };

      if (editingAppointment) {
        await updateAppointment(getAppointmentId(editingAppointment), payload);
        message.success("Appointment updated successfully");
      } else {
        await createAppointment(payload);
        message.success("Appointment added successfully");
      }

      closeModal();
      loadInitialData();
    } catch (error) {
      if (error?.errorFields) return;

      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save appointment",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (appointment, status) => {
    try {
      await updateAppointmentStatus(getAppointmentId(appointment), status);

      message.success(`Appointment marked as ${status}`);

      setAppointments((prev) =>
        prev.map((item) =>
          getAppointmentId(item) === getAppointmentId(appointment)
            ? {
                ...item,
                status,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update appointment status",
      );
    }
  };

  const handleCancelAppointment = async (appointment) => {
    await handleStatusChange(appointment, "Cancelled");
  };

  const columns = [
    {
      title: "Queue No",
      dataIndex: "queue_number",
      key: "queue_number",
      width: 110,
      align: "center",
      render: (value) => (
        <Tag color="geekblue" style={{ fontWeight: 600 }}>
          #{value}
        </Tag>
      ),
    },
    {
      title: "Appointment ID",
      key: "appointment_id",
      width: 160,
      render: (_, record) => record.appointment_id || record.id || "-",
    },
    {
      title: "Date",
      key: "appointment_date",
      width: 130,
      render: (_, record) => record.appointment_date || record.date || "-",
    },
    {
      title: "Time",
      key: "appointment_time",
      width: 110,
      render: (_, record) => record.appointment_time || record.time || "-",
    },
    {
      title: "Patient",
      key: "patient_name",
      render: (_, record) => record.patient_name || record.patient_id || "-",
    },
    {
      title: "Phone",
      key: "phone",
      render: (_, record) => record.phone || "-",
    },
    {
      title: "Dentist",
      key: "dentist_name",
      render: (_, record) => record.dentist_name || record.dentist_id || "-",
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
      width: 150,
      render: (value, record) => {
        const status = value || "Pending";

        return (
          <Select
            value={status}
            size="small"
            style={{ width: 130 }}
            options={statusOptions}
            onChange={(newStatus) => handleStatusChange(record, newStatus)}
            optionRender={(option) => (
              <Tag color={getStatusColor(option.value)}>{option.label}</Tag>
            )}
          />
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: 180,
      fixed: "right",
      render: (_, record) => {
        const status = record.status || "Pending";
        const isCancelled = status === "Cancelled";

        return (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
              disabled={isCancelled}
            >
              Edit
            </Button>

            <Popconfirm
              title="Cancel Appointment"
              description="Are you sure you want to cancel this appointment?"
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleCancelAppointment(record)}
              disabled={isCancelled}
            >
              <Button
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                disabled={isCancelled}
              >
                Cancel
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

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
        Appointments</Title>
         <Text style={{ color: "rgba(255,255,255,0.88)" }}>
          Add, edit, cancel and update appointment status.
        </Text>
      </div>

      <Card>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div className="table-toolbar">
            <DatePicker
              allowClear
              value={dateFilter}
              format="YYYY-MM-DD"
              onChange={(date) => setDateFilter(date)}
              style={{ width: 180 }}
            />
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search by queue no, patient, dentist, phone, reason or status"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 460 }}
            />

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openAddModal}
            >
              Add Appointment
            </Button>
          </div>

          <Table
            rowKey={(record, index) =>
              record.appointment_id || record.id || index
            }
            loading={loading}
            columns={columns}
            dataSource={filteredAppointments}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 1300 }}
          />
        </Space>
      </Card>
      <Modal
        title="Add New Patient"
        open={patientModalOpen}
        onCancel={() => setPatientModalOpen(false)}
        onOk={handleCreatePatient}
      >
        <Form form={patientForm} layout="vertical">
          <Form.Item
            label="Patient Name"
            name="name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Phone" name="phone" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item label="Age" name="age">
            <Input />
          </Form.Item>

          <Form.Item label="Gender" name="gender">
            <Select options={genderOptions} />
          </Form.Item>

          <Form.Item label="Address" name="address">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
     <Modal
  title={editingAppointment ? "Edit Appointment" : "Add Appointment"}
  open={modalOpen}
  onCancel={closeModal}
  onOk={handleSubmit}
  confirmLoading={saving}
  okText={editingAppointment ? "Update Appointment" : "Add Appointment"}
  destroyOnHidden
  width={900}
>
  <Form form={form} layout="vertical">
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "360px 1fr",
        gap: 24,
        alignItems: "start",
      }}
    >
      {/* LEFT SIDE */}
      <div
        style={{
          padding: 18,
          borderRadius: 14,
          background: "#f8fafc",
          border: "1px solid #e5e7eb",
        }}
      >
        <div
          style={{
            marginBottom: 20,
            padding: "20px",
            borderRadius: 14,
            background: "linear-gradient(135deg, #1677ff 0%, #4096ff 100%)",
            color: "#fff",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 13, opacity: 0.9 }}>Queue Number</div>

          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              lineHeight: 1.1,
              marginTop: 4,
            }}
          >
            #{currentModalQueueNo}
          </div>

          <div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>
            Based on selected date and time
          </div>
        </div>

        <Form.Item
          label="Patient"
          name="patient_id"
          rules={[
            {
              required: true,
              message: "Please select patient",
            },
          ]}
        >
          <Select
            showSearch
            placeholder="Select patient"
            options={patientOptions}
            optionFilterProp="label"
          />
        </Form.Item>

        <div
          style={{
            marginTop: -12,
            marginBottom: 20,
            padding: "10px 14px",
            border: "1px dashed #d9d9d9",
            borderRadius: 8,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#fff",
          }}
        >
          <Text type="secondary">Can't find patient?</Text>

          <Button
            type="primary"
            ghost
            icon={<PlusOutlined />}
            onClick={() => setPatientModalOpen(true)}
          >
            New
          </Button>
        </div>

        <Form.Item
          label="Dentist"
          name="dentist_id"
          rules={[
            {
              required: true,
              message: "Please select dentist",
            },
          ]}
        >
          <Select
            showSearch
            placeholder="Select dentist"
            options={dentistOptions}
            optionFilterProp="label"
          />
        </Form.Item>
      </div>

      {/* RIGHT SIDE */}
      <div
        style={{
          padding: 18,
          borderRadius: 14,
          background: "#ffffff",
          border: "1px solid #e5e7eb",
        }}
      >
        <Form.Item
          label="Appointment Date"
          name="appointment_date"
          rules={[
            {
              required: true,
              message: "Please select appointment date",
            },
          ]}
        >
          <DatePicker format="YYYY-MM-DD" style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Appointment Time"
          name="appointment_time"
          rules={[
            {
              required: true,
              message: "Please select appointment time",
            },
          ]}
        >
          <TimePicker format="HH:mm" style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Reason For Visit"
          name="reason_for_visit"
          rules={[
            {
              required: true,
              message: "Please enter reason for visit",
            },
          ]}
        >
          <Input.TextArea rows={4} placeholder="Example: Tooth pain" />
        </Form.Item>

        <Form.Item label="Status" name="status">
          <Select options={statusOptions} />
        </Form.Item>
      </div>
    </div>
  </Form>
</Modal>
    </div>
  );
};

export default Appointments;
