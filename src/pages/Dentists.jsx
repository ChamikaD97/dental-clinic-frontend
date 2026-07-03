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
  createDentist,
  deleteDentist,
  getDentists,
  updateDentist,
} from "../api/endPoints";

const { Title, Text } = Typography;

const Dentists = () => {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [dentists, setDentists] = useState([]);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDentist, setEditingDentist] = useState(null);

  useEffect(() => {
    loadDentists();
  }, []);

  const extractArray = (res) => {
    return res?.data?.data || res?.data || [];
  };

  const loadDentists = async () => {
    setLoading(true);

    try {
      const res = await getDentists();
      setDentists(extractArray(res));
    } catch (error) {
      console.error(error);
      message.error("Failed to load dentists");
    } finally {
      setLoading(false);
    }
  };

  const filteredDentists = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dentists;

    return dentists.filter((dentist) => {
      const id = String(dentist.id || "").toLowerCase();
      const name = String(dentist.name || "").toLowerCase();
      const phone = String(dentist.phone || "").toLowerCase();
      const specialization = String(dentist.specialization || "").toLowerCase();

      return (
        id.includes(keyword) ||
        name.includes(keyword) ||
        phone.includes(keyword) ||
        specialization.includes(keyword)
      );
    });
  }, [dentists, search]);

  const openAddModal = () => {
    setEditingDentist(null);
    form.resetFields();
    form.setFieldsValue({
      specialization: "General Dentistry",
      status: "Active",
    });
    setModalOpen(true);
  };

  const openEditModal = (dentist) => {
    setEditingDentist(dentist);

    form.setFieldsValue({
      name: dentist.name || "",
      phone: dentist.phone || "",
      specialization: dentist.specialization || "General Dentistry",
      status: dentist.status || "Active",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingDentist(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      setSaving(true);

      const payload = {
        name: values.name,
        phone: values.phone,
        specialization: values.specialization || "General Dentistry",
        status: values.status || "Active",
      };

      if (editingDentist) {
        await updateDentist(editingDentist.id, payload);
        message.success("Dentist updated successfully");
      } else {
        await createDentist(payload);
        message.success("Dentist added successfully");
      }

      closeModal();
      loadDentists();
    } catch (error) {
      if (error?.errorFields) return;

      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save dentist"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dentist) => {
    try {
      await deleteDentist(dentist.id);
      message.success("Dentist deleted successfully");
      loadDentists();
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete dentist"
      );
    }
  };

  const columns = [
    {
      title: "Dentist ID",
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
      title: "Specialization",
      dataIndex: "specialization",
      key: "specialization",
      render: (value) => value || "General Dentistry",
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
            title="Delete Dentist"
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
        <Title level={2}>Dentists</Title>
        <Text type="secondary">
          Manage dentists in the clinic, add new dentists and update details.
        </Text>
      </div>

      <Card>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div className="table-toolbar">
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search by ID, name, phone or specialization"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 420 }}
            />

            <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
              Add Dentist
            </Button>
          </div>

          <Table
            rowKey={(record) => record.id}
            loading={loading}
            columns={columns}
            dataSource={filteredDentists}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 800 }}
          />
        </Space>
      </Card>

      <Modal
        title={editingDentist ? "Edit Dentist" : "Add Dentist"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleSubmit}
        confirmLoading={saving}
        okText={editingDentist ? "Update Dentist" : "Add Dentist"}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Dentist Name"
            name="name"
            rules={[
              {
                required: true,
                message: "Please enter dentist name",
              },
            ]}
          >
            <Input placeholder="Example: Dr. Nimal Perera" />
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

          <Form.Item
            label="Specialization"
            name="specialization"
            rules={[
              {
                required: true,
                message: "Please select specialization",
              },
            ]}
          >
            <Select
              placeholder="Select specialization"
              options={[
                {
                  label: "General Dentistry",
                  value: "General Dentistry",
                },
                {
                  label: "Orthodontics",
                  value: "Orthodontics",
                },
                {
                  label: "Endodontics",
                  value: "Endodontics",
                },
                {
                  label: "Periodontics",
                  value: "Periodontics",
                },
                {
                  label: "Oral Surgery",
                  value: "Oral Surgery",
                },
                {
                  label: "Pediatric Dentistry",
                  value: "Pediatric Dentistry",
                },
              ]}
            />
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

export default Dentists;