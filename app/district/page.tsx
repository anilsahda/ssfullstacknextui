"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

function DistrictPage() {
  const [districts, setDistricts] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);

  const [districtName, setDistrictName] = useState("");
  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const districtApi = `${process.env.NEXT_PUBLIC_BASE_URL}/DistrictDynamoDb`;
  const countryApi = `${process.env.NEXT_PUBLIC_BASE_URL}/CountriesDynamoDb`;
  const stateApi = `${process.env.NEXT_PUBLIC_BASE_URL}/StateDynamoDb`;

  // Toast function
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

  // Load Countries + Districts
  useEffect(() => {
    axios.get(countryApi).then((res) => setCountries(res.data));
    fetchDistricts();
  }, []);

  const fetchDistricts = () => {
    axios
      .get(districtApi)
      .then((res) => setDistricts(res.data))
      .catch(() => setDistricts([]));
  };

  // Country change handler
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    setCountryId(selectedId);
    setStateId(""); // reset state

    if (selectedId) {
      axios
        .get(`${stateApi}/ByCountry/${selectedId}`)
        .then((res) => setStates(res.data))
        .catch(() => setStates([]));
    } else {
      setStates([]);
    }
  };

  // Save District (Add or Update)
  const handleSave = () => {
    if (!districtName.trim() || !countryId || !stateId) {
      toast("warning", "Please fill all fields");
      return;
    }

    const formData = new FormData();
    formData.append("Name", districtName);
    formData.append("CountryId", countryId);
    formData.append("StateId", stateId);

    if (editingId) {
      axios
        .put(`${districtApi}/${editingId}`, formData)
        .then(() => {
          toast("success", "District updated successfully!");
          resetForm();
          fetchDistricts();
        })
        .catch(() => toast("error", "Error while updating district"));
    } else {
      axios
        .post(districtApi, formData)
        .then(() => {
          toast("success", "District added successfully!");
          resetForm();
          fetchDistricts();
        })
        .catch(() => toast("error", "Error while adding district"));
    }
  };

  // Edit district
  const handleEdit = (district: any) => {
    setEditingId(district.id);
    setDistrictName(district.name);
    setCountryId(district.country.id);

    // load states of that country & set selected state
    axios.get(`${stateApi}/ByCountry/${district.country.id}`).then((res) => {
      setStates(res.data);
      setStateId(district.state.id);
    });
  };

  // Delete district
  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${districtApi}/${id}`)
          .then(() => {
            toast("success", "District deleted successfully!");
            fetchDistricts();
          })
          .catch(() => toast("error", "Error while deleting district"));
      }
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setDistrictName("");
    setCountryId("");
    setStateId("");
    setStates([]);
  };

  return (
    <div className="container mt-4">
      <h2>Manage District</h2>

      {/* Form */}
      <div className="row mb-3">
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Enter district name"
            value={districtName}
            onChange={(e) => setDistrictName(e.target.value)}
          />
        </div>

        <div className="col-md-3">
          <select
            className="form-control"
            value={countryId}
            onChange={handleCountryChange}
          >
            <option value="">Select Country</option>
            {countries.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <select
            className="form-control"
            value={stateId}
            onChange={(e) => setStateId(e.target.value)}
            disabled={!countryId}
          >
            <option value="">Select State</option>
            {states.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <button className="btn btn-primary" onClick={handleSave}>
            {editingId ? "Update District" : "Save District"}
          </button>
          {editingId && (
            <button className="btn btn-secondary ms-2" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>District</th>
            <th>State</th>
            <th>Country</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {districts.map((d: any, index: number) => (
            <tr key={d.id}>
              <td>{index + 1}</td>
              <td>{d.name}</td>
              <td>{d.state?.name}</td>
              <td>{d.country?.name}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(d)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(d.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {districts.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center">
                No districts found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DistrictPage;
