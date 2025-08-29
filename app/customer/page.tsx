"use client";

import axios from "axios";
import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

function Page() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [id, setId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const baseUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/CustomerDynamoDb`;

  // Toast
  const toast = (icon: "success" | "warning" | "error", title: string) => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title,
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  };

  // Load Customers
  const fetchCustomers = () => {
    axios
      .get(baseUrl)
      .then((res) => setCustomers(res.data))
      .catch(() => toast("error", "Error loading customers"));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Save / Update Customer
  const handleSave = () => {
    if (!name.trim() || !email.trim() || !mobile.trim()) {
      toast("warning", "All fields are required");
      return;
    }

    const formData = new FormData();
    formData.append("Name", name);
    formData.append("Email", email);
    formData.append("Mobile", mobile);
    if (image) formData.append("Image", image);

    if (id) {
      // Update
      axios
        .put(`${baseUrl}/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          toast("success", "Customer updated successfully!");
          resetForm();
          fetchCustomers();
        })
        .catch(() => toast("error", "Error while updating customer"));
    } else {
      // Create
      axios
        .post(baseUrl, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          toast("success", "Customer added successfully!");
          resetForm();
          fetchCustomers();
        })
        .catch(() => toast("error", "Error while adding customer"));
    }
  };

  // Edit
  const handleEdit = (cust: any) => {
    setId(cust.id);
    setName(cust.name);
    setEmail(cust.email);
    setMobile(cust.mobile);
    setImage(null);
  };

  // Delete
  const handleDelete = (custId: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the customer permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${baseUrl}/${custId}`)
          .then(() => {
            toast("success", "Customer deleted successfully!");
            fetchCustomers();
          })
          .catch(() => toast("error", "Error deleting customer"));
      }
    });
  };

  // Reset form
  const resetForm = () => {
    setId(null);
    setName("");
    setEmail("");
    setMobile("");
    setImage(null);
    (document.getElementById("imageInput") as HTMLInputElement).value = "";
  };

  return (
    <div className="container mt-4">
      <h2>Manage Customer</h2>

      {/* Form */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Enter customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <input
          type="email"
          className="form-control"
          placeholder="Enter customer email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Enter customer mobile"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <input
          type="file"
          id="imageInput"
          className="form-control"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
        />
      </div>

      <button className="btn btn-primary me-2" onClick={handleSave}>
        {id ? "Update Customer" : "Save Customer"}
      </button>
      {id && (
        <button className="btn btn-secondary" onClick={resetForm}>
          Cancel
        </button>
      )}

      {/* Table */}
      <div className="mt-5">
        <h3>Customer List</h3>
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.length > 0 ? (
              customers.map((cust, index) => (
                <tr key={cust.id}>
                  <td>{index + 1}</td>
                  <td>{cust.name}</td>
                  <td>{cust.email}</td>
                  <td>{cust.mobile}</td>
                  <td>
                    {cust.image && (
                      <img
                        src={`https://${process.env.NEXT_PUBLIC_AWS_BUCKET}.s3.amazonaws.com/${cust.image}`}
                        alt={cust.name}
                        width="50"
                      />
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleEdit(cust)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(cust.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center">
                  No customers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Page;
