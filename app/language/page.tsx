"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import Swal, { SweetAlertIcon } from "sweetalert2";

// ✅ Language type
interface Language {
  id: number;
  name: string;
}

function Page() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [id, setId] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const baseUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/LanguageDynamoDb`;

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = () => {
    axios.get<Language[]>(baseUrl).then((res) => setLanguages(res.data));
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

  // ✅ Save (insert or update)
  const handleSave = () => {
    const formData = new FormData();
    formData.append("Name", name);

    if (id === 0) {
      // New record → POST
      axios
        .post(baseUrl, formData)
        .then(() => {
          toast("success", "Language added");
          resetForm();
          loadLanguages();
        })
        .catch((err) => console.error(err));
    } else {
      // Update existing → PUT
      axios
        .put(`${baseUrl}/${id}`, formData)
        .then(() => {
          toast("success", "Language updated");
          resetForm();
          loadLanguages();
        })
        .catch((err) => console.error(err));
    }
  };

  const handleEdit = (language: Language) => {
    setId(language.id);
    setName(language.name);
  };

  const handleDelete = (langId: number) => {
    Swal.fire({
      title: "Delete language?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${baseUrl}/${langId}`).then(() => {
          toast("success", "Language deleted");
          loadLanguages();
        });
      }
    });
  };

  const resetForm = () => {
    setId(0);
    setName("");
  };

  return (
    <div className="container mt-4">
      <h2>Manage Languages</h2>

      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter language name"
        />
      </div>

      <div className="mb-4">
        <button className="btn btn-primary me-2" onClick={handleSave}>
          {id === 0 ? "Save Language" : "Update Language"}
        </button>
        <button className="btn btn-secondary" onClick={resetForm}>
          Reset
        </button>
      </div>

      <table className="table table-bordered table-striped">
        <thead className="table-light">
          <tr>
            <th>Id</th>
            <th>Name</th>
            <th style={{ width: "200px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {languages.map((lang) => (
            <tr key={lang.id}>
              <td>{lang.id}</td>
              <td>{lang.name}</td>
              <td>
                <button
                  className="btn btn-warning me-2"
                  onClick={() => handleEdit(lang)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(lang.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Page;
