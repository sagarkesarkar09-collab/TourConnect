/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-toastify";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const BASE_URL = "http://localhost:8080/api/v1";

const extractArray = (response, depth = 0) => {
  if (Array.isArray(response)) return response;

  if (!response || typeof response !== "object" || depth > 6) {
    return [];
  }

  for (const key of [
    "data",
    "response",
    "result",
    "content",
    "items",
    "records",
  ]) {
    const value = response[key];

    if (Array.isArray(value)) return value;

    if (value && typeof value === "object") {
      const nested = extractArray(value, depth + 1);
      if (nested.length) return nested;
    }
  }

  return [];
};

const recordKey = (item, index, prefix) =>
  item?.id != null
    ? `${prefix}-${item.id}`
    : `${prefix}-${item?.name ?? item?.touristPlace?.name ?? "record"}-${index}`;

const getErrorMessage = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (status === 401) {
    return "Your session has expired or the JWT token is invalid. Please log in again.";
  }

  if (status === 403) {
    return "Access denied (403). Verify that your account has ADMIN authority and that your JWT token is valid.";
  }

  if (status === 404) {
    return "API endpoint not found (404). Check the backend controller mapping.";
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return (
    data?.message ||
    data?.error ||
    error?.message ||
    "An unexpected error occurred."
  );
};

const initialDestination = {
  name: "",
  description: "",
  state: "",
  country: "",
};

const initialCategory = {
  name: "",
  description: "",
};

const initialPlace = {
  name: "",
  description: "",
  location: "",
  entryFee: "0",
  destinationId: "",
};

export default function Destination() {
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [places, setPlaces] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [destinationSaving, setDestinationSaving] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);
  const [placeSaving, setPlaceSaving] = useState(false);
  const [assignmentSaving, setAssignmentSaving] = useState(false);

  const [destinationForm, setDestinationForm] = useState(initialDestination);
  const [categoryForm, setCategoryForm] = useState(initialCategory);
  const [placeForm, setPlaceForm] = useState(initialPlace);

  const [editingDestinationId, setEditingDestinationId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingPlaceId, setEditingPlaceId] = useState(null);

  const [selectedPlaceId, setSelectedPlaceId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const [destinationSearch, setDestinationSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [placeSearch, setPlaceSearch] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  // API REQUEST HELPER
  const apiRequest = useCallback(async (path, options = {}) => {
    const token = localStorage.getItem("token");

    const headers = {
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });

    const text = await response.text();
    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const error = new Error(
        typeof data === "string"
          ? data
          : data?.message ||
            data?.error ||
            `Request failed: ${response.status}`
      );

      error.response = {
        status: response.status,
        data,
      };

      console.error("API request failed:", {
        path,
        method: options.method || "GET",
        status: response.status,
        response: data,
        tokenPresent: Boolean(token),
      });

      throw error;
    }

    return data;
  }, []);

  // LOAD DESTINATIONS
  const loadDestinations = useCallback(async () => {
    try {
      const response = await apiRequest("/destination/all");
      const data = extractArray(response);

      console.log("Destination API response:", response);
      console.log("Extracted destinations:", data);

      setDestinations(data);
      return data;
    } catch (error) {
      console.error("Failed loading destinations:", error);
      toast.error(`Destinations: ${getErrorMessage(error)}`);
      setDestinations([]);
      return [];
    }
  }, [apiRequest]);

  // LOAD CATEGORIES
  const loadCategories = useCallback(async () => {
    try {
      const response = await apiRequest("/category/all");
      const data = extractArray(response);

      console.log("Category API response:", response);
      console.log("Extracted categories:", data);

      setCategories(data);
      return data;
    } catch (error) {
      console.error("Failed loading categories:", error);
      toast.error(`Categories: ${getErrorMessage(error)}`);
      setCategories([]);
      return [];
    }
  }, [apiRequest]);

  // LOAD TOURIST PLACES
  const loadPlaces = useCallback(async () => {
    try {
      const response = await apiRequest("/tourist-place/all");
      const data = extractArray(response);

      console.log("Tourist Place API response:", response);
      console.log("Extracted places:", data);

      setPlaces(data);
      return data;
    } catch (error) {
      console.error("Failed loading tourist places:", error);
      toast.error(`Tourist places: ${getErrorMessage(error)}`);
      setPlaces([]);
      return [];
    }
  }, [apiRequest]);

  // LOAD CATEGORY ASSIGNMENTS
  const loadAssignments = useCallback(async () => {
    try {
      const response = await apiRequest("/place-category/all");
      const data = extractArray(response);

      console.log("Place Category API response:", response);
      console.log("Extracted assignments:", data);

      setAssignments(data);
      setAssignmentError("");

      return data;
    } catch (error) {
      console.error("Failed loading assignments:", error);

      setAssignments([]);
      setAssignmentError(getErrorMessage(error));

      return [];
    }
  }, [apiRequest]);

  // REFRESH ALL DATA
  const refreshAll = useCallback(async () => {
    setLoading(true);

    try {
      await Promise.all([
        loadDestinations(),
        loadCategories(),
        loadPlaces(),
        loadAssignments(),
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    loadDestinations,
    loadCategories,
    loadPlaces,
    loadAssignments,
  ]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // DESTINATIONS

  const resetDestinationForm = () => {
    setDestinationForm({ ...initialDestination });
    setEditingDestinationId(null);
  };

  const saveDestination = async (event) => {
    event.preventDefault();

    if (
      !destinationForm.name.trim() ||
      !destinationForm.state.trim() ||
      !destinationForm.country.trim()
    ) {
      toast.warning("Name, state, and country are required.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again before adding a destination.");
      return;
    }

    const payload = {
      name: destinationForm.name.trim(),
      description: destinationForm.description.trim(),
      state: destinationForm.state.trim(),
      country: destinationForm.country.trim(),
    };

    setDestinationSaving(true);

    try {
      const path = editingDestinationId
        ? `/destination/update/${editingDestinationId}`
        : "/destination/add";

      await apiRequest(path, {
        method: editingDestinationId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      toast.success(
        editingDestinationId
          ? "Destination updated."
          : "Destination added."
      );

      resetDestinationForm();
      await loadDestinations();
    } catch (error) {
      console.error("Save destination failed:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setDestinationSaving(false);
    }
  };

  const editDestination = (item) => {
    setEditingDestinationId(item.id);

    setDestinationForm({
      name: item.name || "",
      description: item.description || "",
      state: item.state || "",
      country: item.country || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteDestination = async (item) => {
    if (!window.confirm(`Delete destination "${item.name}"?`)) {
      return;
    }

    try {
      await apiRequest(`/destination/delete/${item.id}`, {
        method: "DELETE",
      });

      toast.success("Destination deleted.");

      if (editingDestinationId === item.id) {
        resetDestinationForm();
      }

      await Promise.all([
        loadDestinations(),
        loadPlaces(),
      ]);
    } catch (error) {
      console.error("Delete destination failed:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // CATEGORIES

  const resetCategoryForm = () => {
    setCategoryForm({ ...initialCategory });
    setEditingCategoryId(null);
  };

  const saveCategory = async (event) => {
    event.preventDefault();

    if (!categoryForm.name.trim()) {
      toast.warning("Category name is required.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again before managing categories.");
      return;
    }

    const payload = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
    };

    setCategorySaving(true);

    try {
      const path = editingCategoryId
        ? `/category/update/${editingCategoryId}`
        : "/category/add";

      await apiRequest(path, {
        method: editingCategoryId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      toast.success(
        editingCategoryId
          ? "Category updated."
          : "Category added."
      );

      resetCategoryForm();
      await loadCategories();
    } catch (error) {
      console.error("Save category failed:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setCategorySaving(false);
    }
  };

  const editCategory = (item) => {
    setEditingCategoryId(item.id);

    setCategoryForm({
      name: item.name || "",
      description: item.description || "",
    });

    document
      .getElementById("category-management")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const deleteCategory = async (item) => {
    if (!window.confirm(`Delete category "${item.name}"?`)) {
      return;
    }

    try {
      await apiRequest(`/category/delete/${item.id}`, {
        method: "DELETE",
      });

      toast.success("Category deleted.");

      if (editingCategoryId === item.id) {
        resetCategoryForm();
      }

      await Promise.all([
        loadCategories(),
        loadAssignments(),
      ]);
    } catch (error) {
      console.error("Delete category failed:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // TOURIST PLACES

  const resetPlaceForm = () => {
    setPlaceForm({ ...initialPlace });
    setEditingPlaceId(null);
  };

  const savePlace = async (event) => {
    event.preventDefault();

    if (
      !placeForm.name.trim() ||
      !placeForm.location.trim() ||
      !placeForm.destinationId
    ) {
      toast.warning(
        "Place name, location, and destination are required."
      );
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again before managing tourist places.");
      return;
    }

    const payload = {
      name: placeForm.name.trim(),
      description: placeForm.description.trim(),
      location: placeForm.location.trim(),
      entryFee: Number(placeForm.entryFee || 0),
      destination: {
        id: Number(placeForm.destinationId),
      },
    };

    setPlaceSaving(true);

    try {
      const path = editingPlaceId
        ? `/tourist-place/update/${editingPlaceId}`
        : "/tourist-place/add";

      await apiRequest(path, {
        method: editingPlaceId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      toast.success(
        editingPlaceId
          ? "Tourist place updated."
          : "Tourist place added."
      );

      resetPlaceForm();
      await loadPlaces();
    } catch (error) {
      console.error("Save tourist place failed:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setPlaceSaving(false);
    }
  };

  const editPlace = (item) => {
    setEditingPlaceId(item.id);

    setPlaceForm({
      name: item.name || "",
      description: item.description || "",
      location: item.location || "",
      entryFee: String(item.entryFee ?? 0),
      destinationId: String(
        item.destination?.id ?? item.destinationId ?? ""
      ),
    });

    document
      .getElementById("tourist-place-management")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const deletePlace = async (item) => {
    if (!window.confirm(`Delete tourist place "${item.name}"?`)) {
      return;
    }

    try {
      await apiRequest(`/tourist-place/delete/${item.id}`, {
        method: "DELETE",
      });

      toast.success("Tourist place deleted.");

      if (editingPlaceId === item.id) {
        resetPlaceForm();
      }

      await Promise.all([
        loadPlaces(),
        loadAssignments(),
      ]);
    } catch (error) {
      console.error("Delete tourist place failed:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // CATEGORY ASSIGNMENTS

  const assignCategory = async (event) => {
    event.preventDefault();

    if (!selectedPlaceId || !selectedCategoryId) {
      toast.warning(
        "Select both a tourist place and a category."
      );
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again before assigning categories.");
      return;
    }

    const placeId = Number(selectedPlaceId);
    const categoryId = Number(selectedCategoryId);

    const alreadyAssigned = assignments.some((item) => {
      const pId =
        item.touristPlace?.id ?? item.touristPlaceId;

      const cId =
        item.category?.id ?? item.categoryId;

      return (
        Number(pId) === placeId &&
        Number(cId) === categoryId
      );
    });

    if (alreadyAssigned) {
      toast.info(
        "This category is already assigned to that place."
      );
      return;
    }

    setAssignmentSaving(true);

    try {
      await apiRequest("/place-category/add", {
        method: "POST",
        body: JSON.stringify({
          touristPlace: { id: placeId },
          category: { id: categoryId },
        }),
      });

      toast.success("Category assigned.");

      setSelectedPlaceId("");
      setSelectedCategoryId("");

      await loadAssignments();
    } catch (error) {
      console.error("Assign category failed:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setAssignmentSaving(false);
    }
  };

  const removeAssignment = async (item) => {
    if (!window.confirm("Remove this category assignment?")) {
      return;
    }

    if (item.id == null) {
      toast.error(
        "Assignment ID is missing from the API response."
      );
      return;
    }

    try {
      await apiRequest(`/place-category/delete/${item.id}`, {
        method: "DELETE",
      });

      toast.success("Assignment removed.");
      await loadAssignments();
    } catch (error) {
      console.error("Remove assignment failed:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // SEARCH AND DISPLAY HELPERS

  const filteredDestinations = useMemo(() => {
    const search = destinationSearch.toLowerCase().trim();

    return destinations.filter((item) =>
      [
        item.name,
        item.description,
        item.state,
        item.country,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [destinations, destinationSearch]);

  const filteredCategories = useMemo(() => {
    const search = categorySearch.toLowerCase().trim();

    return categories.filter((item) =>
      [item.name, item.description].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [categories, categorySearch]);

  const filteredPlaces = useMemo(() => {
    const search = placeSearch.toLowerCase().trim();

    return places.filter((item) =>
      [
        item.name,
        item.description,
        item.location,
        item.destination?.name,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    );
  }, [places, placeSearch]);

  const getDestinationName = (place) => {
    const id = place.destination?.id ?? place.destinationId;

    return (
      place.destination?.name ||
      destinations.find(
        (item) => Number(item.id) === Number(id)
      )?.name ||
      "—"
    );
  };

  const getPlaceName = (assignment) => {
    const id =
      assignment.touristPlace?.id ??
      assignment.touristPlaceId;

    return (
      assignment.touristPlace?.name ||
      places.find(
        (item) => Number(item.id) === Number(id)
      )?.name ||
      "Unknown place"
    );
  };

  const getCategoryName = (assignment) => {
    const id =
      assignment.category?.id ??
      assignment.categoryId;

    return (
      assignment.category?.name ||
      categories.find(
        (item) => Number(item.id) === Number(id)
      )?.name ||
      "Unknown category"
    );
  };

  const assignmentsForPlace = (place) =>
    assignments.filter((item) => {
      const id =
        item.touristPlace?.id ??
        item.touristPlaceId;

      return Number(id) === Number(place.id);
    });

  // USER INTERFACE

  return (
    <div className="container-fluid py-4 px-3 px-lg-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <div className="text-primary fw-bold small text-uppercase">
            Administration
          </div>

          <h2 className="fw-bold mb-1">
            Destination Management
          </h2>

          <p className="text-muted mb-0">
            Manage destinations, categories, tourist places,
            and category assignments.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={refreshAll}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-2" />
          {loading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row g-3 mb-4">
        {[
          ["Destinations", destinations.length, "primary"],
          ["Categories", categories.length, "success"],
          ["Tourist Places", places.length, "warning"],
          ["Assignments", assignments.length, "info"],
        ].map(([label, count, color]) => (
          <div className="col-6 col-xl-3" key={label}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="text-muted small">
                  {label}
                </div>

                <div className={`fs-3 fw-bold text-${color}`}>
                  {count}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DESTINATION FORM */}
      <section className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-light py-3">
          <h5 className="fw-bold mb-0">
            {editingDestinationId
              ? "Edit Destination"
              : "Add Destination"}
          </h5>
        </div>

        <div className="card-body p-4">
          <form onSubmit={saveDestination}>
            <div className="row g-3">
              {[
                ["name", "Name", "col-md-6 col-lg-5"],
                ["state", "State", "col-md-3"],
                ["country", "Country", "col-md-3"],
              ].map(([name, label, col]) => (
                <div className={col} key={name}>
                  <label className="form-label">
                    {label}{" "}
                    <span className="text-danger">*</span>
                  </label>

                  <input
                    className="form-control"
                    name={name}
                    value={destinationForm[name]}
                    onChange={(event) =>
                      setDestinationForm((previous) => ({
                        ...previous,
                        [name]: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
              ))}

              <div className="col-12">
                <label className="form-label">
                  Description
                </label>

                <textarea
                  className="form-control"
                  rows="3"
                  name="description"
                  value={destinationForm.description}
                  onChange={(event) =>
                    setDestinationForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={destinationSaving}
              >
                {destinationSaving
                  ? "Saving..."
                  : editingDestinationId
                    ? "Update Destination"
                    : "Add Destination"}
              </button>

              {editingDestinationId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetDestinationForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* DESTINATION TABLE */}
      <section className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-light py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 className="fw-bold mb-0">
            All Destinations ({filteredDestinations.length})
          </h5>

          <input
            className="form-control"
            style={{ maxWidth: 280 }}
            placeholder="Search destinations..."
            value={destinationSearch}
            onChange={(event) =>
              setDestinationSearch(event.target.value)
            }
          />
        </div>

        <div className="card-body p-3 table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>State</th>
                <th>Country</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDestinations.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-4 text-muted"
                  >
                    No destinations found.
                  </td>
                </tr>
              ) : (
                filteredDestinations.map((item, index) => (
                  <tr
                    key={recordKey(
                      item,
                      index,
                      "destination"
                    )}
                  >
                    <td>{item.id ?? "—"}</td>
                    <td>{item.name}</td>
                    <td>{item.description || "—"}</td>
                    <td>{item.state || "—"}</td>
                    <td>{item.country || "—"}</td>

                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => editDestination(item)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil" />
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteDestination(item)}
                        title="Delete"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CATEGORY MANAGEMENT */}
      <section
        id="category-management"
        className="card border-0 shadow-sm mb-4"
      >
        <div className="card-header bg-light py-3">
          <h5 className="fw-bold mb-0">
            Category Management
          </h5>
        </div>

        <div className="card-body p-4">
          <p className="text-muted small">
            Create reusable categories such as Beach,
            Adventure, Historical, Nature, or Religious.
          </p>

          <form onSubmit={saveCategory}>
            <div className="row g-3 align-items-end">
              <div className="col-md-5">
                <label className="form-label">
                  Category Name *
                </label>

                <input
                  className="form-control"
                  name="name"
                  placeholder="Example: Beach"
                  value={categoryForm.name}
                  onChange={(event) =>
                    setCategoryForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-md-5">
                <label className="form-label">
                  Description
                </label>

                <input
                  className="form-control"
                  name="description"
                  placeholder="Describe the category"
                  value={categoryForm.description}
                  onChange={(event) =>
                    setCategoryForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="col-md-2 d-grid">
                <button
                  className={`btn ${
                    editingCategoryId
                      ? "btn-primary"
                      : "btn-success"
                  }`}
                  type="submit"
                  disabled={categorySaving}
                >
                  {categorySaving
                    ? "Saving..."
                    : editingCategoryId
                      ? "Update Category"
                      : "Add Category"}
                </button>
              </div>
            </div>

            {editingCategoryId && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mt-2"
                onClick={resetCategoryForm}
              >
                Cancel edit
              </button>
            )}
          </form>

          <hr className="my-4" />

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">
              All Categories ({filteredCategories.length})
            </h6>

            <input
              className="form-control"
              style={{ maxWidth: 280 }}
              placeholder="Search categories..."
              value={categorySearch}
              onChange={(event) =>
                setCategorySearch(event.target.value)
              }
            />
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-4 text-muted"
                    >
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((item, index) => (
                    <tr
                      key={recordKey(
                        item,
                        index,
                        "category"
                      )}
                    >
                      <td>{item.id ?? "—"}</td>
                      <td>{item.name}</td>
                      <td>{item.description || "—"}</td>

                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => editCategory(item)}
                          title="Edit"
                        >
                          <i className="bi bi-pencil" />
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => deleteCategory(item)}
                          title="Delete"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* TOURIST PLACE FORM */}
      <section
        id="tourist-place-management"
        className="card border-0 shadow-sm mb-4"
      >
        <div className="card-header bg-light py-3">
          <h5 className="fw-bold mb-0">
            {editingPlaceId
              ? "Edit Tourist Place"
              : "Add Tourist Place"}
          </h5>
        </div>

        <div className="card-body p-4">
          <form onSubmit={savePlace}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  Destination *
                </label>

                <select
                  className="form-select"
                  value={placeForm.destinationId}
                  name="destinationId"
                  onChange={(event) =>
                    setPlaceForm((previous) => ({
                      ...previous,
                      destinationId: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">
                    Select Destination
                  </option>

                  {destinations.map((item, index) => (
                    <option
                      key={recordKey(
                        item,
                        index,
                        "destination-option"
                      )}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Place Name *
                </label>

                <input
                  className="form-control"
                  value={placeForm.name}
                  onChange={(event) =>
                    setPlaceForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Location *
                </label>

                <input
                  className="form-control"
                  value={placeForm.location}
                  onChange={(event) =>
                    setPlaceForm((previous) => ({
                      ...previous,
                      location: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Entry Fee *
                </label>

                <input
                  className="form-control"
                  type="number"
                  min="0"
                  step="0.01"
                  value={placeForm.entryFee}
                  onChange={(event) =>
                    setPlaceForm((previous) => ({
                      ...previous,
                      entryFee: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">
                  Description
                </label>

                <textarea
                  className="form-control"
                  rows="3"
                  value={placeForm.description}
                  onChange={(event) =>
                    setPlaceForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={placeSaving}
              >
                {placeSaving
                  ? "Saving..."
                  : editingPlaceId
                    ? "Update Tourist Place"
                    : "Add Tourist Place"}
              </button>

              {editingPlaceId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetPlaceForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* TOURIST PLACE TABLE */}
      <section className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-light py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 className="fw-bold mb-0">
            All Tourist Places ({filteredPlaces.length})
          </h5>

          <input
            className="form-control"
            style={{ maxWidth: 280 }}
            placeholder="Search tourist places..."
            value={placeSearch}
            onChange={(event) =>
              setPlaceSearch(event.target.value)
            }
          />
        </div>

        <div className="card-body p-3 table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Destination</th>
                <th>Location</th>
                <th>Entry Fee</th>
                <th>Categories</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPlaces.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-4 text-muted"
                  >
                    No tourist places found.
                  </td>
                </tr>
              ) : (
                filteredPlaces.map((place, index) => (
                  <tr
                    key={recordKey(place, index, "place")}
                  >
                    <td>{place.id ?? "—"}</td>

                    <td>
                      <strong>{place.name}</strong>

                      {place.description && (
                        <small className="d-block text-muted">
                          {place.description}
                        </small>
                      )}
                    </td>

                    <td>{getDestinationName(place)}</td>
                    <td>{place.location || "—"}</td>
                    <td>{place.entryFee ?? 0}</td>

                    <td>
                      {assignmentError ? (
                        <span
                          className="text-danger small"
                          title={assignmentError}
                        >
                          Unavailable
                        </span>
                      ) : assignmentsForPlace(place).length === 0 ? (
                        "None"
                      ) : (
                        <div className="d-flex flex-wrap gap-1">
                          {assignmentsForPlace(place).map(
                            (item, index2) => (
                              <span
                                key={recordKey(
                                  item,
                                  index2,
                                  `place-${place.id}-assignment`
                                )}
                                className="badge text-bg-info"
                              >
                                {getCategoryName(item)}
                              </span>
                            )
                          )}
                        </div>
                      )}
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => editPlace(place)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil" />
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deletePlace(place)}
                        title="Delete"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CATEGORY ASSIGNMENT */}
      <section className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-light py-3">
          <h5 className="fw-bold mb-0">
            Assign Category to Tourist Place
          </h5>
        </div>

        <div className="card-body p-4">
          <p className="text-muted small">
            Choose a tourist place and a reusable category
            to associate them.
          </p>

          {assignmentError && (
            <div className="alert alert-warning">
              <strong>
                Assignments could not be loaded.
              </strong>

              <div>{assignmentError}</div>

              <small>
                Check the backend PlaceCategory controller
                and Spring Security permissions.
              </small>
            </div>
          )}

          <form onSubmit={assignCategory}>
            <div className="row g-3 align-items-end">
              <div className="col-md-5">
                <label className="form-label">
                  Tourist Place *
                </label>

                <select
                  className="form-select"
                  value={selectedPlaceId}
                  onChange={(event) =>
                    setSelectedPlaceId(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Select Tourist Place
                  </option>

                  {places.map((item, index) => (
                    <option
                      key={recordKey(
                        item,
                        index,
                        "place-option"
                      )}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-5">
                <label className="form-label">
                  Category *
                </label>

                <select
                  className="form-select"
                  value={selectedCategoryId}
                  onChange={(event) =>
                    setSelectedCategoryId(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Select Category
                  </option>

                  {categories.map((item, index) => (
                    <option
                      key={recordKey(
                        item,
                        index,
                        "category-option"
                      )}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2 d-grid">
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={
                    assignmentSaving ||
                    !places.length ||
                    !categories.length
                  }
                >
                  {assignmentSaving
                    ? "Assigning..."
                    : "Assign Category"}
                </button>
              </div>
            </div>
          </form>

          <hr className="my-4" />

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">
              Existing Assignments ({assignments.length})
            </h6>

            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={loadAssignments}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              Reload Assignments
            </button>
          </div>

          {assignmentError ? (
            <p className="text-muted mb-0">
              The assignment list is unavailable until
              the API access issue is fixed.
            </p>
          ) : assignments.length === 0 ? (
            <p className="text-muted mb-0">
              No assignments found. Assign a category above.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Tourist Place</th>
                    <th>Category</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {assignments.map((item, index) => (
                    <tr
                      key={recordKey(
                        item,
                        index,
                        "assignment"
                      )}
                    >
                      <td>{item.id ?? "—"}</td>
                      <td>{getPlaceName(item)}</td>

                      <td>
                        <span className="badge text-bg-info">
                          {getCategoryName(item)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeAssignment(item)}
                          title="Remove assignment"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}