import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";

import {
  createPatient,
  deletePatient,
  getPatients,
  updatePatient,
} from "../api/endPoints";

const { Title, Text } = Typography;

const Patients = () => {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  useEffect(() => {
    loadPatients();
  }, []);

  const extractArray = (res) => {
    return res?.data?.data || res?.data || [];
  };

  const loadPatients = async () => {
    setLoading(true);

    try {
      const res = await getPatients();
      setPatients(extractArray(res));
    } catch (error) {
      console.error(error);
      message.error("Failed to load patients");
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return patients;

    return patients.filter((patient) => {
      const id = String(patient.id || "").toLowerCase();
      const name = String(patient.name || "").toLowerCase();
      const phone = String(patient.phone || "").toLowerCase();
      const gender = String(patient.gender || "").toLowerCase();

      return (
        id.includes(keyword) ||
        name.includes(keyword) ||
        phone.includes(keyword) ||
        gender.includes(keyword)
      );
    });
  }, [patients, search]);

  const openAddModal = () => {
    setEditingPatient(null);
    form.resetFields();
    form.setFieldsValue({
      gender: "Male",
      status: "Active",
    });
    setModalOpen(true);
  };

  const openEditModal = (patient) => {
    setEditingPatient(patient);

    form.setFieldsValue({
      name: patient.name || "",
      phone: patient.phone || "",
      gender: patient.gender || undefined,
      address: patient.address || "",
      status: patient.status || "Active",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPatient(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      setSaving(true);

      const payload = {
        name: values.name,
        phone: values.phone,
        gender: values.gender,
        address: values.address || "",
        status: values.status || "Active",
      };

      if (editingPatient) {
        await updatePatient(editingPatient.id, payload);
        message.success("Patient updated successfully");
      } else {
        await createPatient(payload);
        message.success("Patient added successfully");
      }

      closeModal();
      loadPatients();
    } catch (error) {
      if (error?.errorFields) return;

      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save patient"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (patient) => {
    try {
      await deletePatient(patient.id);
      message.success("Patient deleted successfully");
      loadPatients();
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete patient"
      );
    }
  };

  const columns = [
    {
      title: "Patient ID",
      dataIndex: "id",
      key: "id",
      width: 140,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (value) => value || "-",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (value) => value || "-",
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      render: (value) => value || "-",
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      render: (value) => value || "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (value) => {
        const status = value || "Active";

        return (
          <Tag color={status === "Active" ? "green" : "red"}>{status}</Tag>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>

          <Popconfirm
            title="Delete Patient"
            description={`Are you sure you want to delete ${record.name}?`}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record)}
          >
            <Button danger size="small" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <Title level={2}>Patients</Title>
        <Text type="secondary">
          Manage registered patients, add new patients and update details.
        </Text>
      </div>

      <Card>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div className="table-toolbar">
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search by ID, name, phone or gender"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 380 }}
            />

            <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
              Add Patient
            </Button>
          </div>

          <Table
            rowKey={(record) => record.id}
            loading={loading}
            columns={columns}
            dataSource={filteredPatients}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 900 }}
          />
        </Space>
      </Card>

      <Modal
        title={editingPatient ? "Edit Patient" : "Add Patient"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleSubmit}
        confirmLoading={saving}
        okText={editingPatient ? "Update Patient" : "Add Patient"}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Patient Name"
            name="name"
            rules={[
              {
                required: true,
                message: "Please enter patient name",
              },
            ]}
          >
            <Input placeholder="Example: Nimal Perera" />
          </Form.Item>

          <Form.Item
            label="Phone"
            name="phone"
            rules={[
              {
                required: true,
                message: "Please enter phone number",
              },
            ]}
          >
            <Input placeholder="Example: 0771234567" />
          </Form.Item>

          <Form.Item label="Gender" name="gender">
            <Select
              placeholder="Select gender"
              options={[
                {
                  label: "Male",
                  value: "Male",
                },
                {
                  label: "Female",
                  value: "Female",
                },
                {
                  label: "Other",
                  value: "Other",
                },
              ]}
            />
          </Form.Item>

          <Form.Item label="Address" name="address">
            <Input.TextArea rows={3} placeholder="Patient address" />
          </Form.Item>

          <Form.Item label="Status" name="status">
            <Select
              options={[
                {
                  label: "Active",
                  value: "Active",
                },
                {
                  label: "Inactive",
                  value: "Inactive",
                },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Patients;