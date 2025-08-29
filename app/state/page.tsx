"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

interface Country {
  id: number;
  name: string;
  image: string;
}

interface StateType {
  id: number;
  name: string;
  country: Country;
}

function Page() {
  const [name, setName] = useState("");
  const [states, setStates] = useState<StateType[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryId, setCountryId] = useState<number>(0);
  const [editId, setEditId] = useState<number>(0);

  const stateUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/StateDynamoDb`;
  const countryUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/CountriesDynamoDb`;

  useEffect(() => {
    loadStates();
    loadCountries();
  }, []);

  const loadStates = () => {
    axios.get<StateType[]>(stateUrl).then((res) => setStates(res.data));
  };

  const loadCountries = () => {
    axios.get<Country[]>(countryUrl).then((res) => setCountries(res.data));
  };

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

  const resetForm = () => {
    setName("");
    setCountryId(0);
    setEditId(0);
  };

  // Save or update state
  const handleSave = () => {
    if (!name.trim()) {
      toast("warning", "State name is required");
      return;
    }
    if (!countryId) {
      toast("warning", "Please select a country");
      return;
    }

    const formData = new FormData();
    formData.append("Name", name);
    formData.append("CountryId", countryId.toString());

    if (editId === 0) {
      axios
        .post(stateUrl, formData)
        .then(() => {
          toast("success", "State added successfully!");
          resetForm();
          loadStates();
        })
        .catch(() => {
          toast("error", "Error while adding state");
        });
    } else {
      axios
        .put(`${stateUrl}/${editId}`, formData)
        .then(() => {
          toast("success", "State updated successfully!");
          resetForm();
          loadStates();
        })
        .catch(() => {
          toast("error", "Error while updating state");
        });
    }
  };

  const handleEdit = (st: StateType) => {
    setEditId(st.id);
    setName(st.name);
    setCountryId(st.country?.id || 0);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Delete state?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${stateUrl}/${id}`).then(() => {
          toast("success", "State deleted");
          loadStates();
        });
      }
    });
  };

  return (
    <div className="container mt-4">
      <h2>Manage States</h2>

      {/* Form */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Enter state name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="form-select mb-2"
          value={countryId}
          onChange={(e) => setCountryId(Number(e.target.value))}
        >
          <option value={0}>-- Select Country --</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button className="btn btn-primary me-2" onClick={handleSave}>
          {editId === 0 ? "Save State" : "Update State"}
        </button>
        <button className="btn btn-secondary" onClick={resetForm}>
          Reset
        </button>
      </div>

      {/* Table */}
      <table className="table table-bordered table-striped">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>State</th>
            <th>Country</th>
            <th style={{ width: "200px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {states.map((st) => (
            <tr key={st.id}>
              <td>{st.id}</td>
              <td>{st.name}</td>
              <td>
                {st.country ? (
                  <div>
                    <img
                      src={`${process.env.NEXT_PUBLIC_S3_URL}/${st.country.image}`}
                      alt={st.country.name}
                      style={{ width: "40px", marginRight: "8px" }}
                    />
                    {st.country.name}
                  </div>
                ) : (
                  "N/A"
                )}
              </td>
              <td>
                <button
                  className="btn btn-warning me-2"
                  onClick={() => handleEdit(st)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(st.id)}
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
