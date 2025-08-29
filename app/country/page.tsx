"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import Swal, { SweetAlertIcon } from "sweetalert2";

// Country type
interface Country {
  id: number;
  name: string;
  image: string;
}

export default function Page() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [id, setId] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [image, setImage] = useState<File | null>(null);
  const baseUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/CountriesDynamoDb`;

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = () => {
    axios.get(baseUrl).then((res) => setCountries(res.data));
  };

  const toast = (icon: SweetAlertIcon, title: string) => {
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

  const handleSave = () => {
    if (!name.trim()) {
      toast("warning", "Country name required");
      return;
    }
    if (!image && id === 0) {
      toast("warning", "Please upload an image");
      return;
    }

    const formData = new FormData();
    formData.append("Id", id.toString());
    formData.append("Name", name);
    if (image) formData.append("Image", image);

    if (id === 0) {
      // Add new country
      axios.post(baseUrl, formData).then(() => {
        toast("success", "Country added");
        resetForm();
        loadCountries();
      });
    } else {
      // Update country
      axios.put(baseUrl, formData).then(() => {
        toast("success", "Country updated");
        resetForm();
        loadCountries();
      });
    }
  };

  const handleEdit = (country: Country) => {
    setId(country.id);
    setName(country.name);
  };

  const handleDelete = (countryId: number) => {
    Swal.fire({
      title: "Delete country?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${baseUrl}/${countryId}`).then(() => {
          toast("success", "Country deleted");
          loadCountries();
        });
      }
    });
  };

  const resetForm = () => {
    setId(0);
    setName("");
    setImage(null);
  };

  return (
    <div className="container mt-4">
      <h2>Manage Countries</h2>

      {/* Country Name */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Enter country name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      {/* Country Image Upload */}
      <div className="mb-3">
        <input
          type="file"
          className="form-control"
          onChange={(e) => setImage(e.target.files ? e.target.files[0] : null)}
        />
      </div>

      <div className="mb-4">
        <button className="btn btn-primary me-2" onClick={handleSave}>
          {id === 0 ? "Save Country" : "Update Country"}
        </button>
        <button className="btn btn-secondary" onClick={resetForm}>
          Reset
        </button>
      </div>

      {/* Country Table */}
      <table className="table table-bordered table-striped">
        <thead className="table-light">
          <tr>
            <th>Id</th>
            <th>Name</th>
            <th>Image</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {countries.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td>
                <img
                  src={`https://${process.env.NEXT_PUBLIC_AWS_BUCKET}.s3.amazonaws.com/${c.image}`}
                  alt={c.name}
                  width="80"
                />
              </td>
              <td>
                <button
                  className="btn btn-warning me-2"
                  onClick={() => handleEdit(c)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {countries.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center">
                No countries found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
